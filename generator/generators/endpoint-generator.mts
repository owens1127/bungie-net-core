import { OpenAPIObject, ParameterLocation, ParameterObject, isReferenceObject } from 'openapi3-ts';
import path from 'path';
import _ from 'underscore';
import { DocComments } from '../emit/doc-comments.mjs';
import { ImportSet, ImportStatements } from '../emit/import-set.mjs';
import { SourceFileWriter } from '../emit/source-file-writer.mjs';
import { ServiceInterfaces } from '../model/definition.mjs';
import { EndpointMeta } from '../model/endpoint-meta.mjs';
import { hostOverrides } from '../overrides.mjs';
import { SchemaReader } from '../spec/schema-reader.mjs';
import { Operation } from '../spec/operation-catalog.mjs';
import { TypeResolver } from '../types/type-resolver.mjs';
import { EndpointClassifier } from './endpoint-classifier.mjs';

interface EndpointOutput {
  imports: ImportSet;
  functions: string[];
}

/** Writes one file per service tag, splitting endpoints third-party apps cannot call into src/restricted. */
export class EndpointGenerator {
  private static readonly DEFAULT_SERVER = 'https://www.bungie.net/Platform';

  constructor(
    private readonly doc: OpenAPIObject,
    private readonly resolver: TypeResolver,
    private readonly classifier: EndpointClassifier,
    private readonly comments: DocComments,
    private readonly imports: ImportStatements,
    private readonly writer: SourceFileWriter,
    private readonly fileHeader: string
  ) {}

  /** Writes the service's files and returns the access classification of each of its endpoints. */
  generateService(tag: string, operations: Operation[]): Record<string, EndpointMeta> {
    const meta: Record<string, EndpointMeta> = {};
    const outputs: Record<'endpoints' | 'restricted', EndpointOutput> = {
      endpoints: { imports: new ImportSet(), functions: [] },
      restricted: { imports: new ImportSet(), functions: [] }
    };

    operations.forEach(operation => {
      const endpointMeta = this.classifier.classify(operation.summary, operation.definition);
      const output = endpointMeta.status === 'restricted' ? outputs.restricted : outputs.endpoints;
      output.functions.push(this.generateFunction(operation, endpointMeta, output.imports));
      meta[operation.key] = endpointMeta;
    });

    Object.entries(outputs).forEach(([directory, { imports, functions }]) => {
      if (!functions.length) return;
      const file = path.join(`./${directory}`, tag);
      const contents = [this.fileHeader, this.imports.render(file, imports).join('\n'), functions.join('\n\n')].join(
        '\n\n'
      );
      this.writer.writeTypeScript(path.join('./src', file), contents);
    });

    return meta;
  }

  private generateFunction(operation: Operation, meta: EndpointMeta, imports: ImportSet): string {
    const { route } = operation;
    const method = operation.definition;
    const name = operation.functionName;
    const parameters = (method.parameters || []) as ParameterObject[];
    const grouped = _.groupBy(parameters, parameter => parameter.in) as Partial<
      Record<ParameterLocation, ParameterObject[]>
    >;

    const args = ['http: BungieHttpProtocol'];
    if (parameters.length) args.push(`params: ${this.parametersType(parameters, imports)}`);

    const httpGenericArgs: string[] = [];
    const requestBody = method.requestBody;
    if (requestBody) {
      if (SchemaReader.isRequestBody(requestBody)) {
        const bodyType = this.resolver.resolve(requestBody.content['application/json'].schema!, imports);
        const bodyDoc = requestBody.description ? this.comments.block(requestBody.description) + '\n' : '';
        args.push(bodyDoc + 'body' + (requestBody.required ? '' : '?') + `: ${bodyType}`);
        httpGenericArgs.push(bodyType);
      } else if (isReferenceObject(requestBody)) {
        throw new Error("didn't expect this");
      }
    }
    imports.add('./', 'BungieHttpProtocol').addInterface(ServiceInterfaces.BungieResponse);

    const hasComponentResponse = !!grouped.query?.some(parameter => parameter.name === 'components');
    const isEntityLookup = operation.name === 'GetDestinyEntityDefinition';
    if (isEntityLookup) imports.add('./manifest/types', 'AllManifestComponents');

    const url = [
      'const baseUrl = `' +
        (route.includes('{')
          ? `${this.serverFor(route)}${route.replace(/{/g, '${params.')}`
          : `${this.serverFor(route)}${route}`) +
        '`',
      `const searchParams = ${grouped.query ? 'new URLSearchParams()' : 'undefined'}`,
      ...(grouped.query || []).map(
        parameter =>
          `if (params.${parameter.name} !== undefined) searchParams.append('${parameter.name}', params.${parameter.name}.toString())`
      )
    ].join('\n');

    const responseType = this.resolver.resolve(method.responses['200'], imports);
    httpGenericArgs.unshift(responseType);

    const throttle = method['x-documentation-attributes']?.ThrottleSecondsBetweenActionPerUser;
    const rateDoc = throttle && `Wait at least ${throttle}s between actions.`;
    const docs = this.comments.block(method.description! + (rateDoc ? '\n' + rateDoc : ''), [
      this.comments.seeLink('#' + operation.summary),
      ...this.classifier.docTags(meta)
    ]);

    const generic = hasComponentResponse
      ? '<K extends readonly DestinyComponentType[]>'
      : isEntityLookup
      ? '<T extends keyof AllManifestComponents>'
      : '';

    const hasBody = !!requestBody && SchemaReader.isRequestBody(requestBody);
    const fetchArgs = [
      `method: '${operation.method.toUpperCase()}'`,
      'baseUrl',
      'searchParams',
      ...(hasBody ? ['body', 'contentType: "application/json"'] : ['body: undefined'])
    ];

    const body = [url, `return await http<${httpGenericArgs.join(', ')}>({${fetchArgs.join(',\n')}})`].join('\n');
    const signature = `export async function ${name}${generic}(${args.join(', ')}): Promise<${responseType}> {`;
    return [docs, [signature, body, '}'].join('\n')].join('\n');
  }

  private serverFor(route: string): string {
    const server = this.doc.servers![0].url;
    const override = hostOverrides.find(candidate => route.includes(candidate.routeIncludes));
    return server === EndpointGenerator.DEFAULT_SERVER && override ? override.server : server;
  }

  private parametersType(parameters: ParameterObject[], imports: ImportSet): string {
    const members = parameters.map(parameter => {
      let type = this.resolver.resolve(parameter.schema!, imports);
      const doc = parameter.description ? this.comments.block(parameter.description) + '\n' : '';
      const isComponent = parameter.name === 'components' && type === 'DestinyComponentType[]';
      if (isComponent) type = '[...K]';
      return doc + parameter.name + (!parameter.required && !isComponent ? '?' : '') + `: ${type};`;
    });
    return '{\n' + this.comments.indent(members.join('\n'), 1) + '\n}';
  }
}
