/**
 * Calls the hidden GET routes that answered Success when signed in (with the OAuth token or the session cookie) using
 * the session cookie in BUNGIE_WEB_COOKIE, and keeps each full response in __fixtures__/undocumented/<Operation>.json.
 * Those fixtures hold your own account data and are gitignored; `npm run infer:undocumented` turns them into
 * type-only schemas. Path ids default to 1 and fall back to your own id (the bungleme cookie) when that returns no data.
 * GET only, Admin routes skipped.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
require('dotenv').config({ path: path.join(root, '.env') });
const { BUNGIE_API_KEY, BUNGIE_WEB_COOKIE } = process.env;
if (!BUNGIE_API_KEY || !BUNGIE_WEB_COOKIE) throw new Error('BUNGIE_API_KEY and BUNGIE_WEB_COOKIE are required');
const csrf = /(?:^|;\s*)bungled=([^;]+)/.exec(BUNGIE_WEB_COOKIE)?.[1];
const ownId = /(?:^|;\s*)bungleme=([^;]+)/.exec(BUNGIE_WEB_COOKIE)?.[1];

/** Routes that change state, mint a link or token, or return another person's data; they are never captured. */
const NEVER_CAPTURE = new Set([
  'Notification.ResetNotification',
  'User.GenerateKwsAdultVerificationUrl',
  'User.ZendeskHelpAuthenticate',
  'User.GetUserBirthdayAndCountryAdmin'
]);

const outDir = path.join(root, '__fixtures__', 'undocumented');
fs.mkdirSync(outDir, { recursive: true });

const request = async (route, id) => {
  const url = `https://www.bungie.net/Platform${route.path.replace(/\{\}/g, id)}`;
  const res = await fetch(url, {
    headers: { 'X-API-KEY': BUNGIE_API_KEY, Cookie: BUNGIE_WEB_COOKIE, ...(csrf && { 'x-csrf': csrf }) }
  });
  return res.json().catch(() => null);
};

const richness = body => JSON.stringify(body?.Response ?? null).length;

(async () => {
  const inventory = JSON.parse(fs.readFileSync(path.join(root, 'generator', 'overrides.hidden-routes.json'), 'utf8'));
  const queue = inventory.filter(
    route =>
      route.method === 'GET' &&
      !route.operation.startsWith('Admin.') &&
      !NEVER_CAPTURE.has(route.operation) &&
      (route.webSession?.outcome === 'works' || route.signedIn?.errorStatus === 'Success')
  );
  const saved = [];
  const worker = async () => {
    for (let route = queue.shift(); route; route = queue.shift()) {
      let best = await request(route, '1').catch(() => null);
      if (route.path.includes('{}') && ownId && richness(best) < 20) {
        const own = await request(route, ownId).catch(() => null);
        if (richness(own) > richness(best)) best = own;
      }
      if (best?.ErrorStatus === 'Success') {
        fs.writeFileSync(path.join(outDir, `${route.operation}.json`), JSON.stringify(best, null, 1));
        saved.push(`${route.operation} (${richness(best)} bytes)`);
      }
    }
  };
  await Promise.all(Array.from({ length: 3 }, worker));
  console.log(`${saved.length} responses saved`);
  saved.sort().forEach(line => console.log(line));
})();
