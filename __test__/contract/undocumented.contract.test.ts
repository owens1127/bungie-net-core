import fs from 'fs';
import path from 'path';
import { createValidator } from './contract-report';
import { fixturesDir } from './fixtures';
import schemas from './schemas.generated.json';

type Shape = { 'x-model'?: string; properties?: Record<string, Shape>; items?: Shape; additionalProperties?: Shape };
type ResponseType = { model: string; array: boolean } | { schema: Shape };

const typesFile = path.join(__dirname, '..', '..', 'generator', 'overrides.undocumented-responses.json');
const types: Record<string, ResponseType> = JSON.parse(fs.readFileSync(typesFile, 'utf8'));
const fixtureDir = path.join(fixturesDir, 'undocumented');

/** Replaces model references with pointers into the generated definitions. */
const toJsonSchema = (shape: Shape): Record<string, unknown> => {
  if (shape['x-model']) return { $ref: `#/definitions/schemas:${shape['x-model']}` };
  const { properties, items, additionalProperties, ...rest } = shape;
  return {
    ...rest,
    ...(properties && {
      properties: Object.fromEntries(Object.entries(properties).map(([k, v]) => [k, toJsonSchema(v)]))
    }),
    ...(items && { items: toJsonSchema(items) }),
    ...(additionalProperties && { additionalProperties: toJsonSchema(additionalProperties) })
  };
};

describe('undocumented route responses match their generated types', () => {
  const ajv = createValidator();
  if (!fs.existsSync(fixtureDir)) it.todo('no responses captured; run npm run capture:undocumented');

  Object.entries(types).forEach(([operation, type]) => {
    const fixture = path.join(fixtureDir, `${operation}.json`);
    if (!fs.existsSync(fixture)) return;

    it(operation, () => {
      const response = JSON.parse(fs.readFileSync(fixture, 'utf8')).Response;
      const schema = 'model' in type ? { $ref: `#/definitions/schemas:${type.model}` } : toJsonSchema(type.schema);
      const validate = ajv.compile({
        ...(('model' in type && type.array ? { type: 'array', items: schema } : schema) as object),
        definitions: schemas.definitions
      });
      expect(validate(response) ? [] : validate.errors?.slice(0, 5).map(e => `${e.instancePath} ${e.message}`)).toEqual(
        []
      );
    });
  });
});
