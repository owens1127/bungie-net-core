import fs from 'fs';
import _ from 'underscore';
import { DocComments } from '../emit/doc-comments.mjs';
import { ImportSet, ImportStatements } from '../emit/import-set.mjs';
import { SourceFileWriter } from '../emit/source-file-writer.mjs';
import { ServiceInterfaces } from '../model/definition.mjs';
import { EndpointMeta, ObservedAccess } from '../model/endpoint-meta.mjs';

export interface HiddenRoute {
  operation: string;
  method: 'GET' | 'POST';
  path: string;
  queryParams: string[];
  access: ObservedAccess;
  errorStatus: string | null;
}

const ACCESS_NOTES: Record<ObservedAccess, string> = {
  'user-auth': 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
  'key-only': 'Answered to a call with only an API key.',
  restricted: 'Answered as restricted.',
  retired: 'Bungie answers that this route is retired.',
  broken: 'Bungie answers with an error for every call.',
  unknown: 'No usable answer was observed.'
};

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
    private readonly fileHeader: string
  ) {}

  /** Writes the files and returns each route's entry for the endpoint meta table. */
  generate(): Record<string, EndpointMeta> {
    const meta: Record<string, EndpointMeta> = {};
    const routes: HiddenRoute[] = JSON.parse(fs.readFileSync(this.hiddenRoutesFile, 'utf8'));
    const byService = _.groupBy(routes, route => route.operation.split('.')[0]);

    Object.entries(byService).forEach(([service, serviceRoutes]) => {
      const file = `undocumented/${service}`;
      const imports = new ImportSet().add('./', 'BungieHttpProtocol').addInterface(ServiceInterfaces.BungieResponse);
      const sorted = _.sortBy(serviceRoutes, route => route.operation);
      const functions = sorted.map(route => this.generateFunction(route));
      sorted.forEach(route => {
        meta[`Undocumented.${service}.${this.functionName(route)}`] = {
          status: 'undocumented',
          scopes: [],
          access: route.access,
          note: ACCESS_NOTES[route.access],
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

  private generateFunction(route: HiddenRoute): string {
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

    const docs = this.comments.block(
      `Not in the published spec: found by reading the bungie.net web app, so it can change or disappear without notice. The path parameters are unnamed and the response shape is unknown.`,
      [
        '@undocumented',
        `@access ${ACCESS_NOTES[route.access]}${route.errorStatus ? ` Probe answer: ${route.errorStatus}.` : ''}`,
        ...(route.access === 'restricted' ? ['@restricted Answered as restricted to a third-party probe.'] : [])
      ]
    );

    return [
      docs,
      `export async function ${functionName}(${args.join(', ')}): Promise<BungieNetResponse<unknown>> {`,
      'const baseUrl = `' + UndocumentedEndpointGenerator.SERVER + urlPath + '`',
      searchParams,
      `return await http<BungieNetResponse<unknown>${route.method === 'POST' ? ', unknown' : ''}>({${fetchArgs.join(
        ',\n'
      )}})`,
      '}'
    ].join('\n');
  }
}
