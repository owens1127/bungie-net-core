import Ajv from 'ajv';
import fs from 'fs';
import path from 'path';
import { endpointMeta } from '../../src/meta';
import { ContractReport } from './contract-report';
import { fixturesDir, ObservedEndpoints } from './fixtures';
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
      const validate = ajv.compile({ ...(schemas.endpoints as any)[name], definitions: schemas.definitions });
      const report = new ContractReport(name);
      if (!validate(body)) report.record(validate.errors, name);

      const reportFile = path.join(fixturesDir, 'reports', `authenticated.${name}.json`);
      fs.mkdirSync(path.dirname(reportFile), { recursive: true });
      fs.writeFileSync(reportFile, JSON.stringify(report.list, null, 2));
      expect(report.list.map(d => `${d.kind} ${d.path} ${d.detail}`)).toEqual([]);
    });

    it(`${name}: signing in does not remove anything the anonymous response had`, () => {
      const anonymous = readFixture(fixturesDir, name);
      if (!anonymous) return;
      const authenticatedPaths = propertyPaths(body);
      const lost = [...propertyPaths(anonymous)].filter(p => !authenticatedPaths.has(p));
      expect(lost).toEqual([]);
    });
  });

  Object.entries(observed).forEach(([name, outcome]) => {
    const endpoint = meta[name];
    if (endpoint?.status === 'public') {
      it(`${name}: a public endpoint still succeeds when signed in`, () =>
        expect(outcome.errorStatus).toEqual('Success'));
    }
    if (endpoint?.status === 'scoped') {
      it(`${name}: the signed-in call is accepted (needs ${endpoint.scopes.join(', ')})`, () => {
        expect({ errorStatus: outcome.errorStatus }).toEqual({ errorStatus: 'Success' });
      });
    }
  });
});
