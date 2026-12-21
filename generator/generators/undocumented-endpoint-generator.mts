import fs from 'fs';
import _ from 'underscore';
import { DocComments } from '../emit/doc-comments.mjs';
import { ImportSet, ImportStatements } from '../emit/import-set.mjs';
import { SourceFileWriter } from '../emit/source-file-writer.mjs';
import { ServiceInterfaces } from '../model/definition.mjs';
import { EndpointMeta } from '../model/endpoint-meta.mjs';
import { HiddenRoute, InferredShape, ResponseType } from '../model/hidden-route.mjs';
import { HiddenRouteAccess } from '../model/hidden-route-access.mjs';
import { TypeResolver } from '../types/type-resolver.mjs';

/**
 * Writes src/undocumented/<Service>.ts from the inventory of routes the bungie.net web app calls that the
 * spec lacks. Neither the path parameter names nor the response shapes are known, so parameters are positional and
 * responses are unknown. Every function is labelled with what the probe saw, because none of these is supported.
 */
export class UndocumentedEndpointGenerator {
  private static readonly SERVER = 'https://www.bungie.net/Platform';

  constructor(
    private readonly hiddenRoutesFile: string,
    private readonly comments: DocComments,
    private readonly imports: ImportStatements,
    private readonly writer: SourceFileWriter,
    private readonly fileHeader: string,
    private readonly resolver: TypeResolver,
    private readonly responseTypesFile: string,
    private readonly access: HiddenRouteAccess
  ) {}

  /** Writes the files and returns each route's entry for the endpoint meta table. */
  generate(): Record<string, EndpointMeta> {
    const meta: Record<string, EndpointMeta> = {};
    const routes = (JSON.parse(fs.readFileSync(this.hiddenRoutesFile, 'utf8')) as HiddenRoute[]).filter(
      route => !this.access.omittedBecause(route)
    );
    const responseTypes: Record<string, ResponseType> = JSON.parse(fs.readFileSync(this.responseTypesFile, 'utf8'));
    const byService = _.groupBy(routes, route => route.operation.split('.')[0]);

    Object.entries(byService).forEach(([service, serviceRoutes]) => {
      const file = `undocumented/${service}`;
      const imports = new ImportSet().add('./', 'BungieHttpProtocol').addInterface(ServiceInterfaces.BungieResponse);
      const sorted = _.sortBy(serviceRoutes, route => route.operation);
      const functions = sorted.map(route => this.generateFunction(route, responseTypes[route.operation], imports));
      sorted.forEach(route => {
        meta[`Undocumented.${service}.${this.functionName(route)}`] = {
          status: 'undocumented',
          scopes: [],
          access: this.access.effective(route),
          note: this.access.note(route),
          evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
        };
      });
      const contents = [this.fileHeader, this.imports.render(file, imports).join('\n'), functions.join('\n\n')].join(
        '\n\n'
      );
      this.writer.writeTypeScript(`src/${file}`, contents);
    });
    return meta;
  }

  private functionName(route: HiddenRoute): string {
    const name = route.operation.split('.').slice(1).join('');
    return name[0].toLowerCase() + name.substring(1);
  }

  private generateFunction(route: HiddenRoute, responseType: ResponseType | undefined, imports: ImportSet): string {
    const functionName = this.functionName(route);

    let position = 0;
    const pathParams: string[] = [];
    const urlPath = route.path.replace(/\{\}/g, () => {
      const param = `pathParam${++position}`;
      pathParams.push(param);
      return '${' + param + '}';
    });

    const args = [
      'http: BungieHttpProtocol',
      ...pathParams.map(param => `${param}: string | number`),
      ...(route.queryParams.length
        ? [`query?: { ${route.queryParams.map(param => `${param}?: string | number | boolean`).join('; ')} }`]
        : []),
      ...(route.method === 'POST' ? ['body?: unknown'] : [])
    ];

    const searchParams = route.queryParams.length
      ? [
          'const searchParams = new URLSearchParams()',
          ...route.queryParams.map(
            param => `if (query?.${param} !== undefined) searchParams.append('${param}', query.${param}.toString())`
          )
        ].join('\n')
      : 'const searchParams = undefined';

    const fetchArgs = [
      `method: '${route.method}'`,
      'baseUrl',
      'searchParams',
      ...(route.method === 'POST' ? ['body', 'contentType: "application/json"'] : ['body: undefined'])
    ];

    const name = functionName[0].toUpperCase() + functionName.substring(1) + 'Response';
    const responseExpression = responseType ? this.responseExpression(responseType, imports) : null;
    const responseNote = !responseType
      ? 'The response shape is unknown.'
      : 'model' in responseType
      ? 'The response reuses a spec model.'
      : 'The response type was inferred from one live response, so every property is optional.';
    const declaresAlias = !!responseType && !('model' in responseType);
    const returned = !responseExpression ? 'unknown' : declaresAlias ? name : responseExpression;

    const docs = this.comments.block(
      `Not in the published spec: found by reading the bungie.net web app, so it can change or disappear without notice. The path parameters are unnamed. ${responseNote}`,
      [
        '@undocumented',
        `@access ${this.access.note(route)}${route.errorStatus ? ` Key-only probe answer: ${route.errorStatus}.` : ''}`
      ]
    );

    return [
      ...(responseExpression && declaresAlias ? [`export type ${name} = ${responseExpression};`] : []),
      docs,
      `export async function ${functionName}(${args.join(', ')}): Promise<BungieNetResponse<${returned}>> {`,
      'const baseUrl = `' + UndocumentedEndpointGenerator.SERVER + urlPath + '`',
      searchParams,
      `return await http<BungieNetResponse<${returned}>${route.method === 'POST' ? ', unknown' : ''}>({${fetchArgs.join(
        ',\n'
      )}})`,
      '}'
    ].join('\n');
  }

  private responseExpression(responseType: ResponseType, imports: ImportSet): string {
    if ('model' in responseType) {
      const type = this.resolver.resolve({ $ref: `#/components/schemas/${responseType.model}` }, imports);
      return responseType.array ? `${type}[]` : type;
    }
    return this.shapeExpression(responseType.schema, imports);
  }

  /** Every property is optional because a single response cannot show which ones are always present. */
  private shapeExpression(shape: InferredShape, imports: ImportSet): string {
    if (shape['x-model']) return this.resolver.resolve({ $ref: `#/components/schemas/${shape['x-model']}` }, imports);

    const types = ([] as string[]).concat(shape.type ?? []);
    const parts = types.map(type => {
      switch (type) {
        case 'array':
          return `(${
            shape.items?.type || shape.items?.['x-model'] ? this.shapeExpression(shape.items, imports) : 'unknown'
          })[]`;
        case 'object':
          if (shape.additionalProperties) {
            return `{ readonly [key: string]: ${this.shapeExpression(shape.additionalProperties, imports)} }`;
          }
          if (!shape.properties || !Object.keys(shape.properties).length) return 'Record<string, unknown>';
          return `{ ${Object.entries(shape.properties)
            .map(
              ([name, property]) =>
                `readonly ${/^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name)}?: ${this.shapeExpression(
                  property,
                  imports
                )};`
            )
            .join(' ')} }`;
        default:
          return type;
      }
    });
    return parts.length ? [...new Set(parts)].join(' | ') : 'unknown';
  }
}
