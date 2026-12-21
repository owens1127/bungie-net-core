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
    scopes: ['ReadUserData']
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
    status: 'public',
    scopes: []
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
    status: 'scoped',
    scopes: ['ReadGroups']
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
    status: 'public',
    scopes: []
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
    status: 'public',
    scopes: []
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
    note: 'Requires PartnerOfferGrant, which Bungie reserves for itself and partners.'
  },
  'Tokens.claimPartnerOffer': {
    status: 'restricted',
    scopes: ['PartnerOfferGrant'],
    note: 'Requires PartnerOfferGrant, which Bungie reserves for itself and partners.'
  },
  'Tokens.applyMissingPartnerOffersWithoutClaim': {
    status: 'restricted',
    scopes: ['PartnerOfferGrant'],
    note: 'Requires PartnerOfferGrant, which Bungie reserves for itself and partners.'
  },
  'Tokens.getPartnerOfferSkuHistory': {
    status: 'restricted',
    scopes: ['PartnerOfferGrant'],
    note: 'Requires PartnerOfferGrant, which Bungie reserves for itself and partners.'
  },
  'Tokens.getPartnerRewardHistory': {
    status: 'restricted',
    scopes: ['PartnerOfferGrant'],
    note: 'Requires PartnerOfferGrant, which Bungie reserves for itself and partners.'
  },
  'Tokens.getBungieRewardsForUser': {
    status: 'scoped',
    scopes: ['ReadAndApplyTokens'],
    note: 'It is not documented how an ordinary application is granted this scope.'
  },
  'Tokens.getBungieRewardsForPlatformUser': {
    status: 'scoped',
    scopes: ['ReadAndApplyTokens'],
    note: 'It is not documented how an ordinary application is granted this scope.'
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
    note: 'Requires BnetWrite, which Bungie reserves for itself and partners.'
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
    status: 'scoped',
    scopes: ['AdvancedWriteActions'],
    note: 'It is not documented how an ordinary application is granted this scope.'
  },
  'Destiny2.awaProvideAuthorizationResult': {
    status: 'restricted',
    scopes: [],
    evidence: 'https://github.com/Bungie-net/api (operation description)',
    note: 'Called by the Bungie Destiny app to approve or reject an advanced write action, not by third-party clients.'
  },
  'Destiny2.awaGetActionToken': {
    status: 'scoped',
    scopes: ['AdvancedWriteActions'],
    note: 'It is not documented how an ordinary application is granted this scope.'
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
    status: 'scoped',
    scopes: ['ReadGroups']
  },
  'Fireteam.getClanFireteam': {
    status: 'scoped',
    scopes: ['ReadGroups']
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
    note: 'Requires BnetWrite, which Bungie reserves for itself and partners.'
  },
  'Social.acceptFriendRequest': {
    status: 'restricted',
    scopes: ['BnetWrite'],
    note: 'Requires BnetWrite, which Bungie reserves for itself and partners.'
  },
  'Social.declineFriendRequest': {
    status: 'restricted',
    scopes: ['BnetWrite'],
    note: 'Requires BnetWrite, which Bungie reserves for itself and partners.'
  },
  'Social.removeFriend': {
    status: 'restricted',
    scopes: ['BnetWrite'],
    note: 'Requires BnetWrite, which Bungie reserves for itself and partners.'
  },
  'Social.removeFriendRequest': {
    status: 'restricted',
    scopes: ['BnetWrite'],
    note: 'Requires BnetWrite, which Bungie reserves for itself and partners.'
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
