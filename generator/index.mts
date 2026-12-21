/**
 * This is a custom, hand-rolled generator for TS typings for the Bungie.net API.
 * The script is is based on the idea of bungie-api-ts, {@link https://github.com/DestinyItemManager/bungie-api-ts/}
 */

import fs from 'fs';
import _ from 'underscore';
import { OpenAPIObject, PathItemObject } from 'openapi3-ts';
import { generateComponentFile, generateSuperIndex } from './generate-component.mjs';
import { generateManifestTypes } from './generate-manifest-types.mjs';
import { generateEndpointFile } from './generate-endpoints.mjs';
import { getTags } from './util.mjs';
import { createTree } from './parse-schema-tree.mjs';
import { applySpecCorrections, readObservedCorrections } from './spec-corrections.mjs';
import { generateJsonSchemas } from './generate-json-schemas.mjs';
import { generateMetaFile } from './endpoint-meta.mjs';
import { generateOutOfSpecReport } from './out-of-spec-report.mjs';
import { assertAllTextPatchesApplied, flushWrites } from './writing-utils.mjs';

const generatedPaths = [
  './src/endpoints',
  './src/restricted',
  './src/meta.ts',
  './src/models',
  './src/enums',
  './src/manifest/types.ts'
];

(async () => {
  generatedPaths.forEach(generatedPath => fs.rmSync(generatedPath, { recursive: true, force: true }));
  if (process.argv.includes('--clean')) return;

  const doc = JSON.parse(fs.readFileSync('./api-src/openapi.json').toString()) as OpenAPIObject;
  const observedCorrections = readObservedCorrections('./generator/overrides.observed.json');
  const staleCorrections = applySpecCorrections(doc, observedCorrections);
  if (staleCorrections.length) {
    console.warn(
      `${staleCorrections.length} corrections in overrides.observed.json no longer apply to the spec and can be removed`
    );
  }

  // Pairs of [request path, path service description]
  const paths = _.pairs(doc.paths) as [string, PathItemObject][];

  const componentMap = createTree(paths, doc);

  const definitionsByFile = _.groupBy(Array.from(componentMap.values()), def =>
    def.module.type === 'normal' || def.module.type === 'genericParams' || def.module.type === 'enum'
      ? def.module.fileName
      : ''
  );
  delete definitionsByFile[''];

  generateSuperIndex(definitionsByFile);

  _.forEach(definitionsByFile, (definitions, file) => {
    generateComponentFile(file, definitions, doc, componentMap);
  });

  const pathsByTag = _.groupBy(paths, ([route, path]) => _.first(Array.from(getTags(path)))!);

  const endpointMeta = Object.assign(
    {},
    ..._.map(pathsByTag, (paths, tag) => generateEndpointFile(tag, paths, doc, componentMap))
  );
  generateMetaFile(endpointMeta);
  generateJsonSchemas(doc, pathsByTag);
  generateOutOfSpecReport(doc.info.version, endpointMeta, observedCorrections, staleCorrections);

  generateManifestTypes(
    Array.from(componentMap.values()).filter(v => v.data.manifest),
    doc,
    observedCorrections
  );

  await flushWrites();
  assertAllTextPatchesApplied();
})();
