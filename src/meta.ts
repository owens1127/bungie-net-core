export type EndpointStatus = 'public' | 'scoped' | 'restricted' | 'preview' | 'obsolete' | 'disabled' | 'undocumented';

export type ObservedAccess =
  | 'user-auth'
  | 'signed-in'
  | 'web-session'
  | 'key-only'
  | 'restricted'
  | 'retired'
  | 'broken'
  | 'unknown';

export interface EndpointMeta {
  status: EndpointStatus;
  scopes: readonly string[];
  throttleSeconds?: number;
  note?: string;
  evidence?: string;
  /** Only for undocumented endpoints: what a probe with only an API key saw. */
  access?: ObservedAccess;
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
  },
  'Undocumented.Activity.captureActivity': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.followTag': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.followUser': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getApplicationActivityForUser': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getDestinyItemActivities': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getEntitiesFollowedByCurrentUserV2': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getEntitiesFollowedByUserV2': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getFollowersOfTag': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getFollowersOfUser': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getForumActivityForUser': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getForumActivityForUserV2': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getLikeAndShareActivityForUser': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getLikeAndShareActivityForUserV2': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getLikeShareAndForumActivityForUser': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.getUsersFollowedByCurrentUser': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.logProductBuyButtonActivity': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.unfollowTag': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Activity.unfollowUser': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.adminUserSearch': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.bulkEditPost': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getAdminHistory': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getAssignedReports': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getAutoTriggerFromId': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getDisciplinedReportsForMember': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getGiftSubscriptionBountyHistory': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getPendingReportCount': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getPostRevisionHistory': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getRecentDisciplineAndFlagHistoryForMember': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getReportFromId': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getResolvedReports': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getTokenDetails': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Answered as restricted.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getUserBanState': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getUserPostHistory': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.getUserWebClientIpHistory': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.globallyIgnoreItem': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.grantGiftSubscription': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.overrideBanOnUser': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.overrideFireteamBanOnUser': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.overrideGlobalIgnore': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.overrideGroupWallBanOnUser': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.overrideMsgBanOnUser': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.overturnReport': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.resolveReport': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.returnAssignedReports': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Admin.sendReportEmail': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.appCloudDump': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.applicationSearch': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.changeApiKeyStatus': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.createApiKey': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.createApplication': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.editApplication': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.getAccessTokensFromCode': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.getAccessTokensFromRefreshToken': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.getApplication': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.getApplicationApiKeys': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.getApplicationByApiKeyId': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.getApplicationDeviceTypeByApiKey': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.getAuthorizationForUserAndApplication': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.getAuthorizations': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.getOAuthClientCredentialToken': {
    status: 'undocumented',
    scopes: [],
    access: 'unknown',
    note: 'No usable answer was observed.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.getOAuthTokens': {
    status: 'undocumented',
    scopes: [],
    access: 'unknown',
    note: 'No usable answer was observed.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.privateApplicationSearch': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.App.revokeAuthorization': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CommunityContent.alterApprovalState': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CommunityContent.editContent': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CommunityContent.getApprovalQueue': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CommunityContent.submitContent': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CompanionPermission.getDirectAcls': {
    status: 'undocumented',
    scopes: [],
    access: 'broken',
    note: 'Bungie answers with an error for every call.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CompanionPermission.getFireteamPermission': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CompanionPermission.getGroupPermission': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CompanionPermission.getPermission': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Content.getNews': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CrossSave.clearCrossSavePairing': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CrossSave.getCrossSavePairValidationStatus': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CrossSave.getCrossSavePairingStatus': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CrossSave.getCrossSaveUnpairValidationStatus': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.CrossSave.setCrossSavePairing': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.claimSeasonPassReward': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.copyCharactersInPreview': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.getActivityBlob': {
    status: 'undocumented',
    scopes: [],
    access: 'unknown',
    note: 'No usable answer was observed.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.getArmoryItems': {
    status: 'undocumented',
    scopes: [],
    access: 'broken',
    note: 'Bungie answers with an error for every call.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.getDestinyLiveTileContentItems': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.getLeaderboardsForPsn': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.getOriginalProfileSummaryForMembershipType': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.getProfileInternal': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.getTriumphsDiscountThrowaway': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.getTriumphsThrowaway': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.queryUnlocks': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Destiny2.searchDestinyPlayer': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Explore.getExploreSections': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.ExternalSocial.getAggregatedSocialFeed': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Fireteam.closeFireteam': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Fireteam.createClanFireteam': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Fireteam.editClanFireteam': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Fireteam.individualInviteToDestiny2Fireteam': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Fireteam.inviteToDestiny2Fireteam': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Fireteam.joinClanFireteam': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Fireteam.joinClanFireteamAsAlternate': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Fireteam.kickFromClanFireteam': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Fireteam.leaveClanFireteam': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Fireteam.reopenFireteam': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.activateLobby': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.activateLobbyForNewListingId': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.applyToListing': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.bulkGetListingStatus': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.fireteamFinderNetworkSessionInvite': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.getApplication': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.getCharacterActivityAccess': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.getListing': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.getListingApplications': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.getLobby': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.getLobbyOffers': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.getOffer': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.getPlayerApplications': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.getPlayerLobbies': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.getPlayerOffers': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.hostLobby': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.joinLobby': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.kickPlayer': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.leaveApplication': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.leaveLobby': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.respondToApplication': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.respondToAuthentication': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.respondToOffer': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.searchListingsByClan': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.searchListingsByFilters': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.FireteamFinder.updateLobbySettings': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.approveFireteamThread': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.changeLockState': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.changePinState': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.createContentComment': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.createPost': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.deletePost': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.editPost': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.getForumTagCountEstimate': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.getPopularTags': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.joinFireteamThread': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.kickBanFireteamApplicant': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.leaveFireteamThread': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.markReplyAsAnswer': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.moderateGroupPost': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.moderatePost': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.moderateTag': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.pollVote': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.ratePost': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.unmarkReplyAsAnswer': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Forum.verifyCreatePostAvailability': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.GroupV2.createGroup': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.GroupV2.requestGroupMembership': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.GroupV2.rescindGroupMembership': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.GroupV2.setUserClanInviteSetting': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Ignore.flagItem': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Ignore.getIgnoreStatusForPost': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Ignore.getIgnoreStatusForUser': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Ignore.getIgnoresForUser': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Ignore.getReportContext': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Ignore.globalIgnoreImportsAvailable': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Ignore.ignoreItem': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Ignore.importToGlobal': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Ignore.manageIgnoresForUser': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Ignore.myLastReport': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Ignore.unignoreItem': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.JSONP.getCurrentUser': {
    status: 'undocumented',
    scopes: [],
    access: 'unknown',
    note: 'No usable answer was observed.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.checkGroupConversationReadState': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.createConversation': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.createConversationV2': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getAllianceInvitedToJoinInvitations': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getAllianceJoinInvitations': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getConversationById': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getConversationByIdV2': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getConversationThreadV2': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getConversationThreadV3': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getConversationWithMemberId': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getConversationWithMemberIdV2': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getConversationsV2': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getConversationsV3': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getConversationsV5': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getGroupConversations': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getGroupConversationsV2': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getInvitationDetails': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getTotalConversationCount': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getUnreadConversationCountV2': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getUnreadConversationCountV4': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.getUnreadGroupConversationCount': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.leaveConversation': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.moderateGroupWall': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.reviewAllInvitations': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.reviewInvitation': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.reviewInvitationDirect': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.reviewInvitations': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.saveMessageV2': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.saveMessageV3': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.saveMessageV4': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.setUserNotifyPreferenceForConversation': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.updateConversationLastViewedTimestamp': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Message.userIsTyping': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Notification.getRealTimeEvents': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Notification.getRecentNotificationCount': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Notification.getRecentNotifications': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Notification.resetNotification': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Notification.sendTestPushNotification': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.PnP.bulkUpdatePermissionsForChild': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.PnP.bulkUpdatePreferencesForChild': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.PnP.generateKwsVerificationUrl': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.PnP.getEncodedInviteUrlSequence': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.PnP.getPlayerContext': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.PnP.getPlayerContextWithEncodedMembershipId': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.PnP.kwsWebhook': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.PnP.sendVerificationEmail': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.PnP.setParentOrGuardianAsAssignedForChild': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.PnP.setParentOrGuardianAsPendingForChild': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.PnP.unassignParentOrGuardianFromChild': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Recaptcha.verify': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Renderer.contentItemRenderableById': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Renderer.contentItemRenderableByTagAndType': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Renderer.crossSaveUserData': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Renderer.destiny2Entitlements': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Renderer.seasonsUserData': {
    status: 'undocumented',
    scopes: [],
    access: 'broken',
    note: 'Bungie answers with an error for every call.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Renderer.serverLog': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Social.bungieFriendNetworkSessionInvite': {
    status: 'undocumented',
    scopes: [],
    access: 'broken',
    note: 'Bungie answers with an error for every call.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.applyOfferToCurrentMembership': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.applyVeteranRewards': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.breakBond': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.claimAndApplyOnToken': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.claimDigitalBungieReward': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.claimToken': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.consumeMarketplacePlatformCodeOffer': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.emailBungieReward': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.encryptSurveyVariables': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.eververseCashoutInfo': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.eververseChangePurchaseHistory': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.eververseSilverBalance': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.eververseVendorPurchaseHistory': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.getCohortConfig': {
    status: 'undocumented',
    scopes: [],
    access: 'broken',
    note: 'Bungie answers with an error for every call.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.getCurrentUserOfferHistory': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.getCurrentUserThrottleState': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.getRAFEligibility': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.getRAFQuestProgress': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.getUserOfferHistory': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied to OAuth applications, and a signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.getVeteranRewardStatus': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.marketplacePlatformCodeOfferHistory': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.rAFClaimAsNewPlayer': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.rAFGenerateReferralCode': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.rAFGetNewPlayerBondDetails': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.rAFGetVeteranBondDetails': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.updateNewPlayerBondState': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.Tokens.verifyAge': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.addPhoneNumber': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.changeBungieName': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.checkPhoneValidation': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.closeAllCompanionSessions': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.createEmailUser': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.createUser': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.decodeInviteToken': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.editBirthdayAndCountry': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.editBirthdayOrCountryAdmin': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.editSuccessMessageFlags': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.generateKwsAdultVerificationUrl': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getAvailableAvatars': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getAvailableAvatarsAdmin': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getBlizzardToSteamDestinyMigrationStatus': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getCountsForCurrentUser': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getCredentialTypesForAccount': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getCurrentBungieNetUser': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getCurrentUser': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getCurrentUserAuthContextState': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getForumUser': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getMarathonFriendInviteUrls': {
    status: 'undocumented',
    scopes: [],
    access: 'broken',
    note: 'Bungie answers with an error for every call.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getMobileAppPairingsUncached': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getNotificationSettings': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getSmsValidationStatus': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getSubscriptionStatusForCurrentUser': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.getUserBirthdayAndCountryAdmin': {
    status: 'undocumented',
    scopes: [],
    access: 'signed-in',
    note: 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.initiateBlizzardToSteamDestinyMigration': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.linkOverride': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.nameChangesAvailable': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.registerMobileAppPair': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.removeBirthdayAndCountryAdmin': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.removePhoneNumber': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.revalidateEmail': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.searchUsers': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.searchUsersPagedV2': {
    status: 'undocumented',
    scopes: [],
    access: 'retired',
    note: 'Bungie answers that this route is retired.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.sendPhoneVerificationMessage': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.setAcknowledged': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.unregisterMobileAppPair': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.unsubscribeEmail': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.updateDestinyEmblemAvatar': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.updateNotificationSetting': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.updateStateInfoForMobileAppPair': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.updateUser': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.updateUserAdmin': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.updateUserAttributes': {
    status: 'undocumented',
    scopes: [],
    access: 'user-auth',
    note: 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.validateBungieName': {
    status: 'undocumented',
    scopes: [],
    access: 'restricted',
    note: 'Denied with AccessNotPermittedByApplicationScope even when signed in with every scope the portal offers.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.validateEmail': {
    status: 'undocumented',
    scopes: [],
    access: 'key-only',
    note: 'Answered to a call with only an API key.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  },
  'Undocumented.User.zendeskHelpAuthenticate': {
    status: 'undocumented',
    scopes: [],
    access: 'web-session',
    note: 'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, never from a server application.',
    evidence: 'called by the bungie.net web app; probed with an API key and no user authentication'
  }
} as const satisfies Record<string, EndpointMeta>;
