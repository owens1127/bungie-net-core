import fs from 'fs';

export default function globalTeardown() {
  if (process.env.BUNGIE_PACK_DIRECTORY) fs.rmSync(process.env.BUNGIE_PACK_DIRECTORY, { recursive: true, force: true });
}
