import { BungieHttpProtocol } from '../../src';
import * as App from '../../src/endpoints/App';
import * as Content from '../../src/endpoints/Content';
import * as Core from '../../src/endpoints/Core';
import * as Destiny2 from '../../src/endpoints/Destiny2';
import * as GroupV2 from '../../src/endpoints/GroupV2';
import * as RestrictedGroupV2 from '../../src/restricted/GroupV2';
import * as Trending from '../../src/endpoints/Trending';
import * as User from '../../src/endpoints/User';
import { BungieMembershipType } from '../../src/enums';
import { DestinyComponentType } from '../../src/models/Destiny/DestinyComponentType';

/** A long-lived, public, cross-save primary account used only for read-only capture. */
export const captureAccount = {
  destinyMembershipId: '4611686018488107374',
  membershipType: BungieMembershipType.TigerSteam,
  characterId: '2305843009468984093'
};

export const allProfileComponents: DestinyComponentType[] = [
  'Profiles',
  'VendorReceipts',
  'ProfileInventories',
  'ProfileCurrencies',
  'ProfileProgression',
  'PlatformSilver',
  'Characters',
  'CharacterInventories',
  'CharacterProgressions',
  'CharacterRenderData',
  'CharacterActivities',
  'CharacterEquipment',
  'CharacterLoadouts',
  'ItemInstances',
  'ItemObjectives',
  'ItemPerks',
  'ItemRenderData',
  'ItemStats',
  'ItemSockets',
  'ItemTalentGrids',
  'ItemCommonData',
  'ItemPlugStates',
  'ItemPlugObjectives',
  'ItemReusablePlugs',
  'Vendors',
  'VendorCategories',
  'VendorSales',
  'Kiosks',
  'CurrencyLookups',
  'PresentationNodes',
  'Collectibles',
  'Records',
  'Transitory',
  'Metrics',
  'StringVariables',
  'Craftables',
  'SocialCommendations'
] as DestinyComponentType[];

export interface CaptureCase {
  /** Key into endpointMeta, `Service.functionName`. */
  name: string;
  call: (http: BungieHttpProtocol) => Promise<unknown>;
}

/** Read-only calls whose inputs are known to be valid. Anything needing OAuth is expected to fail and is recorded as such. */
export const captureCases: CaptureCase[] = [
  { name: 'Core.getCommonSettings', call: http => Core.getCommonSettings(http) },
  { name: 'Core.getGlobalAlerts', call: http => Core.getGlobalAlerts(http, {}) },
  { name: 'Core.getAvailableLocales', call: http => Core.getAvailableLocales(http) },
  { name: 'Destiny2.getDestinyManifest', call: http => Destiny2.getDestinyManifest(http) },
  {
    name: 'Destiny2.getProfile',
    call: http =>
      Destiny2.getProfile(http, {
        destinyMembershipId: captureAccount.destinyMembershipId,
        membershipType: captureAccount.membershipType,
        components: allProfileComponents as any
      })
  },
  {
    name: 'Destiny2.getCharacter',
    call: http =>
      Destiny2.getCharacter(http, {
        destinyMembershipId: captureAccount.destinyMembershipId,
        membershipType: captureAccount.membershipType,
        characterId: captureAccount.characterId,
        components: ['Characters', 'CharacterProgressions', 'CharacterActivities', 'CharacterEquipment'] as any
      })
  },
  {
    name: 'Destiny2.getLinkedProfiles',
    call: http =>
      Destiny2.getLinkedProfiles(http, {
        membershipId: captureAccount.destinyMembershipId,
        membershipType: captureAccount.membershipType,
        getAllMemberships: true
      })
  },
  {
    name: 'Destiny2.getHistoricalStatsForAccount',
    call: http =>
      Destiny2.getHistoricalStatsForAccount(http, {
        destinyMembershipId: captureAccount.destinyMembershipId,
        membershipType: captureAccount.membershipType
      })
  },
  {
    name: 'Destiny2.getActivityHistory',
    call: http =>
      Destiny2.getActivityHistory(http, {
        destinyMembershipId: captureAccount.destinyMembershipId,
        membershipType: captureAccount.membershipType,
        characterId: captureAccount.characterId,
        count: 25
      })
  },
  { name: 'Destiny2.getPublicMilestones', call: http => Destiny2.getPublicMilestones(http) },
  {
    name: 'Destiny2.getDestinyEntityDefinition',
    call: http =>
      Destiny2.getDestinyEntityDefinition(http, {
        entityType: 'DestinyInventoryItemDefinition',
        hashIdentifier: 1363886209
      })
  },
  { name: 'Destiny2.getHistoricalStatsDefinition', call: http => Destiny2.getHistoricalStatsDefinition(http) },
  {
    name: 'User.getMembershipDataById',
    call: http =>
      User.getMembershipDataById(http, {
        membershipId: captureAccount.destinyMembershipId,
        membershipType: captureAccount.membershipType
      })
  },
  {
    name: 'User.searchByGlobalNamePost',
    call: http => User.searchByGlobalNamePost(http, { page: 0 }, { displayNamePrefix: 'Newo' })
  },
  { name: 'User.getAvailableThemes', call: http => User.getAvailableThemes(http) },
  { name: 'Trending.getTrendingCategories', call: http => Trending.getTrendingCategories(http) },
  { name: 'Content.getContentType', call: http => Content.getContentType(http, { type: 'News' }) },
  { name: 'GroupV2.getAvailableAvatars', call: http => GroupV2.getAvailableAvatars(http) },
  { name: 'GroupV2.getAvailableThemes', call: http => GroupV2.getAvailableThemes(http) },
  {
    name: 'GroupV2.getRecommendedGroups',
    call: http => RestrictedGroupV2.getRecommendedGroups(http, { createDateRange: 0, groupType: 1 })
  },
  { name: 'App.getApplicationApiUsage', call: http => App.getApplicationApiUsage(http, { applicationId: 1 }) }
];
