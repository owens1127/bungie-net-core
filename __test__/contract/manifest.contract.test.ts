import fs from 'fs';
import path from 'path';
import { ContractReport, createValidator } from './contract-report';
import { fixturesDir } from './fixtures';
import schemas from './schemas.generated.json';
import observed from '../../generator/overrides.observed.json';

const subsets = (observed as any[]).filter(correction => correction.kind === 'subsetTable');
const subsetNames = subsets.map(subset => subset.component);

const manifestDir = path.join(fixturesDir, 'manifest');
const tables = Object.keys(schemas.manifest);
const captured = fs.existsSync(manifestDir) ? new Set(fs.readdirSync(manifestDir)) : new Set<string>();

const untyped = [...captured]
  .map(file => file.replace(/\.json$/, ''))
  .filter(table => table !== '_manifest' && !tables.includes(table) && !subsetNames.includes(table));

describe('manifest tables without a spec schema keep the promise of DestinyDefinition<unknown>', () => {
  const ajv = createValidator();
  const { additionalProperties: _strict, ...base } = (schemas.definitions as any)[
    'schemas:Destiny.Definitions.DestinyDefinition'
  ];

  untyped.forEach(table => {
    it(`${table}: every row has the base fields (npm run infer-tables shows the rest of its shape)`, () => {
      const validate = ajv.compile(base);
      const rows = Object.values(JSON.parse(fs.readFileSync(path.join(manifestDir, `${table}.json`), 'utf8')));
      const failing = rows.filter(row => !validate(row)).length;
      expect({ table, rows: rows.length, failing }).toEqual({ table, rows: rows.length, failing: 0 });
    });
  });
});

describe('manifest tables match the generated types', () => {
  const ajv = createValidator();
  ajv.addSchema({ definitions: schemas.definitions }, 'root');

  tables.forEach(table => {
    if (!captured.has(`${table}.json`)) {
      it.todo(`${table}: no fixture captured (run npm run capture)`);
      return;
    }

    it(table, () => {
      const rows = Object.entries(JSON.parse(fs.readFileSync(path.join(manifestDir, `${table}.json`), 'utf8')));
      const validate = ajv.compile({ ...(schemas.manifest as any)[table], definitions: schemas.definitions });
      const report = new ContractReport(table);
      for (const [hash, row] of rows) {
        if (!validate(row)) report.record(validate.errors, hash);
      }

      const reportFile = path.join(fixturesDir, 'reports', `manifest.${table}.json`);
      fs.mkdirSync(path.dirname(reportFile), { recursive: true });
      fs.writeFileSync(reportFile, JSON.stringify(report.list, null, 2));

      const summary = report.list
        .slice(0, 15)
        .map(d => `${d.count}x ${d.kind} ${d.path}: ${d.detail} (e.g. hash ${d.example})`)
        .join('\n');
      expect({ table, rows: rows.length, divergences: report.list.length, summary }).toEqual({
        table,
        rows: rows.length,
        divergences: 0,
        summary: ''
      });
    });
  });
});

describe('manifest tables typed as a subset of another table', () => {
  subsets.forEach(({ component, required, optional }) => {
    it(`${component}: every row has the required keys and no key outside the declared subset`, () => {
      const rows = Object.values<any>(JSON.parse(fs.readFileSync(path.join(manifestDir, `${component}.json`), 'utf8')));
      const allowed = new Set([...required, ...optional]);
      const missing = new Set<string>();
      const undeclared = new Set<string>();
      for (const row of rows) {
        required.forEach((key: string) => key in row || missing.add(key));
        Object.keys(row).forEach(key => allowed.has(key) || undeclared.add(key));
      }
      expect({ missing: [...missing], undeclared: [...undeclared] }).toEqual({ missing: [], undeclared: [] });
    });
  });
});
