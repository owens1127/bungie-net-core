/**
 * Measures how much of the generated schema has actually been seen in captured data. A property no captured response
 * has ever contained cannot have had its type checked, so this is the blind spot of the drift checks. Walks every
 * fixture (endpoint captures, signed-in captures, variants, private profiles, manifest rows) against the schema it should
 * match and writes __fixtures__/reports/coverage.json.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const fixtures = path.join(root, '__fixtures__');
const schemas = JSON.parse(fs.readFileSync(path.join(root, '__test__', 'contract', 'schemas.generated.json'), 'utf8'));
const { definitions } = schemas;

const seen = new Map(); // component -> Set of property names observed
const mark = (component, property) => {
  if (!seen.has(component)) seen.set(component, new Set());
  seen.get(component).add(property);
};

const resolve = schema => (schema?.$ref ? definitions[schema.$ref.split('/').pop()] : schema);

function walk(value, schema) {
  const resolved = resolve(schema);
  if (!resolved || value === null || value === undefined) return;
  if (Array.isArray(value)) return value.forEach(item => walk(item, resolved.items));
  if (typeof value !== 'object') return;
  if (resolved.properties) {
    const component = resolved['x-component'];
    for (const [name, child] of Object.entries(value)) {
      if (component) mark(component, name);
      if (resolved.properties[name]) walk(child, resolved.properties[name]);
    }
  } else if (resolved.additionalProperties && typeof resolved.additionalProperties === 'object') {
    for (const child of Object.values(value)) walk(child, resolved.additionalProperties);
  }
}

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const jsonFiles = directory =>
  fs.existsSync(directory)
    ? fs
        .readdirSync(directory, { recursive: true })
        .filter(f => f.endsWith('.json'))
        .map(f => path.join(directory, f))
    : [];

const endpointFixtures = [];
for (const dir of ['endpoints', 'authenticated/endpoints', 'authenticated/anonymous/endpoints']) {
  for (const file of jsonFiles(path.join(fixtures, dir))) {
    endpointFixtures.push([path.basename(file, '.json'), readJson(file)]);
  }
}
for (const file of jsonFiles(path.join(fixtures, 'variants'))) {
  const name = path.relative(path.join(fixtures, 'variants'), file).split(path.sep)[0];
  endpointFixtures.push([name, readJson(file)]);
}
for (const file of jsonFiles(path.join(fixtures, 'private-profiles'))) {
  endpointFixtures.push(['Destiny2.getProfile', readJson(file)]);
}
let endpointsWithData = new Set();
for (const [name, body] of endpointFixtures) {
  if (!schemas.endpoints[name]) continue;
  endpointsWithData.add(name);
  walk(body, schemas.endpoints[name]);
}
let manifestRows = 0;
for (const table of Object.keys(schemas.manifest)) {
  const file = path.join(fixtures, 'manifest', `${table}.json`);
  if (!fs.existsSync(file)) continue;
  for (const row of Object.values(readJson(file))) {
    walk(row, schemas.manifest[table]);
    manifestRows++;
  }
}

const totals = {};
const unobserved = {};
for (const definition of Object.values(definitions)) {
  const component = definition['x-component'];
  if (!component || !definition.properties) continue;
  const observed = seen.get(component) ?? new Set();
  const all = Object.keys(definition.properties);
  const area = component.replace(/^(schemas|responses):/, '').split('.')[0];
  totals[area] ??= { properties: 0, observed: 0 };
  totals[area].properties += all.length;
  totals[area].observed += all.filter(p => observed.has(p)).length;
  const missing = all.filter(p => !observed.has(p));
  if (missing.length) unobserved[component] = missing;
}

const grand = Object.values(totals).reduce(
  (a, t) => ({ properties: a.properties + t.properties, observed: a.observed + t.observed }),
  { properties: 0, observed: 0 }
);
const allEndpoints = Object.keys(schemas.endpoints);
const reportDir = path.join(fixtures, 'reports');
fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(
  path.join(reportDir, 'coverage.json'),
  JSON.stringify(
    {
      endpointsWithData: [...endpointsWithData].sort(),
      endpointsWithoutData: allEndpoints.filter(e => !endpointsWithData.has(e)).sort(),
      totals,
      unobserved
    },
    null,
    2
  )
);
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
console.log(`endpoints with a captured response: ${endpointsWithData.size} of ${allEndpoints.length}`);
console.log(`manifest rows walked: ${manifestRows}`);
console.log(
  `properties observed at least once: ${grand.observed} of ${grand.properties} (${pct(
    grand.observed,
    grand.properties
  )}%)`
);
for (const [area, t] of Object.entries(totals)
  .sort((a, b) => b[1].properties - a[1].properties)
  .slice(0, 14)) {
  console.log(
    `  ${area.padEnd(22)} ${String(t.observed).padStart(5)} / ${String(t.properties).padEnd(5)} ${pct(
      t.observed,
      t.properties
    )}%`
  );
}
