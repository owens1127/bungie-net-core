/** Imports one thing from every public entry point, exactly as a consumer would write it. */
export const consumerSource = `
import { getProfile, getDestinyEntityDefinition } from 'bungie-net-core/endpoints/Destiny2';
import { searchByGlobalNamePost } from 'bungie-net-core/endpoints/User';
import { abdicateFoundership } from 'bungie-net-core/endpoints/GroupV2';
import { awaProvideAuthorizationResult } from 'bungie-net-core/restricted/Destiny2';
import { BungieHttpClient, BungieApiError } from 'bungie-net-core/http';
import { endpointMeta } from 'bungie-net-core/meta';
import type { DestinyProfileResponse } from 'bungie-net-core/models';
import { DestinyComponentType } from 'bungie-net-core/enums';
import type { AllDestinyManifestComponents } from 'bungie-net-core/manifest';
import * as root from 'bungie-net-core';

const client = new BungieHttpClient({ apiKey: 'x', userAgent: 'consumer-test' });
type Profile = DestinyProfileResponse<[100]>;
const call = (): Promise<unknown> =>
  getProfile(client.http, { components: [100], destinyMembershipId: '1', membershipType: 3 });
const status: string = endpointMeta['Destiny2.getProfile'].status;
const table: keyof AllDestinyManifestComponents = 'DestinyInventoryItemDefinition';
const used: unknown[] = [call, table, DestinyComponentType, searchByGlobalNamePost, abdicateFoundership,
  awaProvideAuthorizationResult, getDestinyEntityDefinition, BungieApiError];
export const profile = (value: Profile | undefined) => value;
console.log('consumer ok', status, typeof BungieHttpClient, used.length, Object.keys(root).length > 0);
`;
