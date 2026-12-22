# How the types are verified

Bungie's OpenAPI spec is exported automatically from its internal service definitions, and it is wrong in places: fields documented as always present are often absent, fields the spec never mentions appear in real responses, some documented routes are switched off, and the bungie.net website calls hundreds of routes the spec does not list. This library therefore treats the spec as a claim to be checked. A type is correct when real Bungie responses conform to it.

## The loop

Everything runs from npm scripts. Put a Bungie API key in a `.env` file (`BUNGIE_API_KEY=...`, ignored by git) before capturing; manifest data and most of the discovery do not need one, but most endpoints do.

`npm run generate` builds the generator, turns `api-src/openapi.json` into `src/`, and type checks the result. It is offline and deterministic: the same spec and overrides always produce the same files, and CI fails if the committed `src/` is stale.

`npm run capture` calls a fixed list of read-only endpoints (the list is `__test__/contract/capture-cases.ts`) and downloads every manifest table into `__fixtures__/`, which is not committed. `CAPTURE_REFRESH=1` re-downloads tables that already exist.

`npm run capture:variants` calls endpoints many ways instead of once. It searches for accounts, then follows ids from each response into every profile component group, each character, activity histories per mode, stats, post-game reports, item instances, clans, forum, content and trending, and a sample of definitions from each manifest table. Each successful response is kept under `__fixtures__/variants/<endpoint>/`, and every outcome, including failures, goes in `observed.json` there. The first full run made 1,276 calls across 400 accounts and covers 56 of 135 endpoints and 71% of the spec's properties; `npm run coverage` prints the current numbers and which services are least observed. A property that never appears in any captured response stays as the spec says, so coverage is also the measure of what the verification cannot see.

`npm run discover` downloads the bungie.net website's JavaScript, extracts every API route it calls, and probes each GET route with only an API key to classify it as needing user authentication, reachable with just a key, restricted, retired, or dead. POST routes are never probed unless `PROBE_POST=1` is set, because a POST can write.

`npm run contract` validates the captured responses and manifest rows against JSON Schemas generated from the same corrected spec that produces the types, and checks the route inventory. A failure names the property, how it diverges (missing, extra, wrong type, unlisted enum value), and an example.

The variants contract test also fails if an endpoint labelled public ever answers `WebAuthRequired` or a missing-key error, which is how `User.getCredentialTypesForTargetAccount` was found to be scoped rather than public.

`npm run verify` runs generate then contract against whatever is already captured. `npm run verify:refresh` captures, discovers, and probes payloads first.

## Recording what you find

All knowledge about where the library departs from the spec lives in the generator's overrides, and `OUT_OF_SPEC.md` is generated from them. Do not edit `OUT_OF_SPEC.md` by hand.

`generator/overrides.mts` holds corrections made by a person, each with the evidence for it: endpoint classifications, host and parameter-location fixes, and text patches to generated code. `generator/overrides.observed.json` holds corrections derived from real data. `npm run suggest` reads the failures from the last contract run and merges safe ones into that file: a property the spec calls required but real data omits becomes optional, an undocumented property is added as optional with the type seen in the data, and an unlisted enum value is added as `Undocumented<value>`. Wrong types and nulls are never fixed automatically; they keep failing until someone decides what is right, and the decision is recorded as a property retype in `overrides.mts` (for example, content item properties are strings, not objects, and help-article search answers an array). `generator/overrides.hidden-routes.json` is the inventory of routes the website calls that the spec lacks, and `OUT_OF_SPEC.md` lists the ones that answer with only an API key.

A typical cycle after Bungie ships a patch: `npm run spec:update` to move to the latest spec and see which operations and schemas changed, `npm run manifest:refresh` if new manifest tables appeared, `npm run generate`, `npm run verify:refresh`, review the failures, `npm run suggest` for the safe ones, `npm run generate` again, and `npm run contract` until it passes.

## Request payloads

