const { setEnvValue } = require('./env-file');

const AUTH_ERRORS = new Set([
  'WebAuthRequired',
  'AuthenticationInvalid',
  'AuthorizationRecordInvalid',
  'UserNotLoggedIn'
]);

/** Exchanges the saved refresh token for an access token and saves the rotated refresh token back to the env file. */
async function refreshAccessToken(env, envFile) {
  const res = await fetch('https://www.bungie.net/platform/app/oauth/token/', {
    method: 'POST',
    headers: { 'X-API-KEY': env.BUNGIE_API_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: env.BUNGIE_REFRESH_TOKEN,
      client_id: env.BUNGIE_CLIENT_ID,
      client_secret: env.BUNGIE_CLIENT_SECRET
    })
  });
  const tokens = await res.json();
  if (!tokens.access_token) throw new Error(`token refresh failed: ${JSON.stringify(tokens).slice(0, 200)}`);
  setEnvValue(envFile, 'BUNGIE_REFRESH_TOKEN', tokens.refresh_token);
  return tokens.access_token;
}

module.exports = { AUTH_ERRORS, refreshAccessToken };
