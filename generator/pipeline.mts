import fs from 'fs';
import { OpenAPIObject } from 'openapi3-ts';
import { DocComments } from './emit/doc-comments.mjs';
import { ImportStatements } from './emit/import-set.mjs';
import { SourceFileWriter } from './emit/source-file-writer.mjs';
import { BarrelGenerator } from './generators/barrel-generator.mjs';
import { EndpointClassifier } from './generators/endpoint-classifier.mjs';
import { EndpointGenerator } from './generators/endpoint-generator.mjs';
import { JsonSchemaGenerator } from './generators/json-schema-generator.mjs';
import { ManifestTypesGenerator } from './generators/manifest-types-generator.mjs';
import { MetaFileGenerator } from './generators/meta-file-generator.mjs';
import { UndocumentedEndpointGenerator } from './generators/undocumented-endpoint-generator.mjs';
import { ModelGenerator } from './generators/model-generator.mjs';
import { EndpointMeta } from './model/endpoint-meta.mjs';
import { HiddenRouteAccess } from './model/hidden-route-access.mjs';
import { ObservedCorrection, optionalProperties, textPatches, undocumentedRoutePolicy } from './overrides.mjs';
import { OutOfSpecReport } from './reports/out-of-spec-report.mjs';
import { ComponentTree } from './spec/component-tree.mjs';
import { OperationCatalog } from './spec/operation-catalog.mjs';
import { SchemaReader } from './spec/schema-reader.mjs';
import { SpecCorrector } from './spec/spec-corrector.mjs';
import { PropertyOptionality } from './types/property-optionality.mjs';
import { TypeResolver } from './types/type-resolver.mjs';

export interface GeneratorPaths {
  specFile: string;
  observedCorrectionsFile: string;
  manifestTablesFile: string;
  hiddenRoutesFile: string;
  undocumentedResponsesFile: string;
  outOfSpecReportFile: string;
  jsonSchemaFile: string;
  /** Everything the generator writes under src, removed before each run. */
  generatedSourcePaths: string[];
}

/** Turns the Bungie OpenAPI spec and this library's recorded corrections into src, the contract schemas, and OUT_OF_SPEC.md. */
export class GeneratorPipeline {
  constructor(private readonly paths: GeneratorPaths) {}

  removeGeneratedSource(): void {
    this.paths.generatedSourcePaths.forEach(generated => fs.rmSync(generated, { recursive: true, force: true }));
  }

  async run(): Promise<void> {
    this.removeGeneratedSource();

    const doc = JSON.parse(fs.readFileSync(this.paths.specFile).toString()) as OpenAPIObject;
    const observed: ObservedCorrection[] = fs.existsSync(this.paths.observedCorrectionsFile)
      ? JSON.parse(fs.readFileSync(this.paths.observedCorrectionsFile, 'utf8'))
      : [];
    const stale = new SpecCorrector(doc).apply(observed);
    if (stale.length) {
      console.warn(
        `${stale.length} corrections in overrides.observed.json no longer apply to the spec and can be removed`
      );
    }

    const reader = new SchemaReader(doc);
    const catalog = new OperationCatalog(doc);
    const tree = ComponentTree.build(catalog.operations, reader);
    const operationsByTag = catalog.byTag();

    const comments = new DocComments(doc.info);
    const fileHeader = comments.header();
    const imports = new ImportStatements();
    const writer = new SourceFileWriter(textPatches);
    const resolver = new TypeResolver(tree.definitions);
    const optionality = new PropertyOptionality(optionalProperties);

    const definitionsByFile = tree.byFile();
    new BarrelGenerator(imports, writer).generate(definitionsByFile);
    const models = new ModelGenerator(resolver, optionality, comments, imports, writer, fileHeader);
    Object.entries(definitionsByFile).forEach(([file, definitions]) => models.generateFile(file, definitions));

    const endpoints = new EndpointGenerator(
      doc,
      resolver,
      new EndpointClassifier(),
      comments,
      imports,
      writer,
      fileHeader
    );
    const endpointMeta: Record<string, EndpointMeta> = Object.assign(
      {},
      ...Object.entries(operationsByTag).map(([tag, operations]) => endpoints.generateService(tag, operations))
    );
    const undocumentedMeta = new UndocumentedEndpointGenerator(
      this.paths.hiddenRoutesFile,
      comments,
      imports,
      writer,
      fileHeader,
      resolver,
      this.paths.undocumentedResponsesFile,
      new HiddenRouteAccess(undocumentedRoutePolicy)
    ).generate();
    new MetaFileGenerator(writer).generate({ ...endpointMeta, ...undocumentedMeta });

    new JsonSchemaGenerator(reader, optionality).generate(operationsByTag, this.paths.jsonSchemaFile);
    new OutOfSpecReport(
      this.paths.hiddenRoutesFile,
      this.paths.outOfSpecReportFile,
      new HiddenRouteAccess(undocumentedRoutePolicy)
    ).write(doc.info.version, endpointMeta, observed, stale);
    new ManifestTypesGenerator(imports, writer, fileHeader, this.paths.manifestTablesFile).generate(
      tree.withManifestTable(),
      observed
    );

    await writer.flush();
    writer.assertAllPatchesApplied();
  }
}
