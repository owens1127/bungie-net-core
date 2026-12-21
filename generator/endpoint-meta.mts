import { OperationObject } from 'openapi3-ts';
import path from 'path';
import _ from 'underscore';
import { endpointOverrides, scopesOfferedToApplications } from './overrides.mjs';
import { EndpointMeta, EndpointStatus } from './types.mjs';
import { writeOutFile } from './writing-utils.mjs';

const offeredScopes = new Set(scopesOfferedToApplications.scopes);

export function resolveEndpointMeta(summary: string, operation: OperationObject): EndpointMeta {
  const scopes = _.uniq(_.flatten(_.map(operation.security ?? [], requirement => _.flatten(_.values(requirement)))));
  const override = endpointOverrides[summary];
  const throttle = operation['x-documentation-attributes']?.ThrottleSecondsBetweenActionPerUser;

  const notes: string[] = [];
  let status: EndpointStatus = 'public';
  const unavailableScopes = scopes.filter(scope => !offeredScopes.has(scope));
  if (unavailableScopes.length) {
    status = 'restricted';
    notes.push(
      `Needs ${unavailableScopes.join(
        ', '
      )}, which the Bungie application portal does not offer to third-party applications.`
    );
  } else if ((operation.description ?? '').trimStart().startsWith('[OBSOLETE]')) {
    status = 'obsolete';
  } else if ('x-preview' in operation) {
    status = 'preview';
  } else if (scopes.length) {
    status = 'scoped';
  }

  const meta: EndpointMeta = {
    status: override?.status ?? status,
    scopes,
    ...(throttle !== undefined && { throttleSeconds: Number(throttle) }),
    ...(override?.evidence && { evidence: override.evidence })
  };
  const note = _.compact([override?.note, ...(override?.note ? [] : notes)]).join(' ');
  if (note) meta.note = note;
  return meta;
}

export function endpointDocTags(meta: EndpointMeta): string[] {
  const tags: string[] = [];
  if (meta.scopes.length) tags.push(`@requires OAuth scope: ${meta.scopes.join(', ')}`);
  if (meta.status === 'preview') tags.push('@preview This endpoint is in beta and may change without notice.');
  if (meta.status === 'restricted') {
    tags.push(`@restricted ${meta.note ?? 'Not usable by third-party applications.'}`);
  }
  if (meta.status === 'disabled') tags.push(`@deprecated ${meta.note ?? 'Switched off by Bungie.'}`);
  if (meta.status === 'obsolete') tags.push(`@deprecated ${meta.note ?? 'Marked obsolete by Bungie.'}`);
  return tags;
}

export function generateMetaFile(entries: Record<string, EndpointMeta>) {
  const body = [
    "export type EndpointStatus = 'public' | 'scoped' | 'restricted' | 'preview' | 'obsolete' | 'disabled';",
    '',
    'export interface EndpointMeta {',
    '  status: EndpointStatus;',
    '  scopes: readonly string[];',
    '  throttleSeconds?: number;',
    '  note?: string;',
    '  evidence?: string;',
    '}',
    '',
    '/** Access requirements for every endpoint, keyed by `Service.functionName`. */',
    `export const endpointMeta = ${JSON.stringify(entries, null, 2)} as const satisfies Record<string, EndpointMeta>;`
  ].join('\n');
  writeOutFile(path.join('./src', 'meta'), '.ts', body + '\n');
}
