import { EndpointTestSuite } from '../endpoints.test';
import { getBungieRewardsList } from '../../src/endpoints/Tokens';

export const getBungieRewardsListTests: EndpointTestSuite<typeof getBungieRewardsList> = {
  endpoint: getBungieRewardsList,
  cases: []
};
