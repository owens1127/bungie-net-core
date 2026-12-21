/**
 * Reports the actual shape of every manifest table that has no schema in the spec, from the captured rows: for each
 * property, the JSON types seen and how many rows have it. A table whose properties all appear in every row is safe to
 * type; one with many partial properties needs a decision. Writes __fixtures__/reports/untyped-tables.json.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const manifestDir = path.join(root, '__fixtures__', 'manifest');
const schemas = JSON.parse(fs.readFileSync(path.join(root, '__test__', 'contract', 'schemas.generated.json'), 'utf8'));

const typeOf = value => (value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value);

const report = {};
for (const file of fs.readdirSync(manifestDir)) {
  const table = file.replace(/\.json$/, '');
  if (table === '_manifest' || schemas.manifest[table]) continue;

  const rows = Object.values(JSON.parse(fs.readFileSync(path.join(manifestDir, file), 'utf8')));
  const properties = {};
  for (const row of rows) {
    for (const [name, value] of Object.entries(row)) {
      const property = (properties[name] ??= { types: new Set(), rows: 0 });
      property.types.add(typeOf(value));
      property.rows++;
    }
  }
  report[table] = {
    rows: rows.length,
    properties: Object.fromEntries(
      Object.entries(properties).map(([name, p]) => [name, { types: [...p.types].sort(), rows: p.rows }])
    )
  };
}

const outDir = path.join(root, '__fixtures__', 'reports');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'untyped-tables.json'), JSON.stringify(report, null, 2));

for (const [table, { rows, properties }] of Object.entries(report)) {
  const entries = Object.entries(properties);
  const partial = entries.filter(([, p]) => p.rows < rows).length;
  const mixed = entries.filter(([, p]) => p.types.length > 1).length;
  console.log(
    `${table.padEnd(54)} ${String(rows).padStart(6)} rows, ${String(entries.length).padStart(
      3
    )} properties, ${partial} partial, ${mixed} mixed-type`
  );
}
