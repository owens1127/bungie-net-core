import * as dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { BungieApiError, BungieHttpClient } from '../../src/http';
import { fixturesDir } from './fixtures';
import seeds from './payload-seeds.json';
import schemas from './schemas.generated.json';

/**
 * Not a test: `npm run payloads` sends a valid payload, then payloads with one property omitted or given the wrong
 * type, to every endpoint listed under readOnly in payload-seeds.json, and records only what the server did. The
 * payloads and mutations come from the request schemas, so a spec revision changes them with no code to maintain.
 * Whether the types agree is judged offline, against the current schema, by payloads.contract.test.ts.
 */
dotenv.config();

const definitions = schemas.definitions as Record<string, any>;
const resolve = (schema: any): any => (schema?.$ref ? definitions[schema.$ref.split('/').pop()!] : schema);

/** The smallest value the schema allows, used where no seed gives a realistic one. */
const synthesize = (schema: any): unknown => {
  const resolved = resolve(schema);
  if (resolved.enum) return resolved.enum[0];
  switch (resolved.type) {
    case 'object':
      return Object.fromEntries(
        (resolved.required ?? []).map((name: string) => [name, synthesize(resolved.properties[name])])
      );
    case 'array':
      return [];
    case 'string':
      return '';
    case 'boolean':
      return false;
    default:
      return 0;
  }
};

const wrongValueFor = (schema: any) => {
  const resolved = resolve(schema);
  return resolved?.enum || resolved?.type === 'integer' || resolved?.type === 'number' ? 'not-a-number' : 12345;
};

export interface Outcome {
  accepted: boolean;
  errorStatus: string | null;
}

it('probes payload handling', async () => {
  const client = new BungieHttpClient({
    apiKey: process.env.BUNGIE_API_KEY!,
    userAgent: 'bungie-net-core-payload-probe'
  });

  const results: Record<string, unknown> = {};
  for (const name of seeds.readOnly) {
    const [service, functionName] = name.split('.');
    const endpoint = (await import(`../../src/endpoints/${service}`))[functionName];
    const seed = (seeds.seeds as Record<string, { params?: object; body?: unknown }>)[name] ?? {};
    const schema = resolve((schemas.requests as any)[name]);
    const validBody = seed.body ?? synthesize(schema);

    const attempt = async (body: unknown): Promise<Outcome> => {
      try {
        await (endpoint.length === 3 ? endpoint(client.http, seed.params, body) : endpoint(client.http, body));
        return { accepted: true, errorStatus: null };
      } catch (e) {
        if (e instanceof BungieApiError) return { accepted: false, errorStatus: e.ErrorStatus };
        throw e;
      }
    };

    const valid = await attempt(validBody);
    const mutations = [];
    if (schema?.type === 'object' && valid.accepted) {
      for (const [property, propertySchema] of Object.entries<any>(schema.properties ?? {})) {
        const body = validBody as Record<string, unknown>;
        const { [property]: _removed, ...omitted } = body;
        mutations.push({
          property,
          omit: await attempt(omitted),
          wrongType: await attempt({ ...body, [property]: wrongValueFor(propertySchema) })
        });
      }
    }
    results[name] = { validBody, valid, mutations };
  }
  fs.mkdirSync(fixturesDir, { recursive: true });
  fs.writeFileSync(path.join(fixturesDir, 'payloads.json'), JSON.stringify(results, null, 2));
}, 180_000);
