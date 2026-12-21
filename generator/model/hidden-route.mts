import { ObservedAccess } from './endpoint-meta.mjs';

/** A JSON Schema subset inferred from a live response, plus `x-model` for a spec model it matched exactly. */
export interface InferredShape {
  type?: string | string[];
  properties?: Record<string, InferredShape>;
  additionalProperties?: InferredShape;
  items?: InferredShape;
  'x-model'?: string;
}

export type ResponseType = { model: string; array: boolean } | { schema: InferredShape };

/** One entry of generator/overrides.hidden-routes.json: a route the bungie.net web app calls that the spec lacks. */
export interface HiddenRoute {
  operation: string;
  method: 'GET' | 'POST';
  path: string;
  queryParams: string[];
  access: Exclude<ObservedAccess, 'signed-in'>;
  errorStatus: string | null;
  /** What the same route did with a bungie.net session cookie instead of an OAuth token. */
  webSession?: {
    errorStatus: string | null;
    outcome:
      | 'works'
      | 'reachable'
      | 'insufficient-privileges'
      | 'retired'
      | 'broken'
      | 'rejected'
      | 'scope-not-granted'
      | 'unknown';
  };
  /** What the same route did when called signed in with every scope the portal offers. */
  signedIn?: {
    errorStatus: string | null;
    outcome: 'accepted' | 'scope-not-granted' | 'needs-web-session' | 'unknown';
  };
}