`npm run payloads` sends payloads to the read-only POST endpoints that need only an API key, and records what the server accepts. Nothing in it is written per endpoint: the valid payload, the omit-one-property mutations, and the wrong-type mutations are all generated from the request schemas, so a spec revision changes them automatically. The one hand-kept input is `__test__/contract/payload-seeds.json`, which lists which endpoints are safe to probe (`readOnly`), which are writes that must never be probed (`writes`), and a seed value where the schema cannot guess something realistic, such as a player name.

Only the server's behaviour is recorded. The contract run compares it with the current request schema, so after a spec change the same recording is judged against the new types. It fails when a new public POST endpoint appears that is in neither list, when a property was added that the recording does not cover (run `npm run payloads` again), when the types allow omitting a property the server rejects, and when the types require something the server accepts omitted. The last one feeds `npm run suggest` like any other divergence. A probed endpoint the server answers with `SystemDisabled` must be labelled `disabled`.

## Signed-in checks

These need a Bungie application with OAuth client type Confidential, a redirect URL you control, and the scopes you want to test ticked in the application portal at bungie.net/en/Application. Copy `.env.example` to `.env` and fill in `BUNGIE_API_KEY`, `BUNGIE_CLIENT_ID`, and `BUNGIE_CLIENT_SECRET`.

Run `npm run auth:login` once. It prints an authorization link, you approve it in a browser, paste the `code` value from the redirect URL, and it saves a refresh token to `.env`. Then `npm run capture:auth` signs in, repeats the anonymous captures and a set of read-only scoped calls as you (friends, rewards, clan invite setting, API usage, and your own profile with private components), and writes the responses to `__fixtures__/authenticated` plus `__fixtures__/scope-matrix.json`. It rotates the refresh token on every run and saves the new one. Write scopes are never exercised. `npm run contract` then checks that signed-in responses match the generated types, that signing in removes nothing the anonymous response had, that public endpoints still succeed when signed in, and that every endpoint labelled `scoped` is accepted, which is how the question of which scopes an ordinary application can actually obtain gets answered: a scope your application was not granted shows up as a failure naming the endpoint.

## What the signed-in run found

The first run was on 2026-12-21 with the application "Newo's Local Keys", signed in as the account that holds its credentials, with every scope the portal offers ticked. The portal offers an ordinary application only `ReadDestinyInventoryAndVault`, `ReadDestinyVendorsAndAdvisors` (obsolete), `MoveEquipDestinyItems`, `AdminGroups`, and `ReadUserData`, plus basic profile access that every application has. It does not offer `ReadGroups`, `WriteGroups`, `EditUserData`, `ReadAndApplyTokens`, `AdvancedWriteActions`, `BnetWrite`, `PartnerOfferGrant`, `DestinyUnlockValueQuery`, or `UserPiiRead`. That answers which scopes an ordinary application can obtain, and the live calls agree: `GroupV2.getRecommendedGroups` (`ReadGroups`) and both `Tokens.getBungieRewards*` endpoints (`ReadAndApplyTokens`) answered `AccessNotPermittedByApplicationScope` even with every offered scope ticked. The generator now treats any endpoint that needs a scope the portal does not offer as restricted, so those endpoints, the two `Awa` endpoints that use `AdvancedWriteActions`, and the clan Fireteam routes moved to `bungie-net-core/restricted`.

Of 28 signed-in calls, the ones that succeeded were the endpoints behind `ReadBasicUserProfile` and `ReadUserData` (current-user memberships, friend list, friend requests, clan invite setting) and every public endpoint. `App.getApplicationApiUsage` answered `InsufficientPrivileges` even though `ReadUserData` works, so it needs more than the scope.

