import { EndpointTestSuite } from '../endpoints.test';
import {
  getBungieRewardsForPlatformUser,
  getBungieRewardsForUser,
  getBungieRewardsList
} from '../../src/endpoints/Tokens';

export const getBungieRewardsForPlatformUserTests: EndpointTestSuite<typeof getBungieRewardsForPlatformUser> = {
  endpoint: getBungieRewardsForPlatformUser,
  cases: []
};
export const getBungieRewardsForUserTests: EndpointTestSuite<typeof getBungieRewardsForUser> = {
  endpoint: getBungieRewardsForUser,
  cases: []
};
export const getBungieRewardsListTests: EndpointTestSuite<typeof getBungieRewardsList> = {
  endpoint: getBungieRewardsList,
  cases: []
};
