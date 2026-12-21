export type EndpointStatus = 'public' | 'scoped' | 'restricted' | 'preview' | 'obsolete' | 'disabled';

export interface EndpointMeta {
  status: EndpointStatus;
  scopes: readonly string[];
  throttleSeconds?: number;
  note?: string;
  evidence?: string;
}

/** Access requirements for every endpoint, keyed by `Service.functionName`. */
export const endpointMeta = {
  'App.getApplicationApiUsage': {
    status: 'scoped',
    scopes: ['ReadUserData'],
    evidence: 'live signed-in capture, 2026-12-21',
    note: 'Needs ReadUserData, but answered InsufficientPrivileges when signed in with the account that holds the application credentials, so something more is required.'
  },
  'App.getBungieApplications': {
    status: 'restricted',
    scopes: [],
    evidence: 'https://github.com/Bungie-net/api (operation description)',
    note: 'Lists Bungie-created applications; it has no use for a third-party client.'
  },
  'User.getBungieNetUserById': {
    status: 'public',
    scopes: []
  },
  'User.getSanitizedPlatformDisplayNames': {
    status: 'public',
    scopes: []
  },
  'User.getCredentialTypesForTargetAccount': {
    status: 'scoped',
    scopes: [],
    evidence: 'live capture of 11 accounts with an API key, 2026-12-21',
    note: 'The spec lists no scope, but Bungie answers WebAuthRequired to a call made with only an API key.'
  },
  'User.getAvailableThemes': {
    status: 'public',
    scopes: []
  },
  'User.getMembershipDataById': {
    status: 'public',
    scopes: []
  },
  'User.getMembershipDataForCurrentUser': {
    status: 'scoped',
    scopes: ['ReadBasicUserProfile']
  },
  'User.getMembershipFromHardLinkedCredential': {
    status: 'public',
    scopes: []
  },
  'User.searchByGlobalNamePrefix': {
    status: 'obsolete',
    scopes: []
  },
  'User.searchByGlobalNamePost': {
    status: 'public',
    scopes: []
  },
  'Content.getContentType': {
    status: 'public',
    scopes: []
  },
  'Content.getContentById': {
    status: 'public',
    scopes: []
  },
  'Content.getContentByTagAndType': {
    status: 'public',
    scopes: []
  },
  'Content.searchContentWithText': {
    status: 'public',
    scopes: []
  },
  'Content.searchContentByTagAndType': {
    status: 'public',
    scopes: []
  },
  'Content.searchHelpArticles': {
    status: 'public',
    scopes: []
  },
  'Content.rssNewsArticles': {
    status: 'public',
    scopes: []
  },
  'Forum.getTopicsPaged': {
    status: 'public',
    scopes: []
  },
  'Forum.getCoreTopicsPaged': {
    status: 'public',
    scopes: []
  },
  'Forum.getPostsThreadedPaged': {
    status: 'public',
    scopes: []
  },
  'Forum.getPostsThreadedPagedFromChild': {
    status: 'public',
    scopes: []
  },
  'Forum.getPostAndParent': {
    status: 'public',
    scopes: []
  },
  'Forum.getPostAndParentAwaitingApproval': {
    status: 'public',
    scopes: []
  },
  'Forum.getTopicForContent': {
    status: 'public',
    scopes: []
  },
  'Forum.getForumTagSuggestions': {
    status: 'public',
    scopes: []
  },
  'Forum.getPoll': {
    status: 'public',
    scopes: []
  },
  'Forum.getRecruitmentThreadSummaries': {
    status: 'disabled',
    scopes: [],
    evidence: 'live payload probe with an API key, 2026-12-21',
    note: 'Bungie answers SystemDisabled; the route is documented but switched off.'
  },
  'GroupV2.getAvailableAvatars': {
    status: 'public',
    scopes: []
  },
  'GroupV2.getAvailableThemes': {
    status: 'public',
    scopes: []
  },
  'GroupV2.getUserClanInviteSetting': {
    status: 'scoped',
    scopes: ['ReadUserData']
  },
  'GroupV2.getRecommendedGroups': {
    status: 'restricted',
    scopes: ['ReadGroups'],
    note: 'Needs ReadGroups, which the Bungie application portal does not offer to third-party applications.'
  },
  'GroupV2.groupSearch': {
    status: 'public',
    scopes: []
  },
  'GroupV2.getGroup': {
    status: 'public',
    scopes: []
  },
  'GroupV2.getGroupByName': {
    status: 'public',
    scopes: []
  },
  'GroupV2.getGroupByNameV2': {
    status: 'public',
    scopes: []
  },
  'GroupV2.getGroupOptionalConversations': {
    status: 'public',
    scopes: []
  },
  'GroupV2.editGroup': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.editClanBanner': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.editFounderOptions': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.addOptionalConversation': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.editOptionalConversation': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.getMembersOfGroup': {
    status: 'public',
    scopes: []
  },
  'GroupV2.getAdminsAndFounderOfGroup': {
    status: 'public',
    scopes: []
  },
  'GroupV2.editGroupMembership': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.kickMember': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.banMember': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.unbanMember': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.getBannedMembersOfGroup': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.getGroupEditHistory': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.abdicateFoundership': {
    status: 'scoped',
    scopes: [],
    evidence: 'operation description in the spec; not exercised live',
    note: 'The spec lists no scope, but the operation is founder-only, so it needs a signed-in user. Not called live because it writes.'
  },
  'GroupV2.getPendingMemberships': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.getInvitedIndividuals': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.approveAllPending': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.denyAllPending': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.approvePendingForList': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.approvePending': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.denyPendingForList': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.getGroupsForMember': {
    status: 'public',
    scopes: []
  },
  'GroupV2.recoverGroupForFounder': {
    status: 'scoped',
    scopes: [],
    evidence: 'operation description in the spec; not exercised live',
    note: 'The spec lists no scope, but the operation is founder-only, so it needs a signed-in user. Not called live because it writes.'
  },
  'GroupV2.getPotentialGroupsForMember': {
    status: 'public',
    scopes: []
  },
  'GroupV2.individualGroupInvite': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'GroupV2.individualGroupInviteCancel': {
    status: 'scoped',
    scopes: ['AdminGroups']
  },
  'Tokens.forceDropsRepair': {
    status: 'restricted',
    scopes: ['PartnerOfferGrant'],
    note: 'Needs PartnerOfferGrant, which the Bungie application portal does not offer to third-party applications.'
  },
  'Tokens.claimPartnerOffer': {
    status: 'restricted',
    scopes: ['PartnerOfferGrant'],
    note: 'Needs PartnerOfferGrant, which the Bungie application portal does not offer to third-party applications.'
  },
  'Tokens.applyMissingPartnerOffersWithoutClaim': {
    status: 'restricted',
    scopes: ['PartnerOfferGrant'],
    note: 'Needs PartnerOfferGrant, which the Bungie application portal does not offer to third-party applications.'
  },
  'Tokens.getPartnerOfferSkuHistory': {
    status: 'restricted',
    scopes: ['PartnerOfferGrant'],
    note: 'Needs PartnerOfferGrant, which the Bungie application portal does not offer to third-party applications.'
  },
  'Tokens.getPartnerRewardHistory': {
    status: 'restricted',
    scopes: ['PartnerOfferGrant'],
    note: 'Needs PartnerOfferGrant, which the Bungie application portal does not offer to third-party applications.'
  },
  'Tokens.getBungieRewardsForUser': {
    status: 'restricted',
    scopes: ['ReadAndApplyTokens'],
    note: 'Needs ReadAndApplyTokens, which the Bungie application portal does not offer to third-party applications.'
  },
  'Tokens.getBungieRewardsForPlatformUser': {
    status: 'restricted',
    scopes: ['ReadAndApplyTokens'],
    note: 'Needs ReadAndApplyTokens, which the Bungie application portal does not offer to third-party applications.'
  },
  'Tokens.getBungieRewardsList': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getDestinyManifest': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getDestinyEntityDefinition': {
    status: 'public',
    scopes: []
  },
  'Destiny2.searchDestinyPlayerByBungieName': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getLinkedProfiles': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getProfile': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getCharacter': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getClanWeeklyRewardState': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getClanBannerSource': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getItem': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getVendors': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getVendor': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getPublicVendors': {
    status: 'preview',
    scopes: []
  },
  'Destiny2.getCollectibleNodeDetails': {
    status: 'public',
    scopes: []
  },
  'Destiny2.transferItem': {
    status: 'scoped',
    scopes: ['MoveEquipDestinyItems'],
    throttleSeconds: 0.1
  },
  'Destiny2.pullFromPostmaster': {
    status: 'scoped',
    scopes: ['MoveEquipDestinyItems'],
    throttleSeconds: 0.1
  },
  'Destiny2.equipItem': {
    status: 'scoped',
    scopes: ['MoveEquipDestinyItems'],
    throttleSeconds: 0.1
  },
  'Destiny2.equipItems': {
    status: 'scoped',
    scopes: ['MoveEquipDestinyItems'],
    throttleSeconds: 0.1
  },
  'Destiny2.equipLoadout': {
    status: 'scoped',
    scopes: ['MoveEquipDestinyItems'],
    throttleSeconds: 1
  },
  'Destiny2.snapshotLoadout': {
    status: 'scoped',
    scopes: ['MoveEquipDestinyItems'],
    throttleSeconds: 1
  },
  'Destiny2.updateLoadoutIdentifiers': {
    status: 'scoped',
    scopes: ['MoveEquipDestinyItems'],
    throttleSeconds: 1
  },
  'Destiny2.clearLoadout': {
    status: 'scoped',
    scopes: ['MoveEquipDestinyItems'],
    throttleSeconds: 1
  },
  'Destiny2.setItemLockState': {
    status: 'scoped',
    scopes: ['MoveEquipDestinyItems'],
    throttleSeconds: 0.1
  },
  'Destiny2.setQuestTrackedState': {
    status: 'scoped',
    scopes: ['MoveEquipDestinyItems'],
    throttleSeconds: 1
  },
  'Destiny2.insertSocketPlug': {
    status: 'restricted',
    scopes: ['AdvancedWriteActions'],
    throttleSeconds: 0.5,
    evidence: 'https://github.com/Bungie-net/api#readme',
    note: 'Third-party apps cannot spend currencies on socket actions. Use insertSocketPlugFree.'
  },
  'Destiny2.insertSocketPlugFree': {
    status: 'preview',
    scopes: ['MoveEquipDestinyItems'],
    throttleSeconds: 0.5
  },
  'Destiny2.getPostGameCarnageReport': {
    status: 'public',
    scopes: []
  },
  'Destiny2.reportOffensivePostGameCarnageReportPlayer': {
    status: 'restricted',
    scopes: ['BnetWrite'],
    note: 'Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.'
  },
  'Destiny2.getHistoricalStatsDefinition': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getClanLeaderboards': {
    status: 'preview',
    scopes: []
  },
  'Destiny2.getClanAggregateStats': {
    status: 'preview',
    scopes: []
  },
  'Destiny2.getLeaderboards': {
    status: 'preview',
    scopes: []
  },
  'Destiny2.getLeaderboardsForCharacter': {
    status: 'preview',
    scopes: []
  },
  'Destiny2.searchDestinyEntities': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getHistoricalStats': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getHistoricalStatsForAccount': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getActivityHistory': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getUniqueWeaponHistory': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getDestinyAggregateActivityStats': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getPublicMilestoneContent': {
    status: 'public',
    scopes: []
  },
  'Destiny2.getPublicMilestones': {
    status: 'public',
    scopes: []
  },
  'Destiny2.awaInitializeRequest': {
    status: 'restricted',
    scopes: ['AdvancedWriteActions'],
    note: 'Needs AdvancedWriteActions, which the Bungie application portal does not offer to third-party applications.'
  },
  'Destiny2.awaProvideAuthorizationResult': {
    status: 'restricted',
    scopes: [],
    evidence: 'https://github.com/Bungie-net/api (operation description)',
    note: 'Called by the Bungie Destiny app to approve or reject an advanced write action, not by third-party clients.'
  },
  'Destiny2.awaGetActionToken': {
    status: 'restricted',
    scopes: ['AdvancedWriteActions'],
    note: 'Needs AdvancedWriteActions, which the Bungie application portal does not offer to third-party applications.'
  },
  'CommunityContent.getCommunityContent': {
    status: 'disabled',
    scopes: [],
    evidence: 'live probe with an API key, 2026-12-21',
    note: 'Bungie answers SystemDisabled; the route is documented but switched off.'
  },
  'Trending.getTrendingCategories': {
    status: 'public',
    scopes: []
  },
  'Trending.getTrendingCategory': {
    status: 'public',
    scopes: []
  },
  'Trending.getTrendingEntryDetail': {
    status: 'public',
    scopes: []
  },
  'Fireteam.getActivePrivateClanFireteamCount': {
    status: 'disabled',
    scopes: ['ReadGroups'],
    evidence: 'live probe with an API key, 2026-12-21',
    note: 'Bungie answers SystemDisabled; the route is documented but switched off.'
  },
  'Fireteam.getAvailableClanFireteams': {
    status: 'disabled',
    scopes: ['ReadGroups'],
    evidence: 'live probe with an API key, 2026-12-21',
    note: 'Bungie answers SystemDisabled; the route is documented but switched off.'
  },
  'Fireteam.searchPublicAvailableClanFireteams': {
    status: 'disabled',
    scopes: ['ReadGroups'],
    evidence: 'live probe with an API key, 2026-12-21',
    note: 'Bungie answers SystemDisabled; the route is documented but switched off.'
  },
  'Fireteam.getMyClanFireteams': {
    status: 'restricted',
    scopes: ['ReadGroups'],
    note: 'Needs ReadGroups, which the Bungie application portal does not offer to third-party applications.'
  },
  'Fireteam.getClanFireteam': {
    status: 'restricted',
    scopes: ['ReadGroups'],
    note: 'Needs ReadGroups, which the Bungie application portal does not offer to third-party applications.'
  },
  'Social.getFriendList': {
    status: 'scoped',
    scopes: ['ReadUserData']
  },
  'Social.getFriendRequestList': {
    status: 'scoped',
    scopes: ['ReadUserData']
  },
  'Social.issueFriendRequest': {
    status: 'restricted',
    scopes: ['BnetWrite'],
    note: 'Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.'
  },
  'Social.acceptFriendRequest': {
    status: 'restricted',
    scopes: ['BnetWrite'],
    note: 'Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.'
  },
  'Social.declineFriendRequest': {
    status: 'restricted',
    scopes: ['BnetWrite'],
    note: 'Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.'
  },
  'Social.removeFriend': {
    status: 'restricted',
    scopes: ['BnetWrite'],
    note: 'Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.'
  },
  'Social.removeFriendRequest': {
    status: 'restricted',
    scopes: ['BnetWrite'],
    note: 'Needs BnetWrite, which the Bungie application portal does not offer to third-party applications.'
  },
  'Social.getPlatformFriendList': {
    status: 'public',
    scopes: []
  },
  'Core.getAvailableLocales': {
    status: 'public',
    scopes: []
  },
  'Core.getCommonSettings': {
    status: 'public',
    scopes: []
  },
  'Core.getUserSystemOverrides': {
    status: 'public',
    scopes: []
  },
  'Core.getGlobalAlerts': {
    status: 'public',
    scopes: []
  }
} as const satisfies Record<string, EndpointMeta>;
