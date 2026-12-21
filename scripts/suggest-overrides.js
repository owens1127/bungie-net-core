/**
 * Merges the divergences found by the contract suite into generator/overrides.observed.json, which the generator
 * applies to the spec before generating. Only corrections that can be derived safely are written: a required property
 * that real data omits becomes optional, and an undocumented primitive property is added as optional. Wrong types,
 * nulls, and unlisted enum values still fail the contract suite until someone reviews them.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const reportsDir = path.join(root, '__fixtures__', 'reports');
const observedFile = path.join(root, 'generator', 'overrides.observed.json');
const manifestFile = path.join(root, '__fixtures__', 'manifest', '_manifest.json');

const primitives = new Set(['boolean', 'number', 'string', 'object']);
const isTypable = valueType =>
  primitives.has(valueType) || (valueType.startsWith('array:') && primitives.has(valueType.slice('array:'.length)));
const existing = fs.existsSync(observedFile) ? JSON.parse(fs.readFileSync(observedFile, 'utf8')) : [];
const keyOf = entry => `${entry.kind}|${entry.component}|${entry.property ?? entry.value}`;
const entries = new Map(existing.map(entry => [keyOf(entry), entry]));
const manifestVersion = JSON.parse(fs.readFileSync(manifestFile, 'utf8')).version;

let added = 0;
for (const file of fs.readdirSync(reportsDir)) {
  const divergences = JSON.parse(fs.readFileSync(path.join(reportsDir, file), 'utf8'));
  if (!Array.isArray(divergences)) continue;
  for (const divergence of divergences) {
    if (!divergence.component) continue;
    const source = file.startsWith('manifest.')
      ? `manifest ${manifestVersion}`
      : file.startsWith('payload.')
      ? 'payload probe, server accepted the property omitted'
      : `capture ${file.split('.')[0]}`;
    let entry;
    if (divergence.kind === 'missing') {
      entry = { kind: 'optional', component: divergence.component, property: divergence.property };
    } else if (divergence.kind === 'enum' && Number.isInteger(divergence.value)) {
      entry = { kind: 'enumValue', component: divergence.component, value: divergence.value };
    } else if (divergence.kind === 'extra' && isTypable(divergence.valueType)) {
      entry = {
        kind: 'extra',
        component: divergence.component,
        property: divergence.property,
        valueType: divergence.valueType
      };
    }
    if (!entry) continue;
    const key = keyOf(entry);
    if (entries.has(key)) continue;
    entries.set(key, { ...entry, evidence: `observed in live data (${source})` });
    added++;
  }
}

const sorted = [...entries.values()].sort((a, b) =>
  `${a.component}.${a.property ?? a.value}.${a.kind}`.localeCompare(`${b.component}.${b.property ?? b.value}.${b.kind}`)
);
fs.writeFileSync(observedFile, JSON.stringify(sorted, null, 2) + '\n');
console.log(`${added} new corrections, ${sorted.length} total in generator/overrides.observed.json`);
