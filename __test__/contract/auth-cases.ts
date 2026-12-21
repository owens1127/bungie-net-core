import { BungieMembershipType } from '../../src/enums';
import * as App from '../../src/endpoints/App';
import * as Destiny2 from '../../src/endpoints/Destiny2';
import * as GroupV2 from '../../src/endpoints/GroupV2';
import * as Social from '../../src/endpoints/Social';
import * as RestrictedTokens from '../../src/restricted/Tokens';
import * as User from '../../src/endpoints/User';
import { allProfileComponents, CaptureCase } from './capture-cases';

export interface AuthContext {
  bungieMembershipId: string;
  destinyMembershipId: string;
  membershipType: (typeof BungieMembershipType)[keyof typeof BungieMembershipType];
  applicationId: number;
}

/**
 * Read-only calls about the signed-in user. They replace the same-named anonymous cases, so each endpoint is captured
 * with the user's own ids, and they cover the scoped endpoints: ReadBasicUserProfile, ReadUserData, ReadGroups,
 * ReadDestinyInventoryAndVault, and ReadAndApplyTokens. Write scopes are never exercised.
 */
export const authenticatedCases = (context: AuthContext): CaptureCase[] => [
  { name: 'User.getMembershipDataForCurrentUser', call: http => User.getMembershipDataForCurrentUser(http) },
  { name: 'Social.getFriendList', call: http => Social.getFriendList(http) },
  { name: 'Social.getFriendRequestList', call: http => Social.getFriendRequestList(http) },
  {
    name: 'RestrictedTokens.getBungieRewardsForUser',
    call: http => RestrictedTokens.getBungieRewardsForUser(http, { membershipId: context.bungieMembershipId })
  },
  {
    name: 'RestrictedTokens.getBungieRewardsForPlatformUser',
    call: http =>
      RestrictedTokens.getBungieRewardsForPlatformUser(http, {
        membershipId: context.destinyMembershipId,
        membershipType: context.membershipType
      })
  },
  {
    name: 'GroupV2.getUserClanInviteSetting',
    call: http => GroupV2.getUserClanInviteSetting(http, { mType: context.membershipType })
  },
  {
    name: 'App.getApplicationApiUsage',
    call: http => App.getApplicationApiUsage(http, { applicationId: context.applicationId })
  },
  {
    name: 'Destiny2.getProfile',
    call: http =>
      Destiny2.getProfile(http, {
        destinyMembershipId: context.destinyMembershipId,
        membershipType: context.membershipType,
        components: allProfileComponents as any
      })
  }
];
