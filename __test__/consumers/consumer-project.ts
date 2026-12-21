import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { consumerSource } from './consumer-source';

const repoRoot = path.join(__dirname, '..', '..');

export interface ConsumerOptions {
  packageType: 'module' | 'commonjs';
  compilerOptions?: Record<string, unknown>;
  /** A TypeScript version to install into the project; the repository's own is used when omitted. */
  typescript?: string;
  dependencies?: string[];
  source?: string;
}

/** A throwaway project that depends on the packed library, the way a real consumer would. */
export class ConsumerProject {
  readonly dir: string;

  constructor(name: string, private readonly options: ConsumerOptions) {
    this.dir = fs.mkdtempSync(path.join(os.tmpdir(), `bungie-${name.replace(/\W+/g, '-')}-`));
  }

  /** The tarball packed once by the Jest global setup. */
  static get tarball(): string {
    const tarball = process.env.BUNGIE_PACKED_TARBALL;
    if (!tarball) throw new Error('BUNGIE_PACKED_TARBALL is not set; run through jest.consumers.config.js');
    return tarball;
  }

  static pack(destination: string): string {
    const packed = execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', destination], {
      cwd: repoRoot,
      encoding: 'utf8'
    });
    return path.join(destination, JSON.parse(packed)[0].filename);
  }

  install(): this {
    fs.mkdirSync(path.join(this.dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(this.dir, 'src', 'index.ts'), this.options.source ?? consumerSource);
    fs.writeFileSync(
      path.join(this.dir, 'package.json'),
      JSON.stringify({ name: 'consumer', private: true, type: this.options.packageType })
    );
    fs.writeFileSync(
      path.join(this.dir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: { target: 'es2022', strict: true, skipLibCheck: false, ...this.options.compilerOptions },
        include: ['src']
      })
    );
    const dependencies = [ConsumerProject.tarball, ...(this.options.dependencies ?? [])];
    if (this.options.typescript) dependencies.push(`typescript@${this.options.typescript}`);
    execFileSync('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts', ...dependencies], { cwd: this.dir });
    return this;
  }

  /** Throws with the compiler's output when the project does not typecheck. */
  typecheck(): void {
    const tsc = this.options.typescript
      ? path.join(this.dir, 'node_modules', 'typescript', 'bin', 'tsc')
      : path.join(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc');
    try {
      execFileSync('node', [tsc, '-p', this.dir], { encoding: 'utf8', stdio: 'pipe' });
    } catch (error) {
      throw new Error(String((error as { stdout?: string }).stdout ?? error));
    }
  }

  runNode(file: string, args: string[] = []): string {
    return execFileSync('node', [file, ...args], { cwd: this.dir, encoding: 'utf8', stdio: 'pipe' });
  }

  write(file: string, contents: string): string {
    const full = path.join(this.dir, file);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, contents);
    return full;
  }

  remove(): void {
    fs.rmSync(this.dir, { recursive: true, force: true });
  }
}
