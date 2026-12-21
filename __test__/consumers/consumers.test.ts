import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { consumerSource } from './consumer-source';

const repoRoot = path.join(__dirname, '..', '..');
const tsc = path.join(repoRoot, 'node_modules', 'typescript', 'bin', 'tsc');

interface ConsumerConfig {
  name: string;
  packageType: 'module' | 'commonjs';
  compilerOptions: Record<string, unknown>;
  /** Whether tsc emits JavaScript that can be run under Node. */
  emits: boolean;
}

const base = { target: 'es2022', strict: true, skipLibCheck: false };
const configs: ConsumerConfig[] = [
  {
    name: 'nodenext, ESM package',
    packageType: 'module',
    compilerOptions: { module: 'nodenext', moduleResolution: 'nodenext', outDir: 'out' },
    emits: true
  },
  {
    name: 'nodenext, CommonJS package',
    packageType: 'commonjs',
    compilerOptions: { module: 'nodenext', moduleResolution: 'nodenext', outDir: 'out' },
    emits: true
  },
  {
    name: 'node16, ESM package',
    packageType: 'module',
    compilerOptions: { module: 'node16', moduleResolution: 'node16', outDir: 'out' },
    emits: true
  },
  {
    name: 'bundler',
    packageType: 'module',
    compilerOptions: { module: 'esnext', moduleResolution: 'bundler', noEmit: true },
    emits: false
  },
  {
    name: 'bundler with isolatedModules and verbatimModuleSyntax',
    packageType: 'module',
    compilerOptions: {
      module: 'esnext',
      moduleResolution: 'bundler',
      noEmit: true,
      isolatedModules: true,
      verbatimModuleSyntax: true
    },
    emits: false
  },
  {
    name: 'node10, CommonJS',
    packageType: 'commonjs',
    compilerOptions: {
      module: 'commonjs',
      moduleResolution: 'node10',
      target: 'es2019',
      outDir: 'out',
      esModuleInterop: true
    },
    emits: true
  },
  {
    name: 'node10, esnext modules',
    packageType: 'module',
    compilerOptions: { module: 'esnext', moduleResolution: 'node', target: 'es2019', noEmit: true },
    emits: false
  }
];

describe('the packed library works from consumers with different TypeScript configs', () => {
  let workDir: string;
  let tarball: string;

  beforeAll(() => {
    workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bungie-consumers-'));
    const packed = execFileSync('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', workDir], {
      cwd: repoRoot,
      encoding: 'utf8'
    });
    tarball = path.join(workDir, JSON.parse(packed)[0].filename);
  });

  afterAll(() => fs.rmSync(workDir, { recursive: true, force: true }));

  configs.forEach(config => {
    it(config.name, () => {
      const dir = path.join(workDir, config.name.replace(/\W+/g, '-'));
      fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
      fs.writeFileSync(path.join(dir, 'src', 'index.ts'), consumerSource);
      fs.writeFileSync(
        path.join(dir, 'package.json'),
        JSON.stringify({ name: 'consumer', private: true, type: config.packageType })
      );
      fs.writeFileSync(
        path.join(dir, 'tsconfig.json'),
        JSON.stringify({ compilerOptions: { ...base, ...config.compilerOptions }, include: ['src'] })
      );
      execFileSync('npm', ['install', '--no-audit', '--no-fund', '--ignore-scripts', tarball], { cwd: dir });

      expect(() => execFileSync('node', [tsc, '-p', dir], { encoding: 'utf8', stdio: 'pipe' })).not.toThrow();
      if (config.emits) {
        const output = execFileSync('node', [path.join(dir, 'out', 'index.js')], { cwd: dir, encoding: 'utf8' });
        expect(output).toContain('consumer ok public function');
      }
    });
  });
});
