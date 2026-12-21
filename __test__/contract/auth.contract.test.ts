import Ajv from 'ajv';
import fs from 'fs';
import path from 'path';
import { endpointMeta } from '../../src/meta';
import { ContractReport } from './contract-report';
import { entityDefinitionTables, fixturesDir, ObservedEndpoints } from './fixtures';
import schemas from './schemas.generated.json';

const authDir = path.join(fixturesDir, 'authenticated');
const observedFile = path.join(authDir, 'observed.json');
const hasCapture = fs.existsSync(observedFile);
const observed: ObservedEndpoints = hasCapture ? JSON.parse(fs.readFileSync(observedFile, 'utf8')) : {};
const meta = endpointMeta as Record<string, { status: string; scopes: readonly string[] }>;

const readFixture = (directory: string, name: string) => {
  const file = path.join(directory, 'endpoints', `${name}.json`);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
};

/** Every property path in a response, with array indexes and numeric dictionary keys collapsed. */
const propertyPaths = (value: unknown, prefix = '', paths = new Set<string>()): Set<string> => {
  if (Array.isArray(value)) value.forEach(item => propertyPaths(item, `${prefix}[]`, paths));
  else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const segment = /^-?\d{4,}$/.test(key) ? '*' : key;
      paths.add(`${prefix}/${segment}`);
      propertyPaths(child, `${prefix}/${segment}`, paths);
    }
  }
  return paths;
};

if (!hasCapture) it.todo('signed-in checks are not run yet: npm run auth:login, then npm run capture:auth');

const describeAuthenticated = hasCapture ? describe : describe.skip;

describeAuthenticated('authenticated captures (run npm run auth:login, then npm run capture:auth)', () => {
  const ajv = new Ajv({ allErrors: true, strict: false, verbose: true });

  Object.keys(observed).forEach(name => {
    const body = readFixture(authDir, name);
    if (!body) return;

    it(`${name}: the authenticated response matches the generated types`, () => {
      const table = entityDefinitionTables[name];
      const schema = table ? (schemas.manifest as any)[table] : (schemas.endpoints as any)[name];
      const validate = ajv.compile({ ...schema, definitions: schemas.definitions });
      const report = new ContractReport(name);
      if (!validate(table ? body.Response : body)) report.record(validate.errors, name);

      const reportFile = path.join(fixturesDir, 'reports', `authenticated.${name}.json`);
      fs.mkdirSync(path.dirname(reportFile), { recursive: true });
      fs.writeFileSync(reportFile, JSON.stringify(report.list, null, 2));
      expect(report.list.map(d => `${d.kind} ${d.path} ${d.detail}`)).toEqual([]);
    });

    const sameAccountAnonymous = readFixture(path.join(authDir, 'anonymous'), name);
    if (sameAccountAnonymous) {
      it(`${name}: signing in adds to the same account's anonymous response and removes nothing`, () => {
        const signedInPaths = propertyPaths(body);
        const anonymousPaths = propertyPaths(sameAccountAnonymous);
        const removed = [...anonymousPaths].filter(p => !signedInPaths.has(p));
        const added = [...signedInPaths].filter(p => !anonymousPaths.has(p)).sort();

        const reportFile = path.join(fixturesDir, 'reports', `auth-diff.${name}.json`);
        fs.mkdirSync(path.dirname(reportFile), { recursive: true });
        fs.writeFileSync(reportFile, JSON.stringify({ addedBySigningIn: added, removedBySigningIn: removed }, null, 2));
        expect(removed).toEqual([]);
      });
    }
  });

  Object.entries(observed).forEach(([name, outcome]) => {
    const endpoint = meta[name];
    if (endpoint?.status === 'public') {
      it(`${name}: a public endpoint still succeeds when signed in`, () =>
        expect(outcome.errorStatus).toEqual('Success'));
    }
    if (endpoint?.status === 'restricted' && endpoint.scopes.length) {
      it(`${name}: needs ${endpoint.scopes.join(
        ', '
      )}, which the portal does not offer, so the live call is denied`, () => {
        expect(outcome.errorStatus).not.toEqual('Success');
      });
    }
    if (endpoint?.status === 'scoped') {
      // An application only holds the scopes ticked in the Bungie portal, so a scope it lacks is a finding recorded in
      // scope-matrix.json, not a type error. What must never happen is the access token itself being refused.
      it(`${name}: the token is accepted (needs ${endpoint.scopes.join(', ')})`, () => {
        expect(['Success', 'AccessNotPermittedByApplicationScope', 'InsufficientPrivileges']).toContain(
          outcome.errorStatus
        );
      });
    }
  });
});
