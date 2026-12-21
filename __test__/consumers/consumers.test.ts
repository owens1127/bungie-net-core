import { ConsumerProject, ConsumerOptions } from './consumer-project';

interface Scenario extends ConsumerOptions {
  name: string;
  /** Whether tsc emits JavaScript that can be run under Node. */
  emits: boolean;
}

const scenarios: Scenario[] = [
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

describe('module resolution modes', () => {
  scenarios.forEach(({ name, emits, ...options }) => {
    it(name, () => {
      const project = new ConsumerProject(name, options).install();
      try {
        project.typecheck();
        if (emits) expect(project.runNode('out/index.js')).toContain('consumer ok public function');
      } finally {
        project.remove();
      }
    });
  });
});
