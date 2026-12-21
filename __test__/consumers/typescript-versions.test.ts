import { ConsumerProject } from './consumer-project';

describe('older TypeScript compilers read the published declarations', () => {
  ['4.9.5', '5.0.4', '5.4.5'].forEach(version => {
    it(`TypeScript ${version}`, () => {
      const project = new ConsumerProject(`ts-${version}`, {
        packageType: 'module',
        typescript: version,
        compilerOptions: { module: 'nodenext', moduleResolution: 'nodenext', noEmit: true }
      }).install();
      try {
        project.typecheck();
      } finally {
        project.remove();
      }
    });
  });
});
