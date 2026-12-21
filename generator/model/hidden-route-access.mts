import { ObservedAccess } from './endpoint-meta.mjs';
import { HiddenRoute } from './hidden-route.mjs';

const ACCESS_NOTES: Record<ObservedAccess, string> = {
  'web-session':
    'Denied to OAuth applications, but accepted with a bungie.net session cookie, so it can work from a browser extension or the site itself, and not with an OAuth token.',
  'oauth-denied':
    'Denied to OAuth applications even with every scope the portal offers. Whether a bungie.net session cookie can call it has not been tested.',
  'signed-in': 'Accepted a signed-in OAuth token carrying every scope the portal offers.',
  'user-auth': 'Answered WebAuthRequired to a call with only an API key, so it needs a signed-in user.',
  'key-only': 'Answered to a call with only an API key.',
  restricted:
    'A signed-in bungie.net session answers InsufficientPrivileges, so it is for staff or specific accounts only.',
  retired: 'Bungie answers that this route is retired.',
  broken: 'Bungie answers with an error for every call.',
  unknown: 'No usable answer was observed.'
};

export interface UndocumentedRoutePolicy {
  omitAccess: readonly ObservedAccess[];
  omitServices: readonly string[];
}

/** What a hidden route needs, derived from every probe made of it, and whether it earns a generated client. */
export class HiddenRouteAccess {
  constructor(private readonly policy: UndocumentedRoutePolicy) {}

  /** The key-only probe, refined by the signed-in and session-cookie probes where there were any. */
  effective(route: HiddenRoute): ObservedAccess {
    if (route.signedIn?.outcome === 'accepted') {
      if (['SystemDisabled', 'ServiceRetired'].includes(route.signedIn.errorStatus ?? '')) return 'retired';
      return route.signedIn.errorStatus === 'UnhandledException' ? 'broken' : 'signed-in';
    }
    const session = route.webSession?.outcome;
    if (session === 'works' || session === 'reachable') return 'web-session';
    if (session === 'insufficient-privileges') return 'restricted';
    if (session === 'retired') return 'retired';
    if (session === 'broken') return 'broken';
    if (route.signedIn?.outcome === 'scope-not-granted') return 'oauth-denied';
    return route.access;
  }

  note(route: HiddenRoute): string {
    return ACCESS_NOTES[this.effective(route)];
  }

  /** The reason a route gets no client, or null when it does. */
  omittedBecause(route: HiddenRoute): string | null {
    const service = route.operation.split('.')[0];
    if (this.policy.omitServices.includes(service)) return `${service} routes are for Bungie staff`;
    const access = this.effective(route);
    return this.policy.omitAccess.includes(access) ? `answers as ${access}` : null;
  }
}
