/**
 * The single place that records everything this library does differently from, or knows beyond, the Bungie OpenAPI
 * spec. The spec is auto-exported from Bungie's internal service definitions and is wrong in places, so every entry
 * must carry the evidence that justifies it. OUT_OF_SPEC.md is generated from this file; do not edit it by hand.
 */

import { SchemaObject } from 'openapi3-ts';
import { EndpointMeta, ObservedAccess } from './model/endpoint-meta.mjs';

export interface Evidence {
  evidence: string;
}

/**
 * The OAuth scopes the Bungie application portal lets an ordinary application select. ReadBasicUserProfile is always
 * included. An endpoint that needs any other scope cannot be called by a third-party application, however the app is
 * configured, and the live signed-in capture confirms it: those endpoints answer AccessNotPermittedByApplicationScope.
 */
export const scopesOfferedToApplications: { scopes: string[]; evidence: string } = {
  scopes: [
    'ReadBasicUserProfile',
    'ReadDestinyInventoryAndVault',
    'ReadDestinyVendorsAndAdvisors',
    'MoveEquipDestinyItems',
    'AdminGroups',
    'ReadUserData'
  ],
  evidence:
    'the scope checkboxes on the Bungie application portal, 2026-12-21, and live signed-in calls with every offered scope ticked'
};

/** Classifies an endpoint, taking precedence over what the spec's scopes and flags imply. Key: `Service.Operation`. */
export const endpointOverrides: Record<string, Partial<EndpointMeta> & Evidence> = {
  'App.GetApplicationApiUsage': {
    note: 'Needs ReadUserData, but answered InsufficientPrivileges when signed in with the account that holds the application credentials, so something more is required.',
    evidence: 'live signed-in capture, 2026-12-21'
  },
  'Forum.GetRecruitmentThreadSummaries': {
    status: 'disabled',
    note: 'Bungie answers SystemDisabled; the route is documented but switched off.',
    evidence: 'live payload probe with an API key, 2026-12-21'
  },
  'CommunityContent.GetCommunityContent': {
    status: 'disabled',
    note: 'Bungie answers SystemDisabled; the route is documented but switched off.',
    evidence: 'live probe with an API key, 2026-12-21'
  },
  'Fireteam.GetActivePrivateClanFireteamCount': {
    status: 'disabled',
    note: 'Bungie answers SystemDisabled; the route is documented but switched off.',
    evidence: 'live probe with an API key, 2026-12-21'
  },
  'Fireteam.GetAvailableClanFireteams': {
    status: 'disabled',
    note: 'Bungie answers SystemDisabled; the route is documented but switched off.',
    evidence: 'live probe with an API key, 2026-12-21'
  },
  'Fireteam.SearchPublicAvailableClanFireteams': {
    status: 'disabled',
    note: 'Bungie answers SystemDisabled; the route is documented but switched off.',
    evidence: 'live probe with an API key, 2026-12-21'
  },
  'User.GetCredentialTypesForTargetAccount': {
    status: 'scoped',
    scopes: ['ReadBasicUserProfile'],
    note: 'The spec lists no scope, but Bungie answers WebAuthRequired to a call made with only an API key.',
    evidence: 'live capture of 11 accounts with an API key, 2026-12-21'
  },
  'GroupV2.AbdicateFoundership': {
    status: 'scoped',
    note: 'The spec lists no scope, but the operation is founder-only, so it needs a signed-in user. Not called live because it writes.',
    evidence: 'operation description in the spec; not exercised live'
  },
  'GroupV2.RecoverGroupForFounder': {
    status: 'scoped',
    note: 'The spec lists no scope, but the operation is founder-only, so it needs a signed-in user. Not called live because it writes.',
    evidence: 'operation description in the spec; not exercised live'
  },
  'Destiny2.AwaProvideAuthorizationResult': {
    status: 'restricted',
    note: 'Called by the Bungie Destiny app to approve or reject an advanced write action, not by third-party clients.',
    evidence: 'https://github.com/Bungie-net/api (operation description)'
  },
  'App.GetBungieApplications': {
    status: 'restricted',
    note: 'Lists Bungie-created applications; it has no use for a third-party client.',
    evidence: 'https://github.com/Bungie-net/api (operation description)'
  },
  'Destiny2.InsertSocketPlug': {
    status: 'restricted',
    note: 'Third-party apps cannot spend currencies on socket actions. Use insertSocketPlugFree.',
    evidence: 'https://github.com/Bungie-net/api#readme'
  }
};

/**
 * Properties whose type the spec states wrongly, replaced wholesale before generation. Use this only when the observed
 * value has a different type, not just a missing or extra field. A component prefixed with `responses:` names the
 * wrapper schema of a documented response.
 */
