import { mkdir, writeFile } from 'fs';
import path from 'path';
import prettier from 'prettier';

export interface TextPatch {
  file: string;
  find: string;
  replace: string;
}

export type Formatter = (file: string, contents: string) => string;

export const prettierFormatter: Formatter = (file, contents) =>
  prettier.format(contents, { ...prettier.resolveConfig.sync(file), filepath: file });

/**
 * Writes generated TypeScript: applies the text patches registered for the file, formats it, and creates its directory.
 * Writes run concurrently; call flush before reading anything back.
 */
export class SourceFileWriter {
  private readonly pending: Promise<void>[] = [];
  private readonly appliedPatches = new Set<number>();

  constructor(private readonly patches: readonly TextPatch[], private readonly format: Formatter = prettierFormatter) {}

  /** Writes `<file>.ts`. */
  writeTypeScript(file: string, contents: string): void {
    const fullPath = `${file}.ts`;
    this.pending.push(
      new Promise<void>((resolve, reject) =>
        mkdir(path.dirname(fullPath), { recursive: true }, error => (error ? reject(error) : resolve()))
      ).then(
        () =>
          new Promise<void>((resolve, reject) =>
            writeFile(fullPath, this.format(fullPath, this.applyPatches(fullPath, contents)), error =>
              error ? reject(error) : resolve()
            )
          )
      )
    );
  }

  async flush(): Promise<void> {
    await Promise.all(this.pending);
  }

  /** A patch that matched nothing means the spec changed under it, so generation must fail rather than pass silently. */
  assertAllPatchesApplied(): void {
    const unapplied = this.patches.filter((_patch, index) => !this.appliedPatches.has(index));
    if (unapplied.length) {
      throw new Error(
        `Text patches in overrides.mts matched nothing; the spec may have changed:\n${unapplied
          .map(patch => `${patch.file}: ${patch.find}`)
          .join('\n')}`
      );
    }
  }

  private applyPatches(fullPath: string, contents: string): string {
    const normalized = path.normalize(fullPath);
    return this.patches.reduce((text, patch, index) => {
      if (path.normalize(patch.file) !== normalized || !text.includes(patch.find)) return text;
      this.appliedPatches.add(index);
      return text.split(patch.find).join(patch.replace);
    }, contents);
  }
}
