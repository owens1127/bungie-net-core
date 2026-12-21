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
import { HiddenRoute } from '../model/hidden-route.mjs';
import { HiddenRouteAccess } from '../model/hidden-route-access.mjs';
import { ObservedCorrection, scopesOfferedToApplications, undocumentedRoutePolicy } from '../overrides.mjs';

/** Writes OUT_OF_SPEC.md, the human-readable record of everything this library knows beyond the published spec. */
export class OutOfSpecReport {
  constructor(
    private readonly hiddenRoutesFile: string,
    private readonly outputFile: string,
    private readonly access: HiddenRouteAccess
  ) {}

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

    const hiddenRoutes: HiddenRoute[] = JSON.parse(fs.readFileSync(this.hiddenRoutesFile, 'utf8'));
    const generated = hiddenRoutes.filter(route => !this.access.omittedBecause(route));
    const omitted = hiddenRoutes.filter(route => this.access.omittedBecause(route));
    const countByAccess = (routes: HiddenRoute[]) =>
      Object.entries(_.countBy(routes, route => this.access.effective(route)))
        .sort(([, a], [, b]) => b - a)
        .map(([access, count]) => `${access} ${count}`)
        .join(', ');

    const paragraph = (title: string, text: string) => [`## ${title}`, '', text, ''].join('\n');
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
        } routes that are not in the spec, found by reading its published JavaScript (the full inventory, with every probe answer, is generator/overrides.hidden-routes.json). ${
          generated.length
        } have a generated client under \`bungie-net-core/undocumented/<Service>\` with unnamed positional path parameters; where a live response was captured the response is typed, and otherwise it is unknown. What they need: ${countByAccess(
          generated
        )}. Each function's JSDoc and \`endpointMeta\` say which. None is supported, and Bungie can change or remove any of them without notice. Routes that need only an API key:`,
        _.sortBy(
          generated.filter(route => this.access.effective(route) === 'key-only'),
          route => route.operation
        ).map(
          route => `- \`${route.operation}\` \`${route.method} ${route.path}\` (${route.errorStatus ?? 'no status'})`
        )
      ),
      paragraph(
        'Undocumented routes with no generated client',
        `Left out by undocumentedRoutePolicy in generator/overrides.mts (${undocumentedRoutePolicy.evidence}). ${
          omitted.length
        } routes: ${Object.entries(_.countBy(omitted, route => this.access.omittedBecause(route) ?? ''))
          .map(([reason, count]) => `${count} ${reason}`)
          .join(', ')}.`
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