export const propertyRetypes: (Evidence & { component: string; property: string; schema: SchemaObject })[] = [
  {
    component: 'Content.ContentItemPublicContract',
    property: 'properties',
    schema: {
      type: 'object',
      additionalProperties: {},
      'x-dictionary-key': { type: 'string' }
    },
    evidence:
      'The spec types every value as object; live content items carry strings, and the spec description itself says "Anything Goes" (Content.getContentById, Trending.getTrendingEntryDetail).'
  },
  {
    component: 'responses:IReadOnlyCollectionOfContentItemPublicContract',
    property: 'Response',
    schema: { type: 'array', items: { $ref: '#/components/schemas/Content.ContentItemPublicContract' } },
    evidence: 'Content.searchHelpArticles answers an array of content items; the spec says object.'
  }
];

/**
 * Which of the routes the bungie.net web app calls but the spec lacks get a generated client. Routes that no third party
 * can use only add noise to autocomplete, so they stay in generator/overrides.hidden-routes.json and OUT_OF_SPEC.md
 * and get no function. Change this list and regenerate to bring any of them back.
 */
export const undocumentedRoutePolicy: Evidence & {
  omitAccess: readonly ObservedAccess[];
  omitServices: readonly string[];
} = {
  omitAccess: ['retired', 'broken', 'unknown', 'restricted'],
  omitServices: ['Admin'],
  evidence:
    'retired and broken routes answer an error to everyone; restricted routes answer InsufficientPrivileges to a signed-in session; unknown routes never answered; Admin routes are for Bungie staff.'
};

/** Routes the spec places on the wrong host. */
export const hostOverrides: (Evidence & { routeIncludes: string; server: string })[] = [
  {
    routeIncludes: '/Stats/PostGameCarnageReport/',
    server: 'https://stats.bungie.net/Platform',
    evidence: 'https://github.com/Bungie-net/api/issues/853'
  }
];

/** Parameters the spec documents in the wrong location. */
export const parameterLocationOverrides: (Evidence & { name: string; in: 'query' })[] = [
  {
    name: 'currentpage',
    in: 'query',
    evidence: 'https://github.com/Bungie-net/api/pull/1718'
  }
];

/**
 * Properties the spec documents as always present but that Bungie omits or nulls in practice. The generator also marks
 * any property whose spec description contains the word "null" as optional.
 */
export const optionalProperties: (Evidence & { property: string })[] = [
  {
    property: 'itemCategoryHashes',
    evidence: 'https://github.com/Bungie-net/api/issues/1096'
  }
];

/**
 * Edits to generated source text, for output the schema walk cannot express. Each patch must match at least one file
 * on every generation, so a spec change that makes it obsolete fails the build instead of passing silently.
 */
export const textPatches: (Evidence & { file: string; find: string; replace: string })[] = [
  {
    file: 'src/models/Destiny/Responses/DestinyItemChangeResponse.ts',
    find: 'readonly item: DestinyItemResponse',
    replace:
      'readonly item: DestinyItemResponse<["ItemCommonData", "ItemInstances", "ItemObjectives", "ItemPerks",  "ItemReusablePlugs", "ItemSockets", "ItemPlugObjectives"]>',
    evidence:
      'The spec does not say which components this response populates; it matches the item components requested by getItem.'
  },
  {
    file: 'src/endpoints/Destiny2.ts',
    find: 'entityType: string',
    replace: 'entityType: T',
    evidence:
      'getDestinyEntityDefinition is generic over the manifest table; the spec types the parameter as a plain string.'
  }
];

/** Endpoints that exist in practice but are absent from the spec. Documentation only; nothing is generated. */
export const knownUndocumented: (Evidence & { route: string; note: string })[] = [
  {
    route: 'POST /Destiny2/Actions/Items/DismantleItem/',
    note: 'Not in the spec. Bungie staff said it does not work for any client.',
    evidence: 'https://github.com/Bungie-net/api/issues/1509'
  }
];

/**
 * Corrections derived from real Bungie responses by `npm run suggest`, stored in overrides.observed.json. They are
 * applied to the spec in memory before generation.
 */
export type ObservedValueType =
  | 'boolean'
  | 'number'
  | 'string'
  | 'object'
  | 'array:boolean'
  | 'array:number'
  | 'array:string'
  | 'array:object';

export type ObservedCorrection = Evidence & { component: string } & (
    | { kind: 'optional'; property: string }
    | { kind: 'extra'; property: string; valueType: ObservedValueType }
    | { kind: 'enumValue'; value: number }
    | { kind: 'subsetTable'; of: string; required: string[]; optional: string[] }
  );
