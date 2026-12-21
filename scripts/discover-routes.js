/**
 * Finds the API routes the bungie.net web app itself calls by reading its published JavaScript, and writes them to
 * __fixtures__/site/routes.json for the routes contract test to diff against the spec. The site's client services have
 * the shape doGetRequest(path, queryParams, body, "Service", "Operation", ...), and the operation names match the
 * spec's own `Service.Operation` summaries.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const outDir = path.join(root, '__fixtures__', 'site');
const jsDir = path.join(outDir, 'js');
const origin = 'https://www.bungie.net';
const headers = { 'User-Agent': 'bungie-net-core-route-discovery' };

const fetchText = async url => {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.text();
};

async function downloadBundles() {
  const html = await fetchText(`${origin}/7/en/Destiny`);
  const scripts = [...html.matchAll(/src="(\/7\/static\/js\/[^"?]+\.js)/g)].map(match => match[1]);
  const runtimeSource = await fetchText(origin + scripts.find(script => script.includes('runtime-main')));
  const chunkMap = runtimeSource.match(/static\/js\/"\+\((\{.*?\})\[e\]\|\|e\)\+"\."\+(\{.*?\})\[e\]\+"\.chunk\.js"/s);
  const chunks = [];
  if (chunkMap) {
    const names = Object.fromEntries([...chunkMap[1].matchAll(/(\d+):"([^"]+)"/g)].map(m => [m[1], m[2]]));
    for (const [, id, hash] of chunkMap[2].matchAll(/(\d+):"([0-9a-f]+)"/g)) {
      chunks.push(`/7/static/js/${names[id] ?? id}.${hash}.chunk.js`);
    }
  }
  fs.mkdirSync(jsDir, { recursive: true });
  const files = [];
  for (const urlPath of [...scripts, ...chunks]) {
    const file = path.join(jsDir, path.basename(urlPath));
    if (!fs.existsSync(file)) fs.writeFileSync(file, await fetchText(origin + urlPath));
    files.push(file);
  }
  return files;
}

/** Splits call arguments at top-level commas, ignoring commas inside strings, parentheses, brackets, and braces. */
function splitArguments(source, start) {
  const args = [];
  let depth = 0;
  let quote = null;
  let current = '';
  for (let i = start; i < source.length; i++) {
    const char = source[i];
    if (quote) {
      current += char;
      if (char === '\\') current += source[++i];
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    if ('([{'.includes(char)) depth++;
    if (')]}'.includes(char)) {
      if (depth === 0) {
        args.push(current);
        return args;
      }
      depth--;
    }
    if (char === ',' && depth === 0) {
      args.push(current);
      current = '';
      continue;
    }
    current += char;
    if (args.length > 6) return args;
  }
  return args;
}

/** Turns `"/A/".concat(l(e),"/B/")` into `/A/{}/B/`. */
const toRoute = expression =>
  [...expression.matchAll(/"((?:[^"\\]|\\.)*)"|[A-Za-z_$][\w$]*\([\w$.]+\)/g)]
    .map(token => (token[1] !== undefined ? token[1] : '{}'))
    .join('');

function extractRoutes(source, file) {
  const routes = [];
  for (const call of source.matchAll(/do(Get|Post|Put|Delete)Request\(/g)) {
    const args = splitArguments(source, call.index + call[0].length);
    const service = args[3]?.match(/^"(\w+)"$/)?.[1];
    const operation = args[4]?.match(/^"(\w+)"$/)?.[1];
    if (!service || !operation || !args[0]?.trim().startsWith('"/')) continue;
    routes.push({
      service,
      operation,
      method: call[1].toUpperCase(),
      path: toRoute(args[0]),
      queryParams: [...(args[1] ?? '').matchAll(/\["(\w+)"/g)].map(match => match[1]),
      file: path.basename(file)
    });
  }
  return routes;
}

(async () => {
  const files = await downloadBundles();
  const byKey = new Map();
  for (const file of files) {
    for (const route of extractRoutes(fs.readFileSync(file, 'utf8'), file)) {
      byKey.set(`${route.service}.${route.operation}|${route.method}|${route.path}`, route);
    }
  }
  const routes = [...byKey.values()].sort((a, b) =>
    `${a.service}.${a.operation}`.localeCompare(`${b.service}.${b.operation}`)
  );
  fs.writeFileSync(path.join(outDir, 'routes.json'), JSON.stringify(routes, null, 1) + '\n');
  console.log(`${files.length} bundles, ${routes.length} routes called by bungie.net`);
})();
