/**
 * Hand-rolled generator for the Bungie.net TypeScript client, in the spirit of bungie-api-ts
 * {@link https://github.com/DestinyItemManager/bungie-api-ts/}. `--clean` removes the generated source and stops.
 */
import { GeneratorPipeline } from './pipeline.mjs';

const pipeline = new GeneratorPipeline({
  specFile: './api-src/openapi.json',
  observedCorrectionsFile: './generator/overrides.observed.json',
  manifestTablesFile: './generator/manifest-tables.json',
  hiddenRoutesFile: './generator/overrides.hidden-routes.json',
  undocumentedResponsesFile: './generator/overrides.undocumented-responses.json',
  outOfSpecReportFile: './OUT_OF_SPEC.md',
  jsonSchemaFile: './__test__/contract/schemas.generated.json',
  generatedSourcePaths: [
    './src/endpoints',
    './src/restricted',
    './src/meta.ts',
    './src/models',
    './src/enums',
    './src/manifest/types.ts'
  ]
});

if (process.argv.includes('--clean')) pipeline.removeGeneratedSource();
else await pipeline.run();
