/**
 * Gets a refresh token for your Bungie account and saves it to .env, so the authenticated capture can run. You need an
 * application registered at https://www.bungie.net/en/Application with OAuth Client Type "Confidential", a redirect URL
 * you control, and the scopes you want to test selected in the portal. Put BUNGIE_CLIENT_ID and BUNGIE_CLIENT_SECRET in
 * .env first. Tokens are never printed. Pass the code as an argument (npm run auth:login -- <code>) when there is no
 * interactive terminal, for example from a coding agent's shell.
 */
const path = require('path');
const readline = require('readline/promises');
const { setEnvValue } = require('./env-file');

const envFile = path.join(__dirname, '..', '.env');
require('dotenv').config({ path: envFile });

(async () => {
  const { BUNGIE_CLIENT_ID: clientId, BUNGIE_CLIENT_SECRET: clientSecret, BUNGIE_API_KEY: apiKey } = process.env;
  if (!clientId || !clientSecret || !apiKey) {
    throw new Error('Set BUNGIE_API_KEY, BUNGIE_CLIENT_ID, and BUNGIE_CLIENT_SECRET in .env first');
  }

  const url = new URL('https://www.bungie.net/en/OAuth/Authorize');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('response_type', 'code');
  console.log(`\n1. Open this link and approve the application:\n\n   ${url}\n`);
  console.log('2. You will be redirected to your redirect URL with ?code=... in the address bar.\n');

  let code = process.argv[2]?.trim();
  if (!code) {
    if (!process.stdin.isTTY) {
      console.log('Approve the link, then run again with the code: npm run auth:login -- <code>');
      return;
    }
    const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
    code = (await prompt.question('3. Paste the code value here: ')).trim();
    prompt.close();
  }

  const res = await fetch('https://www.bungie.net/Platform/App/OAuth/token/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'X-API-KEY': apiKey,
      'User-Agent': 'bungie-net-core-auth-login'
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: clientId,
      client_secret: clientSecret
    })
  });
  const tokens = await res.json();
  if (!res.ok || !tokens.refresh_token) {
    throw new Error(`Token exchange failed: ${tokens.error ?? res.status} ${tokens.error_description ?? ''}`);
  }

  setEnvValue(envFile, 'BUNGIE_REFRESH_TOKEN', tokens.refresh_token);
  const days = Math.round(tokens.refresh_expires_in / 86400);
  console.log(`\nSaved BUNGIE_REFRESH_TOKEN to .env (valid for about ${days} days). Next: npm run capture:auth`);
})();