Signed-in responses matched the generated types after eight more recorded corrections, mostly properties Bungie omits for accounts without them (a friend's Stadia, Epic, Blizzard, or Twitch display name, and `tooltipNotificationIndexes` on platform silver items). For the same account fetched both ways, signing in removed nothing and added nothing, even with every profile component requested, because that account's privacy settings let anonymous callers read it all. Showing what signing in unlocks would need an account with private settings, and the only way to see it is to be that account, so it is not tested.

## Private profiles

Public profiles never show what a private one looks like, so `npm run capture` also finds a few accounts whose owners made their data private, through the public name search, and records their anonymous profile responses to `__fixtures__/private-profiles`. Nothing about those accounts is changed. Checking five of them showed that the item components of a profile response are absent unless item components are requested, and that a profile can lack a `displayName`; both are now optional in the types. The schemas also follow the hand-written `ResponseComponent` type, whose `data` is optional because Bungie withholds it for private data, instead of the spec.

## Manifest tables without a spec schema

`npm run infer-tables` reports the real shape of each table the spec has no schema for: its properties, the JSON types seen, and how many rows carry each. A table where every property is in every row and no type is mixed is safe to type. The contract run also checks that every row of these tables has the base fields `DestinyDefinition<unknown>` promises. `DestinyInventoryItemLiteDefinition` failed that check because its rows have no hash, index, or redacted field, and it is now typed as a subset of the full item definition from the recorded correction.

## How the generator is organised

`generator/cli.mts` builds a `GeneratorPipeline` (`pipeline.mts`) that runs, in order: `spec/` (read the OpenAPI document, apply the corrections, find every reachable schema and operation), `types/` (turn schemas into TypeScript types and decide optionality), `generators/` (one class per kind of output: models, the model and enum barrels, endpoints, the meta file, manifest types, JSON schemas), `emit/` (doc comments, imports, and the writer that applies text patches and formats with prettier), and `reports/` (`OUT_OF_SPEC.md`). Each generator receives what it needs through its constructor. The optionality rule and the corrected spec are shared by the type and JSON schema generators, so the tests check what ships. Refactors of the generator are verified by regenerating and requiring `src/`, `OUT_OF_SPEC.md`, and `schemas.generated.json` to be byte-identical.

## Releasing

A release is a `v*` git tag on `master` whose name matches `package.json` (`v4.0.0-rc.1` for version `4.0.0-rc.1`); `release.yml` refuses a mismatch. The workflow builds, runs the consumer tests against the packed tarball, and stages the version with `npm stage publish` and provenance. A version with a hyphen is a prerelease and goes to the `next` npm tag, so `npm install bungie-net-core` keeps resolving the previous release.

There is no npm token. The package's settings on npmjs.com list this repository and `release.yml` as a trusted publisher that may stage but not publish directly, so a staged version goes live only when a maintainer approves it with 2FA: `npm stage list bungie-net-core`, then `npm stage approve <id>`, or the package page on npmjs.com. `npm stage reject <id>` discards it.

To rehearse, run the Release workflow by hand from the Actions tab or `gh workflow run release.yml`: with `publish` off it does everything except the final `npm stage publish --dry-run`, which cannot check the trusted publisher entry; only a real run does.

## HTTP client

`bungie-net-core/http` exports `BungieHttpClient`, a ready-made transport. It sends the API key and a User-Agent you provide, refuses non-https URLs, and throws `BungieNonJsonResponseError` when Bungie returns an HTML page and `BungieApiError` when the ErrorCode is not Success. The capture scripts use it, so every capture also exercises it against the live server.

## What is not covered

The scope list comes from the portal's own checkboxes, which a person has to re-read after Bungie changes the portal; nothing detects a change. `AdvancedWriteActions` endpoints cannot be exercised without side effects (they prompt the user in the Destiny app), so their denial rests on the portal list alone. Twenty-odd manifest tables have no spec schema and stay typed from the correction file or `unknown`; `infer-tables` shows which are safe to type next. Captures use one long-lived public account, so fields that appear only for other kinds of accounts will not be seen. POST routes in the spec are only probed when they are on the read-only payload list, so a disabled write route would not be noticed.

Corrections derived from data describe the sample that was captured. If a field is missing from every captured row it stays required, and a later capture can show otherwise.
