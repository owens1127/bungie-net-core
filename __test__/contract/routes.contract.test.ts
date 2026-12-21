import fs from 'fs';
import path from 'path';
import { endpointMeta } from '../../src/meta';
import { fixturesDir } from './fixtures';

interface SiteRoute {
  service: string;
  operation: string;
  method: string;
  path: string;
  queryParams: string[];
}
interface HiddenRoute {
  method: string;
  path: string;
  access: string;
}

const root = path.join(__dirname, '..', '..');
const routesFile = path.join(fixturesDir, 'site', 'routes.json');
const probesFile = path.join(fixturesDir, 'site', 'probes.json');
const spec = JSON.parse(fs.readFileSync(path.join(root, 'api-src', 'openapi.json'), 'utf8'));
const inventory: HiddenRoute[] = JSON.parse(
  fs.readFileSync(path.join(root, 'generator', 'overrides.hidden-routes.json'), 'utf8')
);

const normalize = (route: string) => route.replace(/\{[^}]*\}/g, '{}');
const key = (method: string, route: string) => `${method.toUpperCase()} ${normalize(route)}`;

const specOperations = new Map<string, { functionKey: string; method: string; path: string }>();
for (const [route, item] of Object.entries<any>(spec.paths)) {
  for (const method of ['get', 'post']) {
    if (!item[method]) continue;
    const [service, operation] = item.summary.split('.');
    const tag = item[method].tags?.[0] || 'Core';
    const name = operation[0].toLowerCase() + operation.slice(1);
    specOperations.set(item.summary, {
      functionKey: `${tag}.${name}`,
      method: method.toUpperCase(),
      path: normalize(route)
    });
  }
}

const describeCaptured = fs.existsSync(routesFile) ? describe : describe.skip;

describeCaptured('routes called by bungie.net (run npm run discover first)', () => {
  const siteRoutes: SiteRoute[] = fs.existsSync(routesFile) ? JSON.parse(fs.readFileSync(routesFile, 'utf8')) : [];
  const specRouteKeys = new Set([...specOperations.values()].map(op => key(op.method, op.path)));
  const inventoried = new Set(inventory.map(route => key(route.method, route.path)));

  it('has no route that is neither documented nor triaged in the hidden-route inventory', () => {
    const untriaged = siteRoutes
      .filter(
        route => !specRouteKeys.has(key(route.method, route.path)) && !inventoried.has(key(route.method, route.path))
      )
      .map(route => `${route.method} ${route.path} (${route.service}.${route.operation})`);
    expect(untriaged).toEqual([]);
  });

  it('has no inventoried route the site stopped calling', () => {
    const siteKeys = new Set(siteRoutes.map(route => key(route.method, route.path)));
    const stale = inventory
      .filter(route => !siteKeys.has(key(route.method, route.path)))
      .map(route => `${route.method} ${route.path}`);
    expect(stale).toEqual([]);
  });

  it('uses the same method and path as the spec for every operation both know', () => {
    const mismatched = siteRoutes.flatMap(route => {
      const documented = specOperations.get(`${route.service}.${route.operation}`);
      if (!documented || (documented.method === route.method && documented.path === route.path)) return [];
      return [
        `${route.service}.${route.operation}: spec ${documented.method} ${documented.path}, site ${route.method} ${route.path}`
      ];
    });
    expect(mismatched).toEqual([]);
  });

  const describeProbed = fs.existsSync(probesFile) ? describe : describe.skip;
  describeProbed('documented routes still exist', () => {
    const probes: Record<string, { errorStatus: string | null; httpStatus: number; json: boolean }> = JSON.parse(
      fs.readFileSync(probesFile, 'utf8')
    );

    it('has no documented route that is dead or switched off without being labelled disabled', () => {
      const unlabelled = [...specOperations.values()].flatMap(operation => {
        const probe = probes[key(operation.method, operation.path)];
        const dead =
          probe &&
          ((!probe.json && probe.httpStatus === 404) ||
            ['SystemDisabled', 'ServiceRetired'].includes(probe.errorStatus ?? ''));
        const status = (endpointMeta as Record<string, { status: string }>)[operation.functionKey]?.status;
        return dead && status !== 'disabled'
          ? [`${operation.functionKey} (${probe.errorStatus ?? probe.httpStatus})`]
          : [];
      });
      expect(unlabelled).toEqual([]);
    });
  });
});
