import * as dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { getDestinyManifest, getProfile } from '../../src/endpoints/Destiny2';
import { searchByGlobalNamePost } from '../../src/endpoints/User';
import { captureCases } from './capture-cases';
import { CaseRecorder } from './capture-recorder';
import { fixturesDir } from './fixtures';

/**
 * Not a test: `npm run capture` records real Bungie responses into the gitignored __fixtures__ directory for the
 * contract suite to validate. Requests are read-only. Set BUNGIE_API_KEY to also capture endpoints that need a key, and
 * CAPTURE_REFRESH=1 to re-download files that already exist.
 */
dotenv.config();

const refresh = process.env.CAPTURE_REFRESH === '1';
const recorder = new CaseRecorder({
  apiKey: process.env.BUNGIE_API_KEY,
  userAgent: 'bungie-net-core-contract-capture'
});

const write = (file: string, contents: string) => recorder.write(file, contents);

it('captures endpoint responses', async () => {
  await recorder.run(captureCases, fixturesDir);
}, 300_000);

it('captures manifest tables', async () => {
  const { Response: manifest } = await getDestinyManifest(recorder.client.http);
  write(path.join(fixturesDir, 'manifest', '_manifest.json'), JSON.stringify(manifest));
  const tables = Object.entries(manifest.jsonWorldComponentContentPaths.en);
  const queue = [...tables];
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [table, contentPath] = next;
      const file = path.join(fixturesDir, 'manifest', `${table}.json`);
      if (!refresh && fs.existsSync(file)) continue;
      const res = await fetch(`https://www.bungie.net${contentPath}`, {
        headers: { 'User-Agent': 'bungie-net-core-contract-capture' }
      });
      if (!res.ok) throw new Error(`${table}: HTTP ${res.status}`);
      write(file, await res.text());
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}, 600_000);

/**
 * Public profiles show nothing about private ones, so this finds a few accounts whose owners made their data private,
 * through the public name search, and records their anonymous responses. Nothing about those accounts is changed.
 */
it('captures private profiles', async () => {
  const { http } = recorder.client;
  const candidates: { membershipType: number; membershipId: string }[] = [];
  for (const displayNamePrefix of ['Guardian', 'Titan', 'Hunter', 'Warlock', 'Ghost', 'Shadow']) {
    const { Response } = await searchByGlobalNamePost(http, { page: 0 }, { displayNamePrefix });
    for (const result of Response.searchResults) {
      const membership = result.destinyMemberships?.[0];
      if (membership)
        candidates.push({ membershipType: membership.membershipType, membershipId: membership.membershipId });
    }
  }

  let kept = 0;
  for (const { membershipType, membershipId } of candidates.slice(0, 60)) {
    if (kept >= 5) break;
    const response = await getProfile(http, {
      destinyMembershipId: membershipId,
      membershipType: membershipType as any,
      components: ['Profiles', 'ProfileInventories', 'Characters', 'CharacterInventories', 'CharacterEquipment'] as any
    }).catch(() => null);
    const privateData =
      response && response.Response.profileInventory && response.Response.profileInventory.data === undefined;
    if (!privateData) continue;
    write(path.join(fixturesDir, 'private-profiles', `${kept++}.json`), JSON.stringify(response));
  }
  console.log(`kept ${kept} private profiles from ${Math.min(candidates.length, 60)} candidates`);
}, 300_000);
