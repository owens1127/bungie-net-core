import Ajv from 'ajv';
import fs from 'fs';
import path from 'path';
import { endpointMeta } from '../../src/meta';
import { Divergence } from './contract-report';
import { fixturesDir } from './fixtures';
import seeds from './payload-seeds.json';
import schemas from './schemas.generated.json';

interface Outcome {
  accepted: boolean;
  errorStatus: string | null;
}
interface Probe {
  validBody: unknown;
  valid: Outcome;
  mutations: { property: string; omit: Outcome; wrongType: Outcome }[];
}

const probeFile = path.join(fixturesDir, 'payloads.json');
const probes: Record<string, Probe> = fs.existsSync(probeFile) ? JSON.parse(fs.readFileSync(probeFile, 'utf8')) : {};
const definitions = schemas.definitions as Record<string, any>;
const requestSchema = (name: string) => (schemas.requests as any)[name];
const resolve = (schema: any) => (schema?.$ref ? definitions[schema.$ref.split('/').pop()!] : schema);

describe('payload endpoints are classified', () => {
  it('has no public POST endpoint that is not marked read-only or write in payload-seeds.json', () => {
    const classified = new Set([...seeds.readOnly, ...seeds.writes]);
    expect(schemas.publicPostEndpoints.filter(name => !classified.has(name))).toEqual([]);
  });

  it('has no classified endpoint that is no longer a public POST endpoint', () => {
    const current = new Set(schemas.publicPostEndpoints);
    expect([...seeds.readOnly, ...seeds.writes].filter(name => !current.has(name))).toEqual([]);
  });
});

describe('request payloads match what the server accepts', () => {
  const ajv = new Ajv({ allErrors: true, strict: false });

  seeds.readOnly.forEach(name => {
    if (!probes[name]) return it.todo(`${name}: not probed (run npm run payloads)`);
    const probe = probes[name];
    const schema = resolve(requestSchema(name));

    if (!probe.valid.accepted) {
      return it(`${name}: is rejected by the server, so it must be labelled disabled`, () => {
        expect(['SystemDisabled', 'ServiceRetired']).toContain(probe.valid.errorStatus);
        expect((endpointMeta as Record<string, { status: string }>)[name].status).toEqual('disabled');
      });
    }

    it(`${name}: the payload that the server accepted validates against the request schema`, () => {
      const validate = ajv.compile({ ...requestSchema(name), definitions });
      expect(validate(probe.validBody)).toBe(true);
    });

    it(`${name}: every property in the schema was probed`, () => {
      const probed = new Set(probe.mutations.map(m => m.property));
      expect(Object.keys(schema.properties ?? {}).filter(property => !probed.has(property))).toEqual([]);
    });

    it(`${name}: the types never allow omitting a property the server requires`, () => {
      const required = new Set<string>(schema.required ?? []);
      expect(probe.mutations.filter(m => !required.has(m.property) && !m.omit.accepted).map(m => m.property)).toEqual(
        []
      );
    });

    it(`${name}: the types do not require a property the server accepts omitted`, () => {
      const required = new Set<string>(schema.required ?? []);
      const component = requestSchema(name)?.$ref?.split('schemas:').pop() as string | undefined;
      const overStrict: Divergence[] = probe.mutations
        .filter(m => required.has(m.property) && m.omit.accepted)
        .map(m => ({
          path: `/${m.property}`,
          kind: 'missing',
          detail: 'accepted by the server when omitted',
          count: 1,
          example: name,
          component,
          property: m.property
        }));

      const reportFile = path.join(fixturesDir, 'reports', `payload.${name}.json`);
      fs.mkdirSync(path.dirname(reportFile), { recursive: true });
      fs.writeFileSync(reportFile, JSON.stringify(overStrict, null, 2));
      expect(overStrict.map(d => d.property)).toEqual([]);
    });
  });
});
