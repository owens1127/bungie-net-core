import { OpenAPIObject } from 'openapi3-ts';
import { DefinitionObject } from './types.mjs';
import { ObservedCorrection } from './overrides.mjs';
import _ from 'underscore';
import { generateHeader, generateImports, writeOutFile } from './writing-utils.mjs';
import fs from 'fs';
import path from 'path';

const typesFile = './manifest/types';

/** Which manifest tables exist is read from a checked-in snapshot, so generation is offline and deterministic. */
export function generateManifestTypes(
  defs: DefinitionObject<'normal'>[],
  doc: OpenAPIObject,
  corrections: ObservedCorrection[]
) {
  const manifest: { tables: string[]; languages: string[] } = JSON.parse(
    fs.readFileSync('./generator/manifest-tables.json', 'utf8')
  );

  const jsonKeys = manifest.tables;
  // exclude some tables from the definitionmanifest table because we don't have the format for them
  const defsToInclude = defs.filter(def => jsonKeys.includes(def.module.importName));

  const languageList = manifest.languages;

  const imports = _.compact(
    defsToInclude.map(def => generateImports(typesFile, def.module.fileName, [def.module.importName]))
  );

  imports.push(`import { DestinyDefinition } from '../interfaces/index.js';`);

  // defs we have documentation for. some stuff in manifest doesn't have type definitions. idk why.
  const extraJsonKeys = jsonKeys.filter(key => !defsToInclude.map(d => d.module.importName).includes(key));

  const subsetTables = corrections.flatMap(correction => (correction.kind === 'subsetTable' ? [correction] : []));
  const subsetNames = subsetTables.map(subset => subset.component);
  const subsetType = (subset: (typeof subsetTables)[number]) => {
    const keys = (names: string[]) => names.map(name => `'${name}'`).join(' | ');
    return `'${subset.component}': Pick<${subset.of}, ${keys(subset.required)}> & Partial<Pick<${subset.of}, ${keys(
      subset.optional
    )}>>;`;
  };

  const allManifestComponentsType = [
    `export type AllManifestComponents = {`,
    defsToInclude.map(d => `'${d.module.importName}': ${d.module.importName};`).join('\n'),
    extraJsonKeys
      .filter(k => !subsetNames.includes(k))
      .map(k => `'${k}': DestinyDefinition<unknown>;`)
      .join('\n'),
    subsetTables.map(subsetType).join('\n'),
    '}'
  ].join('\n');

  const languageType = `export type ManifestLanguage = ${languageList.map(l => `'${l}'`).join(' | ')}`;

  writeOutFile(
    path.join('./src', typesFile),
    '.ts',
    [generateHeader(doc), imports.join('\n'), allManifestComponentsType, languageType].join('\n\n')
  );
}
