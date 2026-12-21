import { EndpointTestSuite } from '../endpoints.test';
import {
  getActivePrivateClanFireteamCount,
  getAvailableClanFireteams,
  searchPublicAvailableClanFireteams
} from '../../src/endpoints/Fireteam';

export const getActivePrivateClanFireteamCountTests: EndpointTestSuite<typeof getActivePrivateClanFireteamCount> = {
  endpoint: getActivePrivateClanFireteamCount,
  cases: []
};
export const getAvailableClanFireteamsTests: EndpointTestSuite<typeof getAvailableClanFireteams> = {
  endpoint: getAvailableClanFireteams,
  cases: []
};
export const searchPublicAvailableClanFireteamsTests: EndpointTestSuite<typeof searchPublicAvailableClanFireteams> = {
  endpoint: searchPublicAvailableClanFireteams,
  cases: []
};
