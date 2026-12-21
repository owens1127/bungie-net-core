export type EndpointStatus = 'public' | 'scoped' | 'restricted' | 'preview' | 'obsolete' | 'disabled' | 'undocumented';

/** What a probe with only an API key saw when it called a route the spec does not document. */
export type ObservedAccess =
  | 'user-auth'
  | 'signed-in'
  | 'web-session'
  | 'oauth-denied'
  | 'key-only'
  | 'restricted'
  | 'retired'
  | 'broken'
  | 'unknown';

/** What a third-party application needs to know before calling an endpoint. */
export interface EndpointMeta {
  status: EndpointStatus;
  scopes: string[];
  throttleSeconds?: number;
  note?: string;
  evidence?: string;
  /** Only for undocumented endpoints. */
  access?: ObservedAccess;
}
