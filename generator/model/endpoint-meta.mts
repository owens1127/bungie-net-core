export type EndpointStatus = 'public' | 'scoped' | 'restricted' | 'preview' | 'obsolete' | 'disabled';

/** What a third-party application needs to know before calling an endpoint. */
export interface EndpointMeta {
  status: EndpointStatus;
  scopes: string[];
  throttleSeconds?: number;
  note?: string;
  evidence?: string;
}
