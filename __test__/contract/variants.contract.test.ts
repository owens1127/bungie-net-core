import fs from 'fs';
import path from 'path';
import { endpointMeta } from '../../src/meta';
import { ContractReport, createValidator } from './contract-report';
import { fixturesDir } from './fixtures';
import schemas from './schemas.generated.json';

interface Outcome {
  name: string;
  label: string;
  errorCode: number | null;
  errorStatus: string | null;
}

const variantsDir = path.join(fixturesDir, 'variants');
const observedFile = path.join(variantsDir, 'observed.json');
const outcomes: Outcome[] = fs.existsSync(observedFile) ? JSON.parse(fs.readFileSync(observedFile, 'utf8')) : [];
const AUTH_ERRORS = ['WebAuthRequired', 'ApiKeyMissingFromRequest', 'AuthorizationRecordRevoked'];
const ENTITY_ENDPOINT = 'Destiny2.getDestinyEntityDefinition';

const endpointNames = fs.existsSync(variantsDir)
  ? fs.readdirSync(variantsDir).filter(entry => fs.statSync(path.join(variantsDir, entry)).isDirectory())
  : [];

describe('every captured variant matches the generated types', () => {
  const ajv = createValidator();
  if (!endpointNames.length) it.todo('no variants captured; run npm run capture:variants');

  endpointNames.forEach(name => {
    it(name, () => {
      const dir = path.join(variantsDir, name);
      const report = new ContractReport(name);
      const files = fs.readdirSync(dir).filter(file => file.endsWith('.json'));

      files.forEach(file => {
        const label = file.replace(/\.json$/, '');
        const table = name === ENTITY_ENDPOINT ? label.replace(/-\d+$/, '') : undefined;
        const schema = table ? (schemas.manifest as any)[table] : (schemas.endpoints as any)[name];
        if (!schema) return;
        const body = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
        const validate = ajv.compile({ ...schema, definitions: schemas.definitions });
        if (!validate(table ? body.Response : body)) report.record(validate.errors, `${name}/${label}`);
      });

      const reportFile = path.join(fixturesDir, 'reports', `endpoint.${name}.variants.json`);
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

describe('public endpoints never demand authentication', () => {
  if (!outcomes.length) it.todo('no variants captured; run npm run capture:variants');
  const byEndpoint = new Map<string, Outcome[]>();
  outcomes.forEach(outcome => byEndpoint.set(outcome.name, [...(byEndpoint.get(outcome.name) ?? []), outcome]));

  byEndpoint.forEach((calls, name) => {
    const meta = (endpointMeta as Record<string, { status: string }>)[name];
    if (meta?.status !== 'public') return;

    it(name, () => {
      const demanded = calls.filter(call => call.errorStatus && AUTH_ERRORS.includes(call.errorStatus));
      expect(demanded.map(call => `${call.label}: ${call.errorStatus}`)).toEqual([]);
    });
  });
});
