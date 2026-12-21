import fs from 'fs';
import path from 'path';
import { endpointMeta } from '../../src/meta';
import { ContractReport, createValidator } from './contract-report';
import { fixturesDir, ObservedEndpoints } from './fixtures';
import schemas from './schemas.generated.json';

const observedFile = path.join(fixturesDir, 'observed.json');
const observed: ObservedEndpoints = fs.existsSync(observedFile)
  ? JSON.parse(fs.readFileSync(observedFile, 'utf8'))
  : {};
/** Responses generic over the manifest table are validated against the table the capture requested. */
const entityDefinitionTables: Record<string, string> = {
  'Destiny2.getDestinyEntityDefinition': 'DestinyInventoryItemDefinition'
};
const WEB_AUTH_REQUIRED = 99;
const SUCCESS = 1;

describe('responses match the generated types', () => {
  const ajv = createValidator();

  Object.keys(observed).forEach(name => {
    const fixture = path.join(fixturesDir, 'endpoints', `${name}.json`);
    if (!fs.existsSync(fixture)) return it.todo(`${name}: no successful response captured`);

    it(name, () => {
      const body = JSON.parse(fs.readFileSync(fixture, 'utf8'));
      const table = entityDefinitionTables[name];
      const schema = table ? (schemas.manifest as any)[table] : (schemas.endpoints as any)[name];
      const validate = ajv.compile({ ...schema, definitions: schemas.definitions });
      const report = new ContractReport(name);
      if (!validate(table ? body.Response : body)) report.record(validate.errors, name);

      const reportFile = path.join(fixturesDir, 'reports', `endpoint.${name}.json`);
      fs.mkdirSync(path.dirname(reportFile), { recursive: true });
      fs.writeFileSync(reportFile, JSON.stringify(report.list, null, 2));

      const summary = report.list
        .slice(0, 15)
        .map(d => `${d.count}x ${d.kind} ${d.path}: ${d.detail}`)
        .join('\n');
      expect({ name, divergences: report.list.length, summary }).toEqual({ name, divergences: 0, summary: '' });
    });
  });
});

describe('endpoint labels match observed behaviour', () => {
  Object.entries(observed).forEach(([name, outcome]) => {
    const meta = (endpointMeta as Record<string, { status: string }>)[name];

    it(`${name} is labelled ${meta?.status}`, () => {
      expect(meta).toBeDefined();
      if (meta.status === 'public') expect(outcome.errorCode).toEqual(SUCCESS);
      if (meta.status === 'scoped') expect([SUCCESS, WEB_AUTH_REQUIRED]).toContain(outcome.errorCode);
    });
  });
});
