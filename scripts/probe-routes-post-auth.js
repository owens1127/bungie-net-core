/**
 * Finds which login the hidden POST routes need without running them. Bungie checks the login before it reads the
 * request, so each route is called with `x` in every path id slot and a body that is not valid JSON. A route that
 * accepted the login answers with a request error, never Success, and an id of `x` cannot match anything real. Routes
 * with no path id (the target would be in the body, which a route may ignore) are never called unless they only read, and Admin routes are never called. Each
 * route is called once with the OAuth access token and once with the session cookie, and the answers are stored as
 * `signedIn` and `webSession` in generator/overrides.hidden-routes.json. A Success answer means the broken request
 * did run something, and is printed so it can be reviewed.
 */
const fs = require('fs');
const path = require('path');
const { AUTH_ERRORS, refreshAccessToken } = require('./bungie-session');

const root = path.join(__dirname, '..');
const envFile = path.join(root, '.env');
require('dotenv').config({ path: envFile });
const { BUNGIE_API_KEY, BUNGIE_WEB_COOKIE } = process.env;
if (!BUNGIE_API_KEY || !BUNGIE_WEB_COOKIE || !process.env.BUNGIE_REFRESH_TOKEN) {
  throw new Error('BUNGIE_API_KEY, BUNGIE_REFRESH_TOKEN and BUNGIE_WEB_COOKIE are required');
}
const csrf = /(?:^|;\s*)bungled=([^;]+)/.exec(BUNGIE_WEB_COOKIE)?.[1];
/** Routes with no path id that only read, search, or validate, so running one with a broken body changes nothing. */
const READ_ONLY_WITHOUT_PATH_ID = new Set([
  'App.PrivateApplicationSearch',
  'Forum.VerifyCreatePostAvailability',
  'Ignore.GetIgnoresForUser',
  'User.DecodeInviteToken',
  'User.ValidateBungieName'
]);

const inventoryFile = path.join(root, 'generator', 'overrides.hidden-routes.json');

const call = async (route, credentials) => {
  const res = await fetch(`https://www.bungie.net/Platform${route.path.replace(/\{\}/g, 'x')}`, {
    method: 'POST',
    headers: { 'X-API-KEY': BUNGIE_API_KEY, 'Content-Type': 'application/json', ...credentials },
    body: '{'
  });
  const body = await res.json().catch(() => null);
  return body?.ErrorStatus ?? null;
};

(async () => {
  const accessToken = await refreshAccessToken(process.env, envFile);
  const inventory = JSON.parse(fs.readFileSync(inventoryFile, 'utf8'));
  const queue = inventory.filter(
    route =>
      route.method === 'POST' &&
      route.access === 'user-auth' &&
      !route.webSession &&
      (route.path.includes('{}') || READ_ONLY_WITHOUT_PATH_ID.has(route.operation)) &&
      !route.operation.startsWith('Admin.')
  );
  const total = queue.length;
  const succeeded = [];

  const worker = async () => {
    for (let route = queue.shift(); route; route = queue.shift()) {
      const oauth = await call(route, { Authorization: `Bearer ${accessToken}` }).catch(() => null);
      const session = await call(route, { Cookie: BUNGIE_WEB_COOKIE, ...(csrf && { 'x-csrf': csrf }) }).catch(
        () => null
      );
      if (oauth === 'Success' || session === 'Success') succeeded.push(route.operation);

      route.signedIn = {
        errorStatus: oauth,
        outcome:
          oauth === null
            ? 'unknown'
            : AUTH_ERRORS.has(oauth)
            ? 'needs-web-session'
            : oauth === 'AccessNotPermittedByApplicationScope'
            ? 'scope-not-granted'
            : 'accepted'
      };
      route.webSession = {
        errorStatus: session,
        outcome:
          session === null
            ? 'unknown'
            : AUTH_ERRORS.has(session)
            ? 'rejected'
            : session === 'AccessNotPermittedByApplicationScope'
            ? 'scope-not-granted'
            : session === 'InsufficientPrivileges'
            ? 'insufficient-privileges'
            : session === 'SystemDisabled' || session === 'ServiceRetired'
            ? 'retired'
            : session === 'UnhandledException'
            ? 'broken'
            : 'reachable'
      };
    }
  };
  await Promise.all(Array.from({ length: 3 }, worker));
  fs.writeFileSync(inventoryFile, JSON.stringify(inventory, null, 2) + '\n');
  console.log(`${total} routes probed; answered Success: ${succeeded.length ? succeeded.join(', ') : 'none'}`);
})();
