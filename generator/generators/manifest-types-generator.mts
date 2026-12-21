import fs from 'fs';
import path from 'path';
import _ from 'underscore';
import { ImportStatements } from '../emit/import-set.mjs';
import { SourceFileWriter } from '../emit/source-file-writer.mjs';
import { DefinitionObject } from '../model/definition.mjs';
import { ObservedCorrection } from '../overrides.mjs';

type SubsetTable = Extract<ObservedCorrection, { kind: 'subsetTable' }>;

/**
 * Writes src/manifest/types.ts. Which tables exist is read from a checked-in snapshot, so generation is offline and
 * deterministic.
 */
export class ManifestTypesGenerator {
  private static readonly TYPES_FILE = './manifest/types';

  constructor(
    private readonly imports: ImportStatements,
    private readonly writer: SourceFileWriter,
    private readonly fileHeader: string,
    private readonly snapshotFile: string
  ) {}

  generate(definitions: DefinitionObject<'normal'>[], corrections: ObservedCorrection[]): void {
    const snapshot: { tables: string[]; languages: string[] } = JSON.parse(fs.readFileSync(this.snapshotFile, 'utf8'));
    const typed = definitions.filter(definition => snapshot.tables.includes(definition.module.importName));

    const imports = _.compact(
      typed.map(definition =>
        this.imports.statement(ManifestTypesGenerator.TYPES_FILE, definition.module.fileName, [
          definition.module.importName
        ])
      )
    );
    imports.push(`import { DestinyDefinition } from '../interfaces/index.js';`);

    // Tables the manifest serves but the spec does not describe.
    const untyped = snapshot.tables.filter(
      table => !typed.map(definition => definition.module.importName).includes(table)
    );
    const subsets = corrections.filter((correction): correction is SubsetTable => correction.kind === 'subsetTable');
    const subsetNames = subsets.map(subset => subset.component);

    const allManifestComponents = [
      `export type AllManifestComponents = {`,
      typed.map(definition => `'${definition.module.importName}': ${definition.module.importName};`).join('\n'),
      untyped
        .filter(table => !subsetNames.includes(table))
        .map(table => `'${table}': DestinyDefinition<unknown>;`)
        .join('\n'),
      subsets.map(subset => this.subsetType(subset)).join('\n'),
      '}'
    ].join('\n');

    const languageType = `export type ManifestLanguage = ${snapshot.languages.map(l => `'${l}'`).join(' | ')}`;

    this.writer.writeTypeScript(
      path.join('./src', ManifestTypesGenerator.TYPES_FILE),
      [this.fileHeader, imports.join('\n'), allManifestComponents, languageType].join('\n\n')
    );
  }

  private subsetType(subset: SubsetTable): string {
    const keys = (names: string[]) => names.map(name => `'${name}'`).join(' | ');
    return `'${subset.component}': Pick<${subset.of}, ${keys(subset.required)}> & Partial<Pick<${subset.of}, ${keys(
      subset.optional
    )}>>;`;
  }
}
