import fs from 'fs';
import path from 'path';
import { ConsumerProject } from './consumer-project';

/** Every concrete module name an `exports` entry with a runtime condition can be imported as. */
const expandEntryPoints = (packageDir: string): string[] => {
  const manifest = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8'));
  const specifiers: string[] = [];
  for (const [key, target] of Object.entries<any>(manifest.exports)) {
    if (typeof target === 'string' || !target.import || !target.require) continue;
    const name = key === '.' ? manifest.name : `${manifest.name}/${key.slice(2)}`;
    if (!key.includes('*')) {
      specifiers.push(name);
      continue;
    }
    const directory = path.join(packageDir, path.dirname(target.import.replace('*', '')));
    const files = fs.readdirSync(directory, { recursive: true, encoding: 'utf8' });
    files
      .filter(file => file.endsWith('.js'))
      .forEach(file => specifiers.push(name.replace('*', file.replace(/\.js$/, ''))));
  }
  return specifiers;
};

describe('every runtime entry point loads in plain Node', () => {
  let project: ConsumerProject;
  let specifiers: string[];

  beforeAll(() => {
    project = new ConsumerProject('runtime', { packageType: 'module' }).install();
    specifiers = expandEntryPoints(path.join(project.dir, 'node_modules', 'bungie-net-core'));
  });
  afterAll(() => project.remove());

  it('finds the entry points it is going to load', () => {
    expect(specifiers).toEqual(
      expect.arrayContaining([
        'bungie-net-core',
        'bungie-net-core/http',
        'bungie-net-core/endpoints/Destiny2',
        'bungie-net-core/restricted/Destiny2',
        'bungie-net-core/restricted/undocumented/Destiny2'
      ])
    );
  });

  it('import() resolves every entry point', () => {
    const script = project.write(
      'load.mjs',
      `const failures = [];
for (const specifier of ${JSON.stringify(specifiers)}) {
  try { await import(specifier); } catch (error) { failures.push(specifier + ': ' + error.message); }
}
console.log(JSON.stringify(failures));`
    );
    expect(JSON.parse(project.runNode(script))).toEqual([]);
  });

  it('require() resolves every entry point', () => {
    const script = project.write(
      'load.cjs',
      `const failures = [];
for (const specifier of ${JSON.stringify(specifiers)}) {
  try { require(specifier); } catch (error) { failures.push(specifier + ': ' + error.message); }
}
console.log(JSON.stringify(failures));`
    );
    expect(JSON.parse(project.runNode(script))).toEqual([]);
  });

  it('the ESM and CommonJS builds export the same names', () => {
    const script = project.write(
      'compare.mjs',
      `import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const compared = [];
for (const specifier of ${JSON.stringify(specifiers)}) {
  const esm = Object.keys(await import(specifier)).filter(key => key !== 'default').sort();
  const cjs = Object.keys(require(specifier)).filter(key => key !== 'default' && key !== '__esModule').sort();
  if (JSON.stringify(esm) !== JSON.stringify(cjs)) compared.push(specifier);
}
console.log(JSON.stringify(compared));`
    );
    expect(JSON.parse(project.runNode(script))).toEqual([]);
  });
});
