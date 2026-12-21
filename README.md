# bungie-net-core

This is a Typescript wrapper for the Bungie API. It is mostly for personal use, but if you find any bugs please report them.

## Installation

```shell
npm i bungie-net-core
```

## Upgrading to v4

Import paths and a few names changed. Endpoint imports now come from `bungie-net-core/endpoints/<Service>` (the old README showed a `services` path that never existed), and the package requires Node 18 or later with ESM and CommonJS builds. The declarations refer to the global `fetch` and `URLSearchParams`, so a project whose `lib` has no DOM needs `@types/node` (or equivalent) installed. The `FireTeam` namespace export is now `Fireteam`, and the `FireteamFinder` service is gone because Bungie removed it from the spec. Endpoints that Bungie reserves for itself and its partners moved out of the normal service files to `bungie-net-core/restricted/<Service>`. Four documented endpoints that Bungie has switched off are marked deprecated. `BungieNetResponse.DetailedErrorTrace` is optional because real responses omit it, and many other properties became optional or gained undocumented fields after being checked against real responses; the full list is in [OUT_OF_SPEC.md](OUT_OF_SPEC.md).

## What you can import

Each Bungie service is its own entry point, so a bundler only includes what you use. The package ships ESM and CommonJS builds and requires Node 18 or later.

- `bungie-net-core/endpoints/<Service>` has the endpoints that a third-party application can call, for example `bungie-net-core/endpoints/Destiny2`. Each function documents the OAuth scope it needs (`@requires`) and whether Bungie marks it preview (`@preview`), obsolete, or disabled (`@deprecated`).
- `bungie-net-core/restricted/<Service>` has endpoints that Bungie reserves for itself and its partners, such as friend requests and partner offers. They are kept apart so they do not appear in normal autocomplete, and they will not work with an ordinary application.
- `bungie-net-core/undocumented/<Service>` has a function for each of the 295 routes the bungie.net website calls that Bungie's spec does not document. Path parameters are positional and responses are `unknown`, because neither is documented. Each function says what a probe saw (needs sign-in, answers with only an API key, retired, broken), and none is supported: Bungie can change or remove them without notice. See [OUT_OF_SPEC.md](OUT_OF_SPEC.md).
- `bungie-net-core/meta` exports `endpointMeta`, the access requirements of every endpoint, keyed by `Service.functionName`. Undocumented routes are keyed `Undocumented.<Service>.functionName` with status `undocumented` and an `access` field saying what a probe saw.
- `bungie-net-core/http` exports `BungieHttpClient`, a ready-made transport that sets the headers Bungie expects and throws typed errors for HTML block pages and Bungie error codes.
- `bungie-net-core/enums`, `bungie-net-core/manifest`, and `bungie-net-core/auth` hold the enums, manifest helpers, and OAuth helpers. Types live in `bungie-net-core/models`.

Bungie's published spec is wrong in places, and the library corrects it. [OUT_OF_SPEC.md](OUT_OF_SPEC.md) lists every difference between this library and the spec, with the evidence for each, and [docs/VERIFICATION.md](docs/VERIFICATION.md) explains how the types are checked against real Bungie responses.

## Example Usage

This http method is used for makingrequests to the Bungie Platform API

```typescript
import { BungieHttpProtocol } from 'bungie-net-core';
import { getProfile } from 'bungie-net-core/endpoints/Destiny2';

const bungiePlatformHttp: BungieHttpProtocol = async config => {
  const headers = new Headers({
    'X-API-KEY': process.env.BUNGIE_API_KEY!
  });

  let body;
  if (config.contentType === 'application/json') {
    headers.set('Content-Type', config.contentType);
    body = JSON.stringify(config.body);
  }

  // implement how you like
  // headers.set('Authorization', `Bearer ${access_token}`);

  const url = config.baseUrl + (config.searchParams ? '?' + config.searchParams.toString() : '');

  const payload = {
    method: config.method,
    body,
    headers
  };

  const res = await fetch(url, payload);
  if (!res.ok) {
    // Your choice here
    throw new Error(res.statusText);
  }

  if (res.headers.get('Content-Type')?.includes('application/json')) {
    return await res.json();
  } else {
    // Your choice here
    throw new Error('Response was not JSON');
  }
};

getProfile(bungiePlatformHttp, {
  components: ['CharacterInventories'],
  destinyMembershipId: '4611741274194011',
  membershipType: 3
});
```
