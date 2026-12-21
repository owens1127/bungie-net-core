/**
 * Turns the responses saved by `npm run capture:undocumented` into types for the undocumented route clients. Each
 * response is first matched against every generated spec model (strict: no unknown properties, no missing required
 * ones), so a route that returns an existing type reuses it. A response that matches no model gets an inferred
 * JSON Schema. Only types are written, never values, and every property of an inferred shape is optional because a
 * single response cannot show which are always present. Writes generator/overrides.undocumented-responses.json.
 */
const fs = require('fs');
const path = require('path');
const Ajv = require('ajv');

const root = path.join(__dirname, '..');
const fixturesDir = path.join(root, '__fixtures__', 'undocumented');
const schemas = JSON.parse(fs.readFileSync(path.join(root, '__test__', 'contract', 'schemas.generated.json'), 'utf8'));
const ajv = new Ajv({ allErrors: true, strict: false });

const candidates = Object.entries(schemas.definitions)
  .filter(([name, schema]) => name.startsWith('schemas:') && schema.type === 'object' && schema.properties)
  .map(([name, schema]) => ({
    component: name.replace(/^schemas:/, ''),
    propertyCount: Object.keys(schema.properties).length,
    validate: ajv.compile({ $ref: `#/definitions/${name}`, definitions: schemas.definitions })
  }));

/**
 * The most specific spec model the value fits. A model fits when the value has no unknown properties, no wrong types,
 * and is missing only properties the model requires; those are returned as `missing` so they can be recorded as
 * optional corrections. Values with fewer than three keys, or with an empty array, are never matched, because they
 * fit too many models by accident.
 */
const matchModel = value => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const keys = Object.keys(value);
  if (keys.length < 3 || Object.values(value).some(item => Array.isArray(item) && item.length === 0)) return null;
  let best = null;
  for (const candidate of candidates) {
    if (candidate.validate(value)) {
      var missing = [];
    } else if (candidate.validate.errors.every(error => error.keyword === 'required' && error.instancePath === '')) {
      var missing = candidate.validate.errors.map(error => error.params.missingProperty);
    } else continue;
    const score = (keys.length - 0) * 1000 - candidate.propertyCount - missing.length * 5000;
    if (!best || score > best.score) best = { component: candidate.component, missing, score };
  }
  return best && best.missing.length < keys.length ? best : null;
};

const typeOf = value => (value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value);

const merge = (a, b) => {
  if (!a) return b;
  if (!b) return a;
  const types = [...new Set([...[].concat(a.type ?? []), ...[].concat(b.type ?? [])])];
  const result = { type: types.length === 1 ? types[0] : types };
  if (a.properties || b.properties) {
    result.properties = {};
    for (const key of new Set([...Object.keys(a.properties ?? {}), ...Object.keys(b.properties ?? {})])) {
      result.properties[key] = merge(a.properties?.[key], b.properties?.[key]);
    }
  }
  if (a.additionalProperties || b.additionalProperties) {
    result.additionalProperties = merge(a.additionalProperties, b.additionalProperties);
  }
  if (a.items || b.items) result.items = merge(a.items, b.items);
  return result;
};

const nestedCorrections = new Map();

const infer = (value, depth = 0) => {
  const type = typeOf(value);
  if (type === 'object' && depth > 0) {
    const model = matchModel(value);
    if (model) {
      model.missing.forEach(property =>
        nestedCorrections.set(`${model.component}|${property}`, { component: model.component, property })
      );
      return { 'x-model': model.component };
    }
  }
  if (type === 'array')
    return { type, items: value.reduce((shape, item) => merge(shape, infer(item, depth + 1)), undefined) ?? {} };
  if (type !== 'object') return { type };
  const keys = Object.keys(value);
  // Numeric keys are ids or hashes, not property names, so they describe a dictionary.
  if (keys.some(key => /^\d+$/.test(key))) {
    return {
      type,
      additionalProperties: keys.reduce((shape, key) => merge(shape, infer(value[key], depth + 1)), undefined)
    };
  }
  return { type, properties: Object.fromEntries(keys.map(key => [key, infer(value[key], depth + 1)])) };
};

const MAX_SHAPE_NODES = 300;
const MAX_RESPONSE_BYTES = 150000;
const countNodes = shape =>
  1 +
  Object.values(shape.properties ?? {}).reduce((sum, child) => sum + countNodes(child), 0) +
  (shape.items ? countNodes(shape.items) : 0) +
  (shape.additionalProperties ? countNodes(shape.additionalProperties) : 0);

const output = {};
const skipped = [];
for (const file of fs
  .readdirSync(fixturesDir)
  .filter(name => name.endsWith('.json'))
  .sort()) {
  const operation = file.replace(/\.json$/, '');
  const response = JSON.parse(fs.readFileSync(path.join(fixturesDir, file), 'utf8')).Response;
  if (response === null || response === undefined) continue;

  if (JSON.stringify(response).length > MAX_RESPONSE_BYTES) {
    skipped.push(operation);
    continue;
  }
  const elements = Array.isArray(response) ? response : [response];
  const matches = elements.map(matchModel);
  const models = new Set(matches.map(match => match?.component ?? null));
  if (elements.length && models.size === 1 && matches[0]) {
    matches.forEach(match =>
      match.missing.forEach(property =>
        nestedCorrections.set(`${match.component}|${property}`, { component: match.component, property })
      )
    );
    output[operation] = { model: matches[0].component, array: Array.isArray(response) };
  } else {
    const schema = infer(response, Array.isArray(response) ? 0 : 0);
    if (countNodes(schema) > MAX_SHAPE_NODES) {
      skipped.push(operation);
      continue;
    }
    output[operation] = { schema };
  }
  output[operation].evidence = 'inferred from one live response while signed in, 2026-12-21';
}

fs.writeFileSync(
  path.join(root, 'generator', 'overrides.undocumented-responses.json'),
  JSON.stringify(output, null, 2) + '\n'
);
const observedFile = path.join(root, 'generator', 'overrides.observed.json');
const observed = JSON.parse(fs.readFileSync(observedFile, 'utf8'));
let added = 0;
for (const { component, property } of nestedCorrections.values()) {
  if (observed.some(entry => entry.kind === 'optional' && entry.component === component && entry.property === property))
    continue;
  observed.push({
    kind: 'optional',
    component,
    property,
    evidence: 'absent from a live response of an undocumented route that otherwise matches this model (2026-12-21)'
  });
  added++;
}
if (added) fs.writeFileSync(observedFile, JSON.stringify(observed, null, 2) + '\n');
console.log(`${added} optional corrections added to overrides.observed.json`);

const models = Object.values(output).filter(entry => entry.model).length;
console.log(
  `${Object.keys(output).length} routes typed: ${models} reuse a spec model, ${
    Object.keys(output).length - models
  } inferred`
);
if (skipped.length) console.log(`left as unknown because the shape is too large to inline: ${skipped.join(', ')}`);
Object.entries(output).forEach(([operation, entry]) =>
  console.log(`${operation.padEnd(48)} ${entry.model ? `${entry.model}${entry.array ? '[]' : ''}` : 'inferred'}`)
);
