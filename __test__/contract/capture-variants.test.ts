import * as dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import * as Content from '../../src/endpoints/Content';
import * as Core from '../../src/endpoints/Core';
import * as Destiny2 from '../../src/endpoints/Destiny2';
import * as Forum from '../../src/endpoints/Forum';
import * as GroupV2 from '../../src/endpoints/GroupV2';
import * as Tokens from '../../src/endpoints/Tokens';
import * as Trending from '../../src/endpoints/Trending';
import * as User from '../../src/endpoints/User';
import { CaseRecorder, VariantOutcome } from './capture-recorder';
import { fixturesDir } from './fixtures';

/**
 * Not a test: `npm run capture:variants` calls the public read-only endpoints in many ways, with ids discovered through
 * the API itself (accounts found by name search, their characters, activities, items, clans, forum topics), and saves
 * every successful response under __fixtures__/variants/<endpoint>/ for the contract suite. Anything that writes is
 * absent on purpose, including the two GroupV2 endpoints the spec leaves unscoped but which change a clan.
 */
dotenv.config();

const recorder = new CaseRecorder({
  apiKey: process.env.BUNGIE_API_KEY,
  userAgent: 'bungie-net-core-variant-capture'
});
const directory = path.join(fixturesDir, 'variants');
const outcomes: VariantOutcome[] = [];
const rec = (name: string, label: string, call: (http: any) => Promise<unknown>) =>
  recorder.record(name, label, call, directory, outcomes);

const accountCount = 14;
const profileGroups: string[][] = [
  ['Profiles'],
  ['ProfileInventories', 'ProfileCurrencies', 'PlatformSilver'],
  ['ProfileProgression', 'Metrics', 'StringVariables'],
  ['Characters', 'CharacterEquipment'],
  ['CharacterInventories', 'CharacterLoadouts', 'Transitory'],
  ['CharacterProgressions', 'CharacterActivities', 'CharacterRenderData'],
  ['Kiosks', 'CurrencyLookups', 'PlugSets'],
  ['PresentationNodes', 'Collectibles', 'Records', 'Craftables', 'SocialCommendations'],
  ['ItemInstances', 'ItemObjectives', 'ItemPerks', 'ItemCommonData'],
  ['ItemSockets', 'ItemReusablePlugs', 'ItemPlugStates', 'ItemPlugObjectives'],
  ['ItemStats', 'ItemTalentGrids', 'ItemRenderData']
];
const activityModes = [0, 2, 3, 4, 5, 7, 10, 16, 19, 63, 82];
const statGroups: number[][] = [[], [1], [1, 2, 3]];

