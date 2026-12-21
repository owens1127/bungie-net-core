import { ConsumerProject } from './consumer-project';

describe('bundlers resolve the exports map and produce working output', () => {
  let project: ConsumerProject;

  beforeAll(() => {
    project = new ConsumerProject('bundlers', {
      packageType: 'module',
      dependencies: ['esbuild@0.24.2']
    }).install();
  });
  afterAll(() => project.remove());

  const esbuild = (...args: string[]) =>
    project.runNode('node_modules/esbuild/bin/esbuild', ['src/index.ts', '--bundle', '--log-level=warning', ...args]);

  it('bundles for Node as ESM and runs', () => {
    esbuild('--platform=node', '--format=esm', '--outfile=out/node.mjs');
    expect(project.runNode('out/node.mjs')).toContain('consumer ok public function');
  });

  it('bundles for Node as CommonJS and runs', () => {
    esbuild('--platform=node', '--format=cjs', '--outfile=out/node.cjs');
    expect(project.runNode('out/node.cjs')).toContain('consumer ok public function');
  });

  it('bundles for the browser without needing Node built-ins', () => {
    esbuild('--platform=browser', '--format=esm', '--outfile=out/browser.js');
  });
});
