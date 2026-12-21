import path from 'path';
import _ from 'underscore';
import { ServiceInterfaces } from '../model/definition.mjs';

/** The names a generated file imports, grouped by the module they come from, in the order they were first needed. */
export class ImportSet {
  private readonly names = new Map<string, Set<string>>();

  add(file: string, name: string): this {
    const existing = this.names.get(file);
    if (existing) existing.add(name);
    else this.names.set(file, new Set([name]));
    return this;
  }

  addInterface(serviceInterface: ServiceInterfaces): this {
    return this.add(`./interfaces/${serviceInterface}`, serviceInterface);
  }

  entries(): [string, string[]][] {
    return Array.from(this.names, ([file, names]) => [file, Array.from(names)]);
  }
}

/** Turns module names into relative import and export statements for files under src. */
export class ImportStatements {
  constructor(private readonly sourceRoot: string = path.join(process.cwd(), './src')) {}

  /** One statement, or null when there is nothing to import or the file would import from itself. */
  statement(currentFile: string, fileName: string, names: string[], exported = false): string | null {
    const compacted = _.compact(names);
    if (fileName === currentFile || !compacted.length) return null;
    const start = path.join(this.sourceRoot, currentFile);
    const end = path.join(this.sourceRoot, fileName === './' ? './index' : fileName);
    const relative = path.relative(start, end);
    return `${exported ? 'export' : 'import'} { ${compacted.join(', ')} } from '${
      relative.startsWith('../../') ? relative.substring(3) : relative.substring(1)
    }.js'`;
  }

  /** The import statements for everything in `imports`, one per source module. */
  render(currentFile: string, imports: ImportSet): string[] {
    return _.compact(imports.entries().map(([file, names]) => this.statement(currentFile, file, names)));
  }
}
