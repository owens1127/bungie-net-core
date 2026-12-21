import Ajv from 'ajv';
import fs from 'fs';
import path from 'path';
import { ContractReport } from './contract-report';
import { fixturesDir } from './fixtures';
import schemas from './schemas.generated.json';

/**
 * Profiles whose owners made their data private answer with the same endpoint but without the private components'
 * data. Public profiles never show that, so these are captured separately by npm run capture.
 */
const directory = path.join(fixturesDir, 'private-profiles');
const files = fs.existsSync(directory) ? fs.readdirSync(directory).sort() : [];

if (!files.length) it.todo('no private profiles captured yet (npm run capture)');

describe('private profiles match the generated types', () => {
  const ajv = new Ajv({ allErrors: true, strict: false, verbose: true });
  const validate = ajv.compile({
    ...(schemas.endpoints as any)['Destiny2.getProfile'],
    definitions: schemas.definitions
  });

  it('has the same shape contract as a public profile', () => {
    const report = new ContractReport('Destiny2.getProfile (private)');
    for (const file of files) {
      const body = JSON.parse(fs.readFileSync(path.join(directory, file), 'utf8'));
      if (!validate(body)) report.record(validate.errors, file);
    }
    const reportFile = path.join(fixturesDir, 'reports', 'endpoint.Destiny2.getProfile.private.json');
    fs.mkdirSync(path.dirname(reportFile), { recursive: true });
    fs.writeFileSync(reportFile, JSON.stringify(report.list, null, 2));
    expect(report.list.map(d => `${d.count}x ${d.kind} ${d.path}: ${d.detail}`)).toEqual([]);
  });
});
