import path from 'path';
import { ImportStatements } from '../emit/import-set.mjs';
import { SourceFileWriter } from '../emit/source-file-writer.mjs';
import { DefinitionObject } from '../model/definition.mjs';

/** Writes src/models/index.ts and src/enums/index.ts, which re-export every generated file. */
export class BarrelGenerator {
  constructor(private readonly imports: ImportStatements, private readonly writer: SourceFileWriter) {}

  generate(definitionsByFile: Record<string, DefinitionObject<'normal' | 'genericParams' | 'enum'>[]>): void {
    const models = new Map<string, string[]>();
    const enums = new Map<string, string[]>();
    const push = (map: Map<string, string[]>, file: string, name: string) =>
      map.set(file, [...new Set([...(map.get(file) ?? []), name])]);

    Object.entries(definitionsByFile).forEach(([file, definitions]) =>
      definitions.forEach(definition => {
        const module = definition.module as DefinitionObject<'enum'>['module'];
        if (module.enumFile) push(enums, module.enumFile, module.importName);
        push(models, file, module.importName);
      })
    );

    const modelContents = [
      'export * from "../interfaces/index.js"',
      ...Array.from(models, ([file, names]) => this.imports.statement(path.join('models', 'index'), file, names, true))
    ].join('\n');
    const enumContents = Array.from(enums, ([file, names]) =>
      this.imports.statement(path.join('enum', 'index'), file, names, true)
    ).join('\n');

    this.writer.writeTypeScript(path.join('src', 'models', 'index'), modelContents);
    this.writer.writeTypeScript(path.join('src', 'enums', 'index'), enumContents);
  }
}
