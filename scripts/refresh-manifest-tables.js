/**
 * Rewrites generator/manifest-tables.json from Bungie's live manifest. The generator reads that snapshot instead of the
 * network, so run this deliberately (a new table appearing is a change worth reviewing), then regenerate.
 */
const fs = require('fs');
const path = require('path');

(async () => {
  const res = await fetch('https://www.bungie.net/Platform/Destiny2/Manifest/', {
    headers: { 'User-Agent': 'bungie-net-core-manifest-refresh' }
  });
  const { Response: manifest } = await res.json();
  if (!manifest) throw new Error('The manifest endpoint did not return a Response');
  const content = manifest.jsonWorldComponentContentPaths;
  const snapshot = {
    manifestVersion: manifest.version,
    languages: Object.keys(content).sort(),
    tables: Object.keys(content.en)
  };
  fs.writeFileSync(
    path.join(__dirname, '..', 'generator', 'manifest-tables.json'),
    JSON.stringify(snapshot, null, 2) + '\n'
  );
  console.log(`${snapshot.tables.length} tables, manifest ${snapshot.manifestVersion}`);
})();
