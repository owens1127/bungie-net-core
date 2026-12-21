import { OpenAPIObject, ParameterLocation, ParameterObject, PathItemObject, isReferenceObject } from 'openapi3-ts';
import {
  camelCase,
  docComment,
  generateHeader,
  generateImports,
  indent,
  seeLink,
  writeOutFile
} from './writing-utils.mjs';
import path from 'path';
import _ from 'underscore';
import { isRequestBodyObject } from './open-api-3-util.mjs';
import { resolveParamType } from './resolve-parameters.mjs';
import { DefinitionObject, EndpointMeta, ServiceInterfaces } from './types.mjs';
import { addValue, getTags, importInterface } from './util.mjs';
import { endpointDocTags, resolveEndpointMeta } from './endpoint-meta.mjs';
import { hostOverrides, parameterLocationOverrides } from './overrides.mjs';

export function generateEndpointFile(
  tag: string,
  paths: [string, PathItemObject][],
  doc: OpenAPIObject,
  components: Map<string, DefinitionObject<any>>
): Record<string, EndpointMeta> {
  const metaEntries: Record<string, EndpointMeta> = {};
  const outputs = {
    endpoints: { importFiles: new Map<string, Set<string>>(), defs: new Array<string>() },
    restricted: { importFiles: new Map<string, Set<string>>(), defs: new Array<string>() }
  };

  _.forEach(paths, ([route, pathDef]) => {
    const meta = resolveEndpointMeta(pathDef.summary!, pathDef.get || pathDef.post!);
    const output = meta.status === 'restricted' ? outputs.restricted : outputs.endpoints;
    const { definition, functionName } = generateEndpointDefinition(
      route,
      pathDef,
      meta,
      doc,
      components,
      output.importFiles
    );
    output.defs.push(definition);
    metaEntries[`${tag}.${functionName}`] = meta;
  });

  _.forEach(outputs, ({ importFiles, defs }, directory) => {
    if (!defs.length) return;
    const filename = path.join(`./${directory}`, tag);
    const definition = [
      generateHeader(doc),
      _.compact(
        _.map(Array.from(importFiles.entries()), ([key, value]) => generateImports(filename, key, Array.from(value)))
      ).join('\n'),
      defs.join('\n\n')
    ].join('\n\n');

    writeOutFile(path.join('./src', filename), '.ts', definition);
  });

  return metaEntries;
}

function generateEndpointDefinition(
  route: string,
  pathDef: PathItemObject,
  meta: EndpointMeta,
  doc: OpenAPIObject,
  components: Map<string, DefinitionObject<any>>,
  importFiles: Map<string, Set<string>>
): { definition: string; functionName: string } {
  let server = doc.servers![0].url;
  // strict condition, so no surprises if doc.servers changes
  const hostOverride = hostOverrides.find(override => route.includes(override.routeIncludes));
  if (server === 'https://www.bungie.net/Platform' && hostOverride) {
    server = hostOverride.server;
  }
  const name = _.last(pathDef.summary!.split('.'))!;
  const method = pathDef.get ? 'GET' : 'POST';
  const methodDef = pathDef.get || pathDef.post!;
  const tags = getTags(pathDef);
  const params = (methodDef.parameters || []) as ParameterObject[];
  const link = seeLink('#' + pathDef.summary);
  const rateDoc =
    methodDef['x-documentation-attributes']?.ThrottleSecondsBetweenActionPerUser &&
    `Wait at least ${methodDef['x-documentation-attributes']?.ThrottleSecondsBetweenActionPerUser}s between actions.`;

  params.forEach(param => {
    const locationOverride = parameterLocationOverrides.find(override => override.name === param.name);
    if (locationOverride) param.in = locationOverride.in;
  });

  const groupedParams = _.groupBy(params, param => param.in) as Partial<Record<ParameterLocation, ParameterObject[]>>;

  const args = ['http: BungieHttpProtocol'];

  if (params.length) {
    args.push(`params: ${generateParamsType(params, components, importFiles)}`);
  }

  const httpGenericArgs: string[] = [];
  if (methodDef.requestBody) {
    if (isRequestBodyObject(methodDef.requestBody)) {
      const schema = methodDef.requestBody.content['application/json'].schema!;

      const paramType = resolveParamType(schema, components, importFiles, null);
      const docString = methodDef.requestBody.description ? docComment(methodDef.requestBody.description) + '\n' : '';

      args.push(docString + 'body' + (methodDef.requestBody.required ? '' : '?') + `: ${paramType}`);
      httpGenericArgs.push(paramType);
    } else if (isReferenceObject(methodDef.requestBody)) {
      throw new Error("didn't expect this");
    }
  }
  addValue(importFiles, './', 'BungieHttpProtocol');
  importInterface(ServiceInterfaces.BungieResponse, importFiles);

  const hasComponentResponse = !!groupedParams.query?.some(param => param.name === 'components');
  const getEntity = name === 'GetDestinyEntityDefinition';

  if (getEntity) {
    addValue(importFiles, './manifest/types', 'AllManifestComponents');
  }

  const urlString = [
    'const baseUrl = `' +
      (route.includes('{') ? `${server}${route.replace(/{/g, '${params.')}` : `${server}${route}`) +
      '`',
    `const searchParams = ${groupedParams.query ? 'new URLSearchParams()' : 'undefined'}`,
    ...(groupedParams.query || []).map(param => {
      return `if (params.${param.name} !== undefined) searchParams.append('${param.name}', params.${param.name}.toString())`;
    })
  ].join('\n');

  const responseType = resolveParamType(methodDef.responses['200'], components, importFiles, null);
  httpGenericArgs.unshift(responseType);

  const docs = docComment(methodDef.description! + (rateDoc ? '\n' + rateDoc : ''), [link, ...endpointDocTags(meta)]);

  const generic = hasComponentResponse
    ? '<K extends readonly DestinyComponentType[]>'
    : getEntity
    ? '<T extends keyof AllManifestComponents>'
    : '';

  const fetchArgs = [
    `method: '${method}'`,
    'baseUrl',
    'searchParams',
    ...(methodDef.requestBody && isRequestBodyObject(methodDef.requestBody)
      ? ['body', 'contentType: "application/json"']
      : ['body: undefined'])
  ];

  const functionBody = [urlString, `return await http<${httpGenericArgs.join(', ')}>({${fetchArgs.join(',\n')}})`].join(
    '\n'
  );

  const definition = [
    `export async function ${camelCase(name)}${generic}(${args.join(', ')}): Promise<${responseType}> {`,
    functionBody,
    '}'
  ].join('\n');

  return { definition: [docs, definition].join('\n'), functionName: camelCase(name) };
}

function generateParamsType(
  params: ParameterObject[],
  components: Map<string, DefinitionObject>,
  importFiles: Map<string, Set<string>>
) {
  const parameterArgs = params.map(param => {
    let paramType = resolveParamType(param.schema!, components, importFiles, null);
    const docString = param.description ? docComment(param.description) + '\n' : '';

    const isComponent = param.name === 'components' && paramType === 'DestinyComponentType[]';
    if (isComponent) {
      paramType = '[...K]';
    }

    return docString + param.name + (!param.required && !isComponent ? '?' : '') + `: ${paramType};`;
  });

  return '{\n' + indent(parameterArgs.join('\n'), 1) + '\n}';
}
