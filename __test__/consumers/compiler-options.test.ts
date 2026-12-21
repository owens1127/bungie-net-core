import { ConsumerProject } from './consumer-project';

const nodenext = { module: 'nodenext', moduleResolution: 'nodenext', noEmit: true };

const variants: Record<string, Record<string, unknown>> = {
  'strict off': { strict: false },
  'exactOptionalPropertyTypes, noUncheckedIndexedAccess, noImplicitOverride': {
    exactOptionalPropertyTypes: true,
    noUncheckedIndexedAccess: true,
    noImplicitOverride: true,
    noPropertyAccessFromIndexSignature: true
  },
  'consumer emits declarations (inferred types must be nameable)': {
    declaration: true,
    declarationMap: true,
    noEmit: false,
    emitDeclarationOnly: true,
    outDir: 'out'
  },
  'target es2015': { target: 'es2015', lib: ['es2015', 'dom'] },
  'lib es2022 without DOM, relying on @types/node for fetch': { lib: ['es2022'] },
  'isolatedDeclarations-style strictness': { strict: true, noUnusedLocals: false, noImplicitReturns: true }
};

describe('consumer compiler options', () => {
  Object.entries(variants).forEach(([name, compilerOptions]) => {
    it(name, () => {
      const project = new ConsumerProject(name, {
        packageType: 'module',
        compilerOptions: { ...nodenext, ...compilerOptions },
        dependencies: ['@types/node@22']
      }).install();
      try {
        project.typecheck();
      } finally {
        project.remove();
      }
    });
  });
});
