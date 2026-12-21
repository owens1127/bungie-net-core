/**
 * Probes every route the bungie.net web app calls, plus the spec's own routes, with only an API key and placeholder
 * ids, to classify what a third-party application can reach. Requests carry no user authentication, so protected routes
 * answer with an auth error and nothing is changed. Writes generator/overrides.hidden-routes.json (routes the spec does
 * not document) and __fixtures__/site/probes.json (every probe). Only GET routes are probed; a POST can write, so POST
 * routes are probed only with PROBE_POST=1 and otherwise keep the classification already in the inventory.
 */
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const root = path.join(__dirname, '..');
const routes = JSON.parse(fs.readFileSync(path.join(root, '__fixtures__', 'site', 'routes.json'), 'utf8'));
const spec = JSON.parse(fs.readFileSync(path.join(root, 'api-src', 'openapi.json'), 'utf8'));
const apiKey = process.env.BUNGIE_API_KEY;
if (!apiKey) throw new Error('BUNGIE_API_KEY is required');

const probePost = process.env.PROBE_POST === '1';
const inventoryFile = path.join(root, 'generator', 'overrides.hidden-routes.json');
const previous = fs.existsSync(inventoryFile) ? JSON.parse(fs.readFileSync(inventoryFile, 'utf8')) : [];
const previousAccess = new Map(previous.map(route => [`${route.method} ${route.path}`, route]));

const normalize = route => route.replace(/\{[^}]*\}/g, '{}');
const specRoutes = new Set();
for (const [route, item] of Object.entries(spec.paths)) {
  for (const method of ['get', 'post']) if (item[method]) specRoutes.add(`${method.toUpperCase()} ${normalize(route)}`);
}

const classify = probe => {
  if (!probe.json) return probe.httpStatus === 404 ? 'dead' : 'unknown';
  switch (probe.errorStatus) {
    case 'WebAuthRequired':
    case 'AuthenticationInvalid':
    case 'AuthorizationRecordInvalid':
    case 'UserNotLoggedIn':
      return 'user-auth';
    case 'AccessNotPermittedByApplicationScope':
    case 'ApiNotAvailable':
    case 'PrivilegedScope':
    case 'InsufficientPrivileges':
    case 'AccessDenied':
      return 'restricted';
    case 'SystemDisabled':
    case 'ServiceRetired':
      return 'retired';
    case 'UnhandledException':
      return 'broken';
    case 'ApiInvalidOrExpiredKey':
    case 'ApiKeyMissingFromRequest':
      return 'unknown';
    default:
      return 'key-only';
  }
};

async function probe(route) {
  const url = `https://www.bungie.net/Platform${route.path.replace(/\{\}/g, '1')}`;
  const headers = { 'User-Agent': 'bungie-net-core-route-probe', 'X-API-KEY': apiKey };
  if (route.method === 'POST') headers['Content-Type'] = 'application/json';
  try {
    const res = await fetch(url, { method: route.method, headers, body: route.method === 'POST' ? '{}' : undefined });
    const text = await res.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch (e) {
      // not JSON
    }
    return {
      httpStatus: res.status,
      json: body !== null,
      errorCode: body?.ErrorCode ?? null,
      errorStatus: body?.ErrorStatus ?? null
    };
  } catch (e) {
    return { httpStatus: 0, json: false, errorCode: null, errorStatus: String(e.message) };
  }
}

(async () => {
  const queue = routes.filter(route => route.method === 'GET' || probePost);
  const probes = {};
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      probes[`${next.method} ${next.path}`] = await probe(next);
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));

  const hidden = routes
    .filter(route => !specRoutes.has(`${route.method} ${route.path}`))
    .map(route => {
      const result = probes[`${route.method} ${route.path}`];
      if (!result) {
        const known = previousAccess.get(`${route.method} ${route.path}`);
        return {
          operation: `${route.service}.${route.operation}`,
          method: route.method,
          path: route.path,
          queryParams: route.queryParams,
          access: known?.access ?? 'unprobed',
          errorStatus: known?.errorStatus ?? null,
          evidence: known?.evidence ?? 'called by the bungie.net web app; not probed because it is a POST',
          ...(known?.signedIn && { signedIn: known.signedIn }),
          ...(known?.webSession && { webSession: known.webSession })
        };
      }
      const known = previousAccess.get(`${route.method} ${route.path}`);
      return {
        operation: `${route.service}.${route.operation}`,
        method: route.method,
        path: route.path,
        queryParams: route.queryParams,
        access: classify(result),
        errorStatus: result.errorStatus,
        evidence: 'called by the bungie.net web app; probed with an API key and no user authentication',
        // Answers from the signed-in and session-cookie probes cannot be reproduced without those credentials.
        ...(known?.signedIn && { signedIn: known.signedIn }),
        ...(known?.webSession && { webSession: known.webSession })
      };
    });
  fs.mkdirSync(path.join(root, '__fixtures__', 'site'), { recursive: true });
  fs.writeFileSync(path.join(root, '__fixtures__', 'site', 'probes.json'), JSON.stringify(probes, null, 1));
  fs.writeFileSync(
    path.join(root, 'generator', 'overrides.hidden-routes.json'),
    JSON.stringify(hidden, null, 2) + '\n'
  );
  const counts = {};
  for (const route of hidden) counts[route.access] = (counts[route.access] ?? 0) + 1;
  console.log(`${hidden.length} hidden routes`, counts);

  const specProbes = routes.filter(route => specRoutes.has(`${route.method} ${route.path}`));
  const specCounts = {};
  for (const route of specProbes) {
    const result = probes[`${route.method} ${route.path}`];
    if (!result) continue;
    const access = classify(result);
    specCounts[access] = (specCounts[access] ?? 0) + 1;
  }
  console.log(`${specProbes.length} spec routes also called by the site`, specCounts);
})();
