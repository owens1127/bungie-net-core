import fs from 'fs';
import _ from 'underscore';
import {
  endpointOverrides,
  hostOverrides,
  knownUndocumented,
  optionalProperties,
  parameterLocationOverrides,
  propertyRetypes,
  textPatches
} from '../overrides.mjs';
import { EndpointMeta } from '../model/endpoint-meta.mjs';
import { ObservedCorrection, scopesOfferedToApplications } from '../overrides.mjs';

/** Writes OUT_OF_SPEC.md, the human-readable record of everything this library knows beyond the published spec. */
export class OutOfSpecReport {
  constructor(private readonly hiddenRoutesFile: string, private readonly outputFile: string) {}

  write(
    specVersion: string,
    endpointMeta: Record<string, EndpointMeta>,
    observed: ObservedCorrection[],
    stale: ObservedCorrection[]
  ): void {
    const observedByComponent = _.groupBy(observed, correction => correction.component);
    const observedRows = Object.entries(observedByComponent).map(([component, corrections]) => {
      const optional = corrections.flatMap(c => (c.kind === 'optional' ? [c.property] : []));
      const values = corrections.flatMap(c => (c.kind === 'enumValue' ? [String(c.value)] : []));
      const subsets = corrections.flatMap(c => (c.kind === 'subsetTable' ? [c] : []));
      const extra = corrections.flatMap(c => (c.kind === 'extra' ? [`${c.property}: ${c.valueType}`] : []));
      return `- \`${component}\`${optional.length ? ` optional: ${optional.join(', ')}.` : ''}${
        extra.length ? ` undocumented: ${extra.join(', ')}.` : ''
      }${values.length ? ` unlisted enum values: ${values.join(', ')}.` : ''}${subsets
        .map(
          c =>
            ` manifest table typed as a subset of ${c.of} (${c.required.length} required, ${c.optional.length} optional properties).`
        )
        .join('')}`;
    });

    const byStatus = _.groupBy(Object.entries(endpointMeta), ([, meta]) => meta.status);
    const statusRows = (status: string) =>
      _.sortBy(byStatus[status] ?? [], ([name]) => name).map(([name, meta]) => {
        const detail = _.compact([
          meta.scopes.length && `scope: ${meta.scopes.join(', ')}`,
          meta.note,
          meta.evidence && `evidence: ${meta.evidence}`
        ]).join('; ');
        return `- \`${name}\`${detail ? ` (${detail})` : ''}`;
      });

    const hiddenRoutes: {
      operation: string;
      method: string;
      path: string;
      access: string;
      errorStatus: string | null;
    }[] = JSON.parse(fs.readFileSync(this.hiddenRoutesFile, 'utf8'));
    const hiddenByAccess = _.groupBy(hiddenRoutes, route => route.access);
    const hiddenCountsByService = (access: string) =>
      Object.entries(_.countBy(hiddenByAccess[access] ?? [], route => route.operation.split('.')[0]))
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([service, count]) => `${service} ${count}`)
        .join(', ');

    const section = (title: string, intro: string, rows: string[]) =>
      rows.length ? [`## ${title}`, '', intro, '', ...rows, ''].join('\n') : '';

    const report = [
      '# Where this library differs from the Bungie spec',
      '',
      `Generated from \`generator/overrides.mts\`, \`generator/overrides.observed.json\`, and spec ${specVersion}. Do not edit by hand; add entries to the overrides files instead, each with evidence.`,
      '',
      section(
        'OAuth scopes',
        `The Bungie portal offers ordinary applications only these scopes (${scopesOfferedToApplications.evidence}). Endpoints that need any other scope are restricted.`,
        scopesOfferedToApplications.scopes.map(scope => `- \`${scope}\``)
      ),
      section(
        'Restricted endpoints',
        'Never usable by a third-party application. They are exported from `bungie-net-core/restricted/*`, not from the normal service entry points.',
        statusRows('restricted')
      ),
      section(
        'Preview endpoints',
        'Bungie marks these as beta; the contract may change without notice.',
        statusRows('preview')
      ),
      section(
        'Disabled endpoints',
        'Documented in the spec, but Bungie answers SystemDisabled. They are marked deprecated.',
        statusRows('disabled')
      ),
      section('Obsolete endpoints', 'Bungie says not to use these.', statusRows('obsolete')),
      section(
        'Host overrides',
        'Routes the spec places on the wrong host.',
        hostOverrides.map(o => `- routes containing \`${o.routeIncludes}\` use \`${o.server}\` (${o.evidence})`)
      ),
      section(
        'Parameter location overrides',
        'Parameters the spec documents in the wrong location.',
        parameterLocationOverrides.map(o => `- \`${o.name}\` is a ${o.in} parameter (${o.evidence})`)
      ),
      section(
        'Property type overrides',
        'Properties whose type the spec states wrongly.',
        propertyRetypes.map(o => `- \`${o.component}.${o.property}\` (${o.evidence})`)
      ),
      section(
        'Optional properties',
        'Documented as always present, but Bungie omits or nulls them. Any property whose spec description contains the word "null" is also generated as optional.',
        optionalProperties.map(o => `- \`${o.property}\` (${o.evidence})`)
      ),
      section(
        'Corrections observed in live data',
        `Applied to the spec before generation; see overrides.observed.json for the evidence behind each. ${
          stale.length ? `${stale.length} no longer apply and can be removed.` : ''
        }`,
        observedRows
      ),
      section(
        'Endpoint classification overrides',
        'Classified differently from what the spec scopes imply.',
        Object.entries(endpointOverrides).map(
          ([name, o]) => `- \`${name}\`: ${o.status}${o.note ? `. ${o.note}` : ''} (${o.evidence})`
        )
      ),
      section(
        'Generated source patches',
        'Text edits applied to generated files.',
        textPatches.map(p => `- \`${p.file}\`: \`${p.find}\` becomes \`${p.replace}\` (${p.evidence})`)
      ),
      section(
        'Routes the bungie.net site calls that the spec does not document',
        `The bungie.net web app calls ${
          hiddenRoutes.length
        } routes that are not in the spec, found by reading its published JavaScript and probing each GET route with only an API key (the full inventory is generator/overrides.hidden-routes.json). Every one has a generated client under \`bungie-net-core/restricted/undocumented/<Service>\` with unnamed positional path parameters and an unknown response. ${
          (hiddenByAccess['user-auth'] ?? []).length
        } need a signed-in user (${hiddenCountsByService('user-auth')}). ${
          (hiddenByAccess['retired'] ?? []).length + (hiddenByAccess['broken'] ?? []).length
        } are retired or broken. ${(hiddenByAccess['restricted'] ?? []).length} answer as restricted. ${
          hiddenRoutes.filter(route => route.method === 'POST').length
        } are POST routes, which are never probed because a POST can write, so their classification is not reliable. These GET routes answered a probe with only an API key, so a third-party application may be able to call them, but nothing guarantees they keep working:`,
        _.sortBy(
          (hiddenByAccess['key-only'] ?? []).filter(route => route.method === 'GET'),
          route => route.operation
        ).map(
          route => `- \`${route.operation}\` \`${route.method} ${route.path}\` (${route.errorStatus ?? 'no status'})`
        )
      ),
      section(
        'Known undocumented endpoints',
        'Not in the spec and not generated.',
        knownUndocumented.map(u => `- \`${u.route}\`: ${u.note} (${u.evidence})`)
      )
    ]
      .filter(Boolean)
      .join('\n');

    fs.writeFileSync(this.outputFile, report.trimEnd() + '\n');
  }
}