it('captures variants', async () => {
  // Accounts, found through the public name search.
  const accounts: { type: any; id: string; bungieId: string }[] = [];
  for (const prefix of [
    'Guardian',
    'Titan',
    'Hunter',
    'Warlock',
    'Newo',
    'Ghost',
    'Shadow',
    'Light',
    'Void',
    'Solar'
  ]) {
    for (const page of [0, 1]) {
      const found = await rec('User.searchByGlobalNamePost', `${prefix}-${page}`, http =>
        User.searchByGlobalNamePost(http, { page }, { displayNamePrefix: prefix })
      );
      for (const result of found?.Response?.searchResults ?? []) {
        const membership = result.destinyMemberships?.[0];
        if (membership && !accounts.some(a => a.id === membership.membershipId)) {
          accounts.push({
            type: membership.membershipType,
            id: membership.membershipId,
            bungieId: result.bungieNetMembershipId
          });
        }
      }
    }
  }

  const activityIds = new Set<string>();
  const instanceIds: { account: (typeof accounts)[number]; id: string }[] = [];
  const groupIds = new Set<string>();

  for (const [index, account] of accounts.slice(0, accountCount).entries()) {
    const tag = `a${index}`;
    const base = { destinyMembershipId: account.id, membershipType: account.type };
    for (const all of [true, false]) {
      await rec('Destiny2.getLinkedProfiles', `${tag}-all${all}`, http =>
        Destiny2.getLinkedProfiles(http, {
          membershipId: account.id,
          membershipType: account.type,
          getAllMemberships: all
        })
      );
    }

    let characterIds: string[] = [];
    for (const [g, components] of profileGroups.entries()) {
      const profile = await rec('Destiny2.getProfile', `${tag}-g${g}`, http =>
        Destiny2.getProfile(http, { ...base, components: components as any })
      );
      if (g === 3 && profile?.Response?.characters?.data) {
        characterIds = Object.keys(profile.Response.characters.data);
        for (const character of Object.values<any>(profile.Response.characterEquipment?.data ?? {})) {
          for (const item of (character.items ?? []).slice(0, 2))
            if (item.itemInstanceId) instanceIds.push({ account, id: item.itemInstanceId });
        }
      }
    }

    for (const characterId of characterIds.slice(0, 2)) {
      const c = `${tag}-${characterId.slice(-4)}`;
      const withCharacter = { ...base, characterId };
      for (const [g, components] of [
        ['Characters'],
        ['CharacterInventories', 'CharacterActivities'],
        ['CharacterProgressions', 'CharacterRenderData', 'CharacterEquipment', 'Kiosks']
      ].entries()) {
        await rec('Destiny2.getCharacter', `${c}-g${g}`, http =>
          Destiny2.getCharacter(http, { ...withCharacter, components: components as any })
        );
      }
      for (const mode of activityModes) {
        const history = await rec('Destiny2.getActivityHistory', `${c}-m${mode}`, http =>
          Destiny2.getActivityHistory(http, { ...withCharacter, mode: mode as any, count: 10, page: 0 })
        );
        for (const activity of (history?.Response?.activities ?? []).slice(0, 1))
          activityIds.add(activity.activityDetails.instanceId);
      }
      await rec('Destiny2.getActivityHistory', `${c}-page1`, http =>
        Destiny2.getActivityHistory(http, { ...withCharacter, count: 25, page: 1 })
      );
      for (const [g, groups] of statGroups.entries()) {
        for (const modes of [[], [4], [5, 7]]) {
          await rec('Destiny2.getHistoricalStats', `${c}-g${g}-m${modes.join('_')}`, http =>
            Destiny2.getHistoricalStats(http, { ...withCharacter, groups: groups as any, modes: modes as any })
          );
        }
      }
      await rec('Destiny2.getUniqueWeaponHistory', c, http => Destiny2.getUniqueWeaponHistory(http, withCharacter));
      await rec('Destiny2.getDestinyAggregateActivityStats', c, http =>
        Destiny2.getDestinyAggregateActivityStats(http, withCharacter)
      );
    }
    for (const [g, groups] of statGroups.entries()) {
      await rec('Destiny2.getHistoricalStatsForAccount', `${tag}-g${g}`, http =>
        Destiny2.getHistoricalStatsForAccount(http, { ...base, groups: groups as any })
      );
    }

    await rec('User.getMembershipDataById', tag, http =>
      User.getMembershipDataById(http, { membershipId: account.id, membershipType: account.type })
    );
    if (account.bungieId) {
      await rec('User.getBungieNetUserById', tag, http => User.getBungieNetUserById(http, { id: account.bungieId }));
      await rec('User.getSanitizedPlatformDisplayNames', tag, http =>
        User.getSanitizedPlatformDisplayNames(http, { membershipId: account.bungieId })
      );
      await rec('User.getCredentialTypesForTargetAccount', tag, http =>
        User.getCredentialTypesForTargetAccount(http, { membershipId: account.bungieId })
      );
    }

    for (const filter of [0, 1, 2]) {
      const memberOf = await rec('GroupV2.getGroupsForMember', `${tag}-f${filter}`, http =>
        GroupV2.getGroupsForMember(http, {
          filter: filter as any,
          groupType: 1,
          membershipId: account.id,
          membershipType: account.type
        })
      );
      for (const result of memberOf?.Response?.results ?? []) groupIds.add(result.group.groupId);
    }
    for (const filter of [1, 2]) {
      await rec('GroupV2.getPotentialGroupsForMember', `${tag}-f${filter}`, http =>
        GroupV2.getPotentialGroupsForMember(http, {
          filter: filter as any,
          groupType: 1,
          membershipId: account.id,
          membershipType: account.type
        })
      );
    }
  }

  // Items, activities, and clans found along the way.
  for (const [index, { account, id }] of instanceIds.slice(0, 20).entries()) {
    for (const [g, components] of [
      ['ItemCommonData', 'ItemInstances'],
      [
        'ItemStats',
        'ItemSockets',
        'ItemPerks',
        'ItemObjectives',
        'ItemReusablePlugs',
        'ItemPlugStates',
        'ItemPlugObjectives',
        'ItemTalentGrids',
        'ItemRenderData'
      ]
    ].entries()) {
      await rec('Destiny2.getItem', `i${index}-g${g}`, http =>
        Destiny2.getItem(http, {
          destinyMembershipId: account.id,
          membershipType: account.type,
          itemInstanceId: id,
          components: components as any
        })
      );
    }
  }
  for (const activityId of [...activityIds].slice(0, 60)) {
    await rec('Destiny2.getPostGameCarnageReport', activityId, http =>
      Destiny2.getPostGameCarnageReport(http, { activityId })
    );
  }
  for (const groupId of [...groupIds].slice(0, 10)) {
    await rec('GroupV2.getGroup', groupId, http => GroupV2.getGroup(http, { groupId }));
    for (const currentpage of [1, 2]) {
      await rec('GroupV2.getMembersOfGroup', `${groupId}-p${currentpage}`, http =>
        GroupV2.getMembersOfGroup(http, { groupId, currentpage })
      );
    }
    await rec('GroupV2.getAdminsAndFounderOfGroup', groupId, http =>
      GroupV2.getAdminsAndFounderOfGroup(http, { groupId, currentpage: 1 })
    );
    await rec('GroupV2.getGroupOptionalConversations', groupId, http =>
      GroupV2.getGroupOptionalConversations(http, { groupId })
    );
    await rec('Destiny2.getClanWeeklyRewardState', groupId, http =>
      Destiny2.getClanWeeklyRewardState(http, { groupId })
    );
    for (const modes of [undefined, '4', '5']) {
      await rec('Destiny2.getClanAggregateStats', `${groupId}-m${modes}`, http =>
        Destiny2.getClanAggregateStats(http, { groupId, modes })
      );
      await rec('Destiny2.getClanLeaderboards', `${groupId}-m${modes}`, http =>
        Destiny2.getClanLeaderboards(http, { groupId, modes, maxtop: 5 })
      );
    }
  }
  for (const [index, name] of ['raid', 'destiny', 'a', 'the', 'xx'].entries()) {
    for (const sortBy of [0, 1, 2, 3]) {
      await rec('GroupV2.groupSearch', `${index}-s${sortBy}`, http =>
        GroupV2.groupSearch(http, {
          name,
          groupType: 0,
          creationDate: 0,
          sortBy,
          groupMemberCountFilter: 0,
          localeFilter: 'en',
          tagText: '',
          itemsPerPage: 10,
          currentPage: 1,
          requestContinuationToken: ''
        } as any)
      );
    }
    await rec('GroupV2.getGroupByName', String(index), http =>
      GroupV2.getGroupByName(http, { groupName: name, groupType: 1 })
    );
    await rec('GroupV2.getGroupByNameV2', String(index), http =>
      GroupV2.getGroupByNameV2(http, { groupName: name, groupType: 1 })
    );
  }
  await rec('GroupV2.getAvailableAvatars', 'all', http => GroupV2.getAvailableAvatars(http));
  await rec('GroupV2.getAvailableThemes', 'all', http => GroupV2.getAvailableThemes(http));
  await rec('User.getAvailableThemes', 'all', http => User.getAvailableThemes(http));

  // Site-wide data.
  for (const includestreaming of [true, false])
    await rec('Core.getGlobalAlerts', String(includestreaming), http =>
      Core.getGlobalAlerts(http, { includestreaming })
    );
  await rec('Core.getAvailableLocales', 'all', http => Core.getAvailableLocales(http));
  await rec('Core.getCommonSettings', 'all', http => Core.getCommonSettings(http));
  await rec('Core.getUserSystemOverrides', 'all', http => Core.getUserSystemOverrides(http));
  await rec('Tokens.getBungieRewardsList', 'all', http => Tokens.getBungieRewardsList(http));
  await rec('Destiny2.getDestinyManifest', 'all', http => Destiny2.getDestinyManifest(http));
  await rec('Destiny2.getHistoricalStatsDefinition', 'all', http => Destiny2.getHistoricalStatsDefinition(http));
  await rec('Destiny2.getClanBannerSource', 'all', http => Destiny2.getClanBannerSource(http));
  const milestones = await rec('Destiny2.getPublicMilestones', 'all', http => Destiny2.getPublicMilestones(http));
  for (const milestoneHash of Object.keys(milestones?.Response ?? {}).slice(0, 8)) {
    await rec('Destiny2.getPublicMilestoneContent', milestoneHash, http =>
      Destiny2.getPublicMilestoneContent(http, { milestoneHash: Number(milestoneHash) })
    );
  }
  for (const [g, components] of [
    ['Vendors'],
    ['Vendors', 'VendorCategories', 'VendorSales', 'ItemCommonData', 'ItemStats', 'ItemSockets']
  ].entries()) {
    await rec('Destiny2.getPublicVendors', `g${g}`, http =>
      Destiny2.getPublicVendors(http, { components: components as any })
    );
  }
  for (const searchTerm of ['gjallarhorn', 'whisper', 'cabal']) {
    for (const page of [0, 1]) {
      await rec('Destiny2.searchDestinyEntities', `${searchTerm}-${page}`, http =>
        Destiny2.searchDestinyEntities(http, { searchTerm, type: 'DestinyInventoryItemDefinition', page })
      );
    }
  }
  const manifestDir = path.join(fixturesDir, 'manifest');
  const tables = fs.existsSync(manifestDir)
    ? fs.readdirSync(manifestDir).filter(f => f !== '_manifest.json' && f.startsWith('Destiny'))
    : [];
  for (const file of tables.slice(0, 40)) {
    const table = file.replace('.json', '');
    const hashes = Object.keys(JSON.parse(fs.readFileSync(path.join(manifestDir, file), 'utf8'))).slice(0, 2);
    for (const hash of hashes) {
      await rec('Destiny2.getDestinyEntityDefinition', `${table}-${hash}`, http =>
        Destiny2.getDestinyEntityDefinition(http, { entityType: table as any, hashIdentifier: Number(hash) })
      );
    }
  }

  // Content, forums, trending.
  for (const type of ['News', 'Article', 'ContentSet', 'HelpArticle'])
    await rec('Content.getContentType', type, http => Content.getContentType(http, { type }));
  for (const [tag, type] of [
    ['news', 'News'],
    ['updates', 'News'],
    ['help', 'HelpArticle']
  ]) {
    const found = await rec('Content.searchContentByTagAndType', `${tag}-${type}`, http =>
      Content.searchContentByTagAndType(http, { tag, type, locale: 'en', currentpage: 1, itemsperpage: 5 })
    );
    await rec('Content.getContentByTagAndType', `${tag}-${type}`, http =>
      Content.getContentByTagAndType(http, { tag, type, locale: 'en' })
    );
    const first = found?.Response?.results?.[0]?.contentId;
    if (first)
      await rec('Content.getContentById', first, http =>
        Content.getContentById(http, { id: String(first), locale: 'en' })
      );
  }
  for (const searchtext of ['raid', 'season'])
    await rec('Content.searchContentWithText', searchtext, http =>
      Content.searchContentWithText(http, { locale: 'en', searchtext, currentpage: 1 })
    );
  await rec('Content.searchHelpArticles', 'login', http =>
    Content.searchHelpArticles(http, { searchtext: 'login', size: '10' })
  );
  for (const includebody of [true, false])
    await rec('Content.rssNewsArticles', String(includebody), http =>
      Content.rssNewsArticles(http, { pageToken: '0', includebody })
    );

  const topicIds = new Set<string>();
  for (const categoryFilter of [0, 1, 2, 32, 64]) {
    for (const sort of [0, 3]) {
      const topics = await rec('Forum.getTopicsPaged', `c${categoryFilter}-s${sort}`, http =>
        Forum.getTopicsPaged(http, {
          categoryFilter: categoryFilter as any,
          sort: sort as any,
          quickDate: 0 as any,
          page: 0,
          pageSize: 10,
          group: ''
        } as any)
      );
      for (const topic of (topics?.Response?.results ?? []).slice(0, 2)) topicIds.add(topic.postId);
      await rec('Forum.getCoreTopicsPaged', `c${categoryFilter}-s${sort}`, http =>
        Forum.getCoreTopicsPaged(http, {
          categoryFilter: categoryFilter as any,
          sort: sort as any,
          quickDate: 0 as any,
          page: 0
        })
      );
    }
  }
  for (const id of [...topicIds].slice(0, 10)) {
    for (const sortMode of [0, 1]) {
      await rec('Forum.getPostsThreadedPaged', `${id}-s${sortMode}`, http =>
        Forum.getPostsThreadedPaged(http, {
          parentPostId: id,
          page: 0,
          pageSize: 10,
          replySize: 5,
          getParentPost: true,
          rootThreadMode: false,
          sortMode: sortMode as any
        })
      );
    }
    await rec('Forum.getPostAndParent', id, http => Forum.getPostAndParent(http, { childPostId: id }));
  }
  for (const partialtag of ['d', 'raid'])
    await rec('Forum.getForumTagSuggestions', partialtag, http => Forum.getForumTagSuggestions(http, { partialtag }));

  const categories = await rec('Trending.getTrendingCategories', 'all', http => Trending.getTrendingCategories(http));
  for (const category of (categories?.Response?.categories ?? []).slice(0, 4)) {
    for (const pageNumber of [1, 2]) {
      const page = await rec('Trending.getTrendingCategory', `${category.categoryId}-${pageNumber}`, http =>
        Trending.getTrendingCategory(http, { categoryId: category.categoryId, pageNumber })
      );
      const entry = page?.Response?.results?.[0];
      if (entry && pageNumber === 1) {
        await rec('Trending.getTrendingEntryDetail', `${category.categoryId}`, http =>
          Trending.getTrendingEntryDetail(http, { identifier: entry.identifier, trendingEntryType: entry.entityType })
        );
      }
    }
  }

  recorder.write(path.join(directory, 'observed.json'), JSON.stringify(outcomes, null, 2));
  console.log(
    `${outcomes.length} calls, ${outcomes.filter(o => o.errorCode === 1).length} succeeded, ${
      accounts.length
    } accounts found`
  );
}, 3_600_000);
