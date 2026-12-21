/**
 * Calls every hidden GET route, and a short allowlist of read-only POSTs, that answered a key-only probe with an auth error, this time signed in with the refresh
 * token that `npm run auth:login` saved. Placeholder ids are still used, so an answer other than an auth error means
 * the sign-in was accepted for that route, not that the route returned real data. Nothing is written. The
 * refresh token rotates on use and is saved back to .env. Adds `signedIn` to each probed entry of
 * generator/overrides.hidden-routes.json.
 */
const fs = require('fs');
const path = require('path');
const { setEnvValue } = require('./env-file');

const root = path.join(__dirname, '..');
const envFile = path.join(root, '.env');
require('dotenv').config({ path: envFile });
const { BUNGIE_API_KEY, BUNGIE_CLIENT_ID, BUNGIE_CLIENT_SECRET, BUNGIE_REFRESH_TOKEN } = process.env;
if (!BUNGIE_API_KEY || !BUNGIE_CLIENT_ID || !BUNGIE_CLIENT_SECRET || !BUNGIE_REFRESH_TOKEN) {
  throw new Error('BUNGIE_API_KEY, BUNGIE_CLIENT_ID, BUNGIE_CLIENT_SECRET and BUNGIE_REFRESH_TOKEN are required');
}

/**
 * The only POST routes probed. Each reads, searches, or validates, and none writes. Every other POST (follows, ignores,
 * posts, messages, rewards, account and admin changes) is left alone even with an empty body, because some POSTs have
 * answered Success to one.
 */
const READ_ONLY_POSTS = new Set([
  'Ignore.GetIgnoresForUser',
  'FireteamFinder.SearchListingsByClan',
  'FireteamFinder.SearchListingsByFilters',
  'FireteamFinder.BulkGetListingStatus',
  'Destiny2.QueryUnlocks',
  'Forum.VerifyCreatePostAvailability',
  'User.ValidateBungieName',
  'User.CheckPhoneValidation',
  'App.PrivateApplicationSearch',
  'User.DecodeInviteToken'
]);

const inventoryFile = path.join(root, 'generator', 'overrides.hidden-routes.json');
const AUTH_ERRORS = new Set([
  'WebAuthRequired',
  'AuthenticationInvalid',
  'AuthorizationRecordInvalid',
  'UserNotLoggedIn'
]);

async function refresh() {
  const res = await fetch('https://www.bungie.net/platform/app/oauth/token/', {
    method: 'POST',
    headers: { 'X-API-KEY': BUNGIE_API_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: BUNGIE_REFRESH_TOKEN,
      client_id: BUNGIE_CLIENT_ID,
      client_secret: BUNGIE_CLIENT_SECRET
    })
  });
  const tokens = await res.json();
  if (!tokens.access_token) throw new Error(`token refresh failed: ${JSON.stringify(tokens).slice(0, 200)}`);
  setEnvValue(envFile, 'BUNGIE_REFRESH_TOKEN', tokens.refresh_token);
  return tokens.access_token;
}

(async () => {
  const accessToken = await refresh();
  const inventory = JSON.parse(fs.readFileSync(inventoryFile, 'utf8'));
  const queue = inventory.filter(
    route => route.access === 'user-auth' && (route.method === 'GET' || READ_ONLY_POSTS.has(route.operation))
  );
  const worker = async () => {
    for (let route = queue.shift(); route; route = queue.shift()) {
      const url = `https://www.bungie.net/Platform${route.path.replace(/\{\}/g, '1')}`;
      try {
        const res = await fetch(url, {
          method: route.method,
          headers: {
            'X-API-KEY': BUNGIE_API_KEY,
            Authorization: `Bearer ${accessToken}`,
            'User-Agent': 'bungie-net-core-route-probe',
            ...(route.method === 'POST' && { 'Content-Type': 'application/json' })
          },
          body: route.method === 'POST' ? '{}' : undefined
        });
        const text = await res.text();
        let body = null;
        try {
          body = JSON.parse(text);
        } catch (e) {
          // not JSON
        }
        const status = body?.ErrorStatus ?? null;
        route.signedIn = {
          errorStatus: status,
          outcome: !body
            ? 'unknown'
            : AUTH_ERRORS.has(status)
            ? 'needs-web-session'
            : status === 'AccessNotPermittedByApplicationScope'
            ? 'scope-not-granted'
            : 'accepted'
        };
      } catch (e) {
        route.signedIn = { errorStatus: String(e.message), outcome: 'unknown' };
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  fs.writeFileSync(inventoryFile, JSON.stringify(inventory, null, 2) + '\n');

  const counts = {};
  inventory
    .filter(route => route.signedIn)
    .forEach(route => (counts[route.signedIn.outcome] = (counts[route.signedIn.outcome] ?? 0) + 1));
  console.log(counts);
  inventory
    .filter(route => route.signedIn?.outcome === 'accepted')
    .forEach(route => console.log(`${route.operation} ${route.path} -> ${route.signedIn.errorStatus}`));
})();
