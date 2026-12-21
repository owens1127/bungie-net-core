import fs from 'fs';
import os from 'os';
import path from 'path';
import { ConsumerProject } from './consumer-project';

export default function globalSetup() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'bungie-pack-'));
  process.env.BUNGIE_PACKED_TARBALL = ConsumerProject.pack(directory);
  process.env.BUNGIE_PACK_DIRECTORY = directory;
}
