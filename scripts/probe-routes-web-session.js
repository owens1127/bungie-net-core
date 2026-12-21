/**
 * Calls the hidden GET routes that an OAuth application is denied (AccessNotPermittedByApplicationScope) or that need
 * a website session, this time with the bungie.net session cookie from BUNGIE_WEB_COOKIE in .env. The answer says
 * whether a route works for code that runs inside a bungie.net session, such as a browser extension, even though no
 * OAuth application can call it. GET only. Admin routes are skipped because a real session can read other people's
 * data through them. Only the ErrorStatus of each answer is kept; bodies are never written anywhere. Adds `webSession`
 * to each probed entry of generator/overrides.hidden-routes.json.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
require('dotenv').config({ path: path.join(root, '.env') });
const { BUNGIE_API_KEY, BUNGIE_WEB_COOKIE } = process.env;
if (!BUNGIE_API_KEY || !BUNGIE_WEB_COOKIE) throw new Error('BUNGIE_API_KEY and BUNGIE_WEB_COOKIE are required');

const csrf = /(?:^|;\s*)bungled=([^;]+)/.exec(BUNGIE_WEB_COOKIE)?.[1];
const inventoryFile = path.join(root, 'generator', 'overrides.hidden-routes.json');
const AUTH_ERRORS = new Set([
  'WebAuthRequired',
  'AuthenticationInvalid',
  'AuthorizationRecordInvalid',
  'UserNotLoggedIn'
]);

/** Success and parameter errors both mean the session was accepted; the other answers say why it was not useful. */
const classify = (body, status) => {
  if (!body) return 'unknown';
  if (AUTH_ERRORS.has(status)) return 'rejected';
  if (status === 'AccessNotPermittedByApplicationScope') return 'scope-not-granted';
  if (status === 'Success') return 'works';
  if (status === 'InsufficientPrivileges') return 'insufficient-privileges';
  if (status === 'SystemDisabled' || status === 'ServiceRetired') return 'retired';
  if (status === 'UnhandledException') return 'broken';
  return 'reachable';
};

/** GET routes whose names say they change state; a session cookie can really do these. */
const CHANGES_STATE =
  /^(Notification\.ResetNotification|Tokens\.Claim|Tokens\.Apply|User\.Generate|User\.ZendeskHelpAuthenticate|.*\.(Reset|Delete|Remove|Leave|Revoke|Change|Update|Set)\w*)$/;

(async () => {
  const inventory = JSON.parse(fs.readFileSync(inventoryFile, 'utf8'));
  const queue = inventory.filter(
    route =>
      route.method === 'GET' &&
      !route.operation.startsWith('Admin.') &&
      !/Admin$/.test(route.operation) &&
      !CHANGES_STATE.test(route.operation) &&
      (route.signedIn?.outcome === 'scope-not-granted' || route.signedIn?.outcome === 'needs-web-session')
  );
  const total = queue.length;
  const worker = async () => {
    for (let route = queue.shift(); route; route = queue.shift()) {
      const url = `https://www.bungie.net/Platform${route.path.replace(/\{\}/g, '1')}`;
      try {
        const res = await fetch(url, {
          headers: {
            'X-API-KEY': BUNGIE_API_KEY,
            Cookie: BUNGIE_WEB_COOKIE,
            ...(csrf && { 'x-csrf': csrf }),
            'User-Agent': 'bungie-net-core-route-probe'
          }
        });
        const body = await res.json().catch(() => null);
        const status = body?.ErrorStatus ?? null;
        route.webSession = {
          errorStatus: status,
          outcome: !body
            ? 'unknown'
            : AUTH_ERRORS.has(status)
            ? 'rejected'
            : status === 'AccessNotPermittedByApplicationScope'
            ? 'scope-not-granted'
            : 'accepted'
        };
      } catch (e) {
        route.webSession = { errorStatus: String(e.message), outcome: 'unknown' };
      }
    }
  };
  await Promise.all(Array.from({ length: 3 }, worker));
  fs.writeFileSync(inventoryFile, JSON.stringify(inventory, null, 2) + '\n');

  const counts = {};
  inventory
    .filter(route => route.webSession)
    .forEach(route => (counts[route.webSession.outcome] = (counts[route.webSession.outcome] ?? 0) + 1));
  console.log(`${total} probed`, counts);
})();
