import * as dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { refreshAuthorization } from '../../src/auth';
import { getMembershipDataForCurrentUser } from '../../src/endpoints/User';
import { endpointMeta } from '../../src/meta';
import { AuthContext, authenticatedCases } from './auth-cases';
import { captureCases } from './capture-cases';
import { CaseRecorder } from './capture-recorder';
import { fixturesDir } from './fixtures';

/**
 * Not a test: `npm run capture:auth` signs in with the refresh token that `npm run auth:login` saved, repeats the
 * anonymous captures and the scoped read-only calls as that user, and writes them to __fixtures__/authenticated along
 * with a scope matrix. The refresh token rotates on every use, so the new one is saved back to .env.
 */
const envFile = path.join(__dirname, '..', '..', '.env');
dotenv.config({ path: envFile });
const { setEnvValue } = require('../../scripts/env-file');

const { BUNGIE_API_KEY, BUNGIE_CLIENT_ID, BUNGIE_CLIENT_SECRET, BUNGIE_REFRESH_TOKEN } = process.env;
const configured = !!(BUNGIE_API_KEY && BUNGIE_CLIENT_ID && BUNGIE_CLIENT_SECRET && BUNGIE_REFRESH_TOKEN);

(configured ? it : it.skip)(
  'captures authenticated responses (needs BUNGIE_REFRESH_TOKEN, run npm run auth:login)',
  async () => {
    const userAgent = 'bungie-net-core-auth-capture';
    const anonymous = new CaseRecorder({ apiKey: BUNGIE_API_KEY, userAgent });
    const tokens = await refreshAuthorization(
      BUNGIE_REFRESH_TOKEN!,
      { client_id: BUNGIE_CLIENT_ID!, client_secret: BUNGIE_CLIENT_SECRET! },
      anonymous.client.http
    );
    setEnvValue(envFile, 'BUNGIE_REFRESH_TOKEN', tokens.refresh_token);

    const signedIn = new CaseRecorder({ apiKey: BUNGIE_API_KEY, userAgent, accessToken: tokens.access_token });
    const { Response: me } = await getMembershipDataForCurrentUser(signedIn.client.http);
    const destinyMembership =
      me.destinyMemberships.find(m => m.membershipId === me.primaryMembershipId) ?? me.destinyMemberships[0];
    const context: AuthContext = {
      bungieMembershipId: me.bungieNetUser!.membershipId,
      destinyMembershipId: destinyMembership.membershipId,
      membershipType: destinyMembership.membershipType,
      applicationId: Number(BUNGIE_CLIENT_ID)
    };

    const scoped = authenticatedCases(context);
    const overridden = new Set(scoped.map(c => c.name));
    const cases = [...captureCases.filter(c => !overridden.has(c.name)), ...scoped];
    const observed = await signedIn.run(cases, path.join(fixturesDir, 'authenticated'));

    // The same account fetched without signing in, so the contract run can show exactly what signing in adds.
    await anonymous.run(
      scoped.filter(c => c.name === 'Destiny2.getProfile'),
      path.join(fixturesDir, 'authenticated', 'anonymous')
    );

    const matrix = Object.entries(observed).map(([endpoint, outcome]) => ({
      endpoint,
      scopes: (endpointMeta as Record<string, { scopes: readonly string[] }>)[endpoint]?.scopes ?? [],
      errorStatus: outcome.errorStatus,
      success: outcome.errorCode === 1
    }));
    fs.writeFileSync(path.join(fixturesDir, 'scope-matrix.json'), JSON.stringify(matrix, null, 2));
  },
  300_000
);
