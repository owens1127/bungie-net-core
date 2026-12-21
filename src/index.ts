/**
 * Represents a method that can be used to make a request to the Bungie API.
 */
export type BungieHttpProtocol = <R, B = unknown>(config: {
  baseUrl: string;
  searchParams?: URLSearchParams;
  method: 'GET' | 'POST';
  body?: B;
  contentType?: 'application/json' | 'application/x-www-form-urlencoded';
}) => Promise<R>;

export * as App from './endpoints/App.js';
export * as CommunityContent from './endpoints/CommunityContent.js';
export * as Content from './endpoints/Content.js';
export * as Core from './endpoints/Core.js';
export * as Destiny2 from './endpoints/Destiny2.js';
export * as Fireteam from './endpoints/Fireteam.js';
export * as Forum from './endpoints/Forum.js';
export * as GroupV2 from './endpoints/GroupV2.js';
export * as Social from './endpoints/Social.js';
export * as Tokens from './endpoints/Tokens.js';
export * as Trending from './endpoints/Trending.js';
export * as User from './endpoints/User.js';
