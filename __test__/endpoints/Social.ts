import { EndpointTestSuite } from '../endpoints.test';
import { getFriendList, getFriendRequestList, getPlatformFriendList } from '../../src/endpoints/Social';

export const getFriendListTests: EndpointTestSuite<typeof getFriendList> = {
  endpoint: getFriendList,
  cases: []
};
export const getFriendRequestListTests: EndpointTestSuite<typeof getFriendRequestList> = {
  endpoint: getFriendRequestList,
  cases: []
};
export const getPlatformFriendListTests: EndpointTestSuite<typeof getPlatformFriendList> = {
  endpoint: getPlatformFriendList,
  cases: []
};
