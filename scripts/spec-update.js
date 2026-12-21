/**
 * Moves the api-src submodule to Bungie's latest spec and prints what changed, so a spec bump arrives with a summary
 * instead of a surprise diff. Afterwards run `npm run generate`, `npm run verify:refresh`, and `npm run suggest`.
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const git = (...args) =>
  execFileSync('git', ['-C', path.join(root, 'api-src'), ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });

const operations = spec =>
  new Set(
    Object.entries(spec.paths).flatMap(([route, item]) =>
      ['get', 'post'].filter(m => item[m]).map(m => `${m.toUpperCase()} ${route}`)
    )
  );
const diff = (before, after) => [[...after].filter(x => !before.has(x)), [...before].filter(x => !after.has(x))];

git('fetch', 'origin');
const current = JSON.parse(fs.readFileSync(path.join(root, 'api-src', 'openapi.json'), 'utf8'));
const latest = JSON.parse(git('show', 'origin/master:openapi.json'));

const [addedOps, removedOps] = diff(operations(current), operations(latest));
const [addedSchemas, removedSchemas] = diff(
  new Set(Object.keys(current.components.schemas)),
  new Set(Object.keys(latest.components.schemas))
);

console.log(`spec ${current.info.version} -> ${latest.info.version}`);
console.log(`operations: +${addedOps.length} -${removedOps.length}`);
addedOps.forEach(op => console.log(`  + ${op}`));
removedOps.forEach(op => console.log(`  - ${op}`));
console.log(`schemas: +${addedSchemas.length} -${removedSchemas.length}`);
addedSchemas.slice(0, 40).forEach(name => console.log(`  + ${name}`));
removedSchemas.slice(0, 40).forEach(name => console.log(`  - ${name}`));

git('checkout', 'origin/master');
const packageFile = path.join(root, 'package.json');
fs.writeFileSync(
  packageFile,
  fs.readFileSync(packageFile, 'utf8').replace(/"openapi": "[^"]+"/, `"openapi": "${latest.info.version}"`)
);
console.log('api-src moved to origin/master and package.json "openapi" updated');
