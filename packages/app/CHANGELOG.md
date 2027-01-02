# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and
this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

<details>
<summary>

## **[5.0.0] - 02/01/2027** => _18:49_

</summary>

### Breaking changes

- **Promise actors**: async actions, guards and child factories are removed.
- **Unified runtime**: `Machine`/`Interpreter` replace the sync/async pairs.
- **Unified types**: `Async*`/`Sync*` aliases removed and `sync` is dropped.
- **PromiseConfig**: a promise actor must declare `then`, `catch` or `finally`.

### Features

- **Abort signal for promise actors**: promise factories receive an optional
  `AbortSignal` aborted when the state exits or a sibling promise settles first.

### Fixes

- **Timeout reuse**: cache active `after` timeouts and dispose idle ones before
  rebuilding them.

### Refactor

- **Interpreter hot paths**: reduce quadratic scans in pause and transition paths
  with `Set` and `Map` lookups.

### Build

- **Package metadata**: mark `sideEffects: false` and set a public `publishConfig`.

### Dependencies

- **Workspace Dependencies**: bump version to `5.0.0` to align with the workspace
  release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[5.0.0-beta-02] - 02/01/2027** => _12:59_

</summary>

### Breaking changes

- **Sync/async aliases removed**: the remaining `Async*`/`Sync*` type aliases
  (`AsyncAction`, `SyncAction`, `AsyncActionMap`, `SyncActionMap`, `AsyncEmitter`,
  `SyncEmitter`, `AsyncTransition`, `SyncTransition`, `AsyncPromise`, `SyncPromise`,
  `AsyncChild`, `SyncChild`, `AsyncConfig`, `SyncConfig`) are removed in favour of
  the unified `Action`, `ActionMap`, `Emitter`, `Transition`, `Transitions`,
  `PromiseActor` and `CommonConfig` types.
- **`PromiseConfig` requires a handler**: a promise actor must declare at least one
  of `then`, `catch` or `finally`.
- **Async functions rejected**: an action, guard or child factory returning a promise
  is ignored and reported as a warning in `'normal'` mode or an error in `'strict'`
  mode; asynchronous work belongs to promise actors.

### Features

- **Activity constraints**: add `NoExtraKeysActivityMap` and
  `NoExtraKeysActivityArray` to constrain the `finally` activities of a promise
  actor.

### Fixes

- **Promise source sync throws**: the source invocation is wrapped so a synchronous
  throw becomes a rejection handled by the `catch` transition instead of escaping the
  actor start.
- **Guard short-circuit**: predicates are evaluated sequentially and stop after the
  first `false`.
- **Actor targets applied**: emitter, child and promise transitions now apply their
  targets correctly.

### Docs

- **JSDoc**: document the `interpret` export and align action, emitter and promise
  type docs with the unified runtime.

### Refactor

- **Unified runtime**: collapse the dual sync/async machine layers into a single
  runtime; remove the `sync` runtime option and the leftover sync-only helpers.

### Dependencies

- **Workspace Dependencies**: bump version to `5.0.0-beta-02` to align with the
  workspace release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[5.0.0-beta] - 02/01/2027** => _02:24_

</summary>

### Breaking changes

- **Promise actors replace async work**: async actions, guards, predicates and child
  factories are removed. Async work is declared as a `promises` actor on a state with
  `{ then, catch, finally }` and typed under `actorsMap.promises`.
- **Unified runtime**: `SyncMachine`/`AsyncMachine` and
  `SyncInterpreter`/`AsyncInterpreter` collapse into a single `Machine` and
  `Interpreter`; `sync: true` is removed and `send` is always synchronous.
- **Whole-machine `Register`**: `Register` entries now carry `context`, `pContext`,
  `eventMap`, `actorsMap`, `tags`, `paths`, `events` and `options`, so named
  `createMachine('name', config)` calls are fully typed without the third `types`
  argument.
- **Simplified typings**: fewer generic parameters must be named explicitly.

### Features

- **Promise actors**: add the `promises` actor kind, started on state entry after
  entry actions and running non-blocking alongside other transitions.
- **Promise helpers**: expose the new `promises` module with typed `to` and `src`
  helpers.

### Refactor

- **Unified module layout**: consolidate the runtime under `machine`, `interpreter`
  and `promises`; remove the `sync` and `async` entry points.

### Dependencies

- **Workspace Dependencies**: bump version to `5.0.0-beta` to align with the
  workspace release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.5.2] - 31/12/2026** => _18:27_

</summary>

### Dependencies

- **Workspace Dependencies**: bump version to 4.5.2 to align with the workspace
  release. No runtime change.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.5.1] - 24/12/2026** => _21:30_

</summary>

### Features

- **Registered option names on contracts**: `OutContract` now exposes the
  `optionNames` of named machines registered through `Register`, while unnamed
  contracts keep their previous surface.

### Fixes

- **Interpreter match without target**: sync and async interpreters distinguish
  `undefined` (a transition matched without a target) from `false` (no transition
  matched); `__performTransition` and related handlers return
  `string | false | undefined`, and always/after paths guard against `undefined`.
- **State path helpers**: `nextSV` and `valueToNodeConfig` handle the root state path
  and non-object values more defensively.

### Refactor

- **Subscriber pending tracking**: removed the redundant `__hasPending` flag in
  favour of `__pendingValue`, simplifying throttle and debounce delivery.

### Dependencies

- **Workspace Dependencies**: bump version to 4.5.1 to align with the workspace
  release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.5.0] - 22/12/2026** => _02:09_

</summary>

### Features

- **Subscriber throttle and debounce**: `SubscriberOptions` and
  `SimpleSubscriberOptions` now accept mutually exclusive `throttle` and `debounce`
  delays applied to every runtime subscription; non-positive values disable the
  strategy.
- **Renderer options export**: expose `SubscriberOptionsRenderers` from the package
  types.

### Fixes

- **Parallel atomic regions**: preserve empty atomic parallel regions and seed
  sibling regions with their initial descendants in `nextSV` and `valueToNodeConfig`.

### Dependencies

- **Workspace Dependencies**: bump version to 4.5.0 to align with the workspace
  release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.4.1] - 15/12/2026** => _12:51_

</summary>

### Dependencies

- **Workspace Dependencies**: bump version to 4.4.1 to align with the workspace
  release. No runtime change.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.4.0] - 15/12/2026** => _02:20_

</summary>

### Breaking Changes

- **Unified helper aliases**: the sync/async-prefixed aliases `SyncAction2`,
  `AsyncAction2`, `Sync/AsyncPredicateS*`, `Sync/AsyncEmitterFunction`,
  `Sync/AsyncEmittersMap`, `Sync/AsyncChildFunction2`, `Sync/AsyncMachineOptions2`
  and `Sync/AsyncSimpleMachineOptions` are removed in favor of `Action2`,
  `PredicateS*`, `EmitterFunction`, `EmittersMap`, `ChildFunction2`,
  `MachineOptions2` and `SimpleMachineOptions`. Syncness is derived from the contract
  `sync` flag.
- **Options surface**: `SimpleMachineOptions2` is replaced by `AnyMachineOptions`
  from `@bemedev/app-contract` across machine and interpreter types.
- **Contract helper names**: imports now use the `*Of` suffixed helpers
  (`ContractEventsOf`, `ContractContextOf`, `ContractOptionsOf`, `ContractPathsOf`,
  ...) re-exported from `@bemedev/app-contract`.

### Refactor

- **Contract-aware typings**: machine, interpreter, action, guard, emitter and
  transition types were unified around the contract helpers.
- **JSDoc**: completed documentation of exported helpers and the `interpret` entry
  point.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.3.0] - 12/12/2026** => _20:55_

</summary>

### Breaking Changes

- **`./registry` subpath removed**: `Register` is now exported from
  `@bemedev/app-contract` and re-exported by `@bemedev/app`. The
  `@bemedev/app/registry` entry point and the local `registry.types.ts` module are
  gone.

### Docs

- **Plugin records**: document that plugins are plain records carried by machine
  options, replacing the removed plugin factory guidance.

### Refactor

- **Helper engine**: `AsyncMachine` and `SyncMachine` call `createHelpers(contract)`
  from `@bemedev/app-options/internal` instead of the removed `buildHelpers` factory.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.2.0] - 12/12/2026** => _19:26_

</summary>

### Breaking Changes

- **Plugin support removed**: the `plugins` option and the `__plugins` markers are no
  longer accepted by `createMachine`, machine instances or options. Import plugin
  helpers from `@bemedev/app-options/plugins`.
- **`addOptions` renamed**: use `provideOptions` (aliased as `provide`), which
  returns a new machine instead of mutating the instance in place.

### Features

- **Recursive option providers**: `provide` and `provideOptions` accumulate a frozen
  `_legacy`, merging `actions`, `guards`, `delays`, `actors.children` and
  `actors.emitters` with the latest values winning.
- **Async / sync layout**: machine and interpreter modules are grouped under `async/`
  and `sync/`; `AsyncMachine`, `AsyncInterpreter` and their helpers are exported from
  those folders.

### Fixes

- **Paused interpreters**: events sent while a machine is paused now receive a fresh
  timeout instead of reusing a timer created before the pause.

### Docs

- **JSDoc**: document the async machine options, plugin merge types and shared
  primitives.

### Refactor

- **Timers**: `renew` is now a prototype method and timers are rebuilt through their
  factory constructors.
- **Shared types**: `EmptyObject`, `NoKeys` and the child function types moved into
  the packages that own them.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.1.7] - 12/12/2026** => _11:27_

</summary>

### Dependencies

- **Workspace Release**: publish version `4.1.7` of the workspace. No runtime change.

</details>

<br/>

<details>
<summary>

## **[4.1.6] - 10/12/2026** => _23:23_

</summary>

### Features

- **Option merging**: `provideOptions` now types the accumulated surface with
  `MergeOptions`, concatenating the `actions`, `guards`, `delays`, `actors.children`
  and `actors.emitters` keys instead of intersecting both option types.
  `MergeOptions` is exported from `@bemedev/app`.
- **Simple subscriber types**: add the contract-agnostic `SimpleState`,
  `SimpleSubscriber`, `SimpleSubscriberOptions`, `SimpleFnMapR` and
  `SimpleAddSubscriber_F` types. `AnyInterpreter.subscribe` now uses the simple
  signature, and `AnyInterpreter` exposes `possibleEvents`.

### Fixes

- **Async function guards**: `IsAsyncFn` now extracts the function portion of its
  input instead of applying `ReturnType` to non-function types, and `IsPromise`
  compares `Equals<T, any>` in the correct order.

### Docs

- **JSDoc**: document the simple state, subscriber, option-merging and extended
  record types.

</details>

<br/>

<details>
<summary>

## **[4.1.5] - 09/12/2026** => _09:09_

</summary>

### Docs

- **JSDoc**: document the cached timeout and interval invalidation helper.

### Refactor

- **Interpreter internals**: replace ECMAScript `#` private fields and getters with
  TypeScript `private` members named with the `__` convention, aligning the
  asynchronous interpreter with the synchronous one. No runtime change.
- <u>Tests: **_4702 passing_** across 178 files</u>

</details>

<br/>

<details>
<summary>

## **[4.1.4] - 06/12/2026** => _21:44_

</summary>

### Fixes

- **State prefix collisions**: `getChildren` now requires the path delimiter after
  the prefix, so a sibling state such as `/opened` is no longer treated as a child of
  `/open`.
- **Regression coverage**: add a test covering sibling prefix collisions during
  interpretation, including stopping while an entry action is still pending.
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.1.3] - 04/12/2026** => _07:22_

</summary>

### Breaking Changes

- **Subscriber options**: remove the `firstTime` option from `subscribe`. Subscribers
  are now seeded with the current state, so a subscription only observes transitions
  that happen after registration.

### Features

- **Initial emission**: emit the initial state exactly once when the interpreter
  performs its first `start()`. Subscribers registered before that start receive the
  initial state; later subscriptions do not.
- **Frozen emissions**: deliver a frozen clone of the state to every subscriber so
  listeners cannot mutate interpreter state.

### Fixes

- **Inner subscribers**: reuse an existing inner subscriber when the same `id` is
  subscribed twice instead of registering a duplicate.

### Documentation

- **Subscriptions**: document the initial-emission semantics in the README.

### Dependencies

- **Workspace Dependencies**: bump to 4.1.3 to align the workspace release. No
  runtime change beyond the items above.

</details>

<br/>

<details>
<summary>

## **[4.1.0] - 01/12/2026** => _02:17_

</summary>

### Features

- **Machine gallery**: Add twenty complete machine examples to the documentation
  site, each with its own route-owned interpreter, page and visual language.

### Documentation

- **JSDoc**: Document the exported services, routes, page components, helpers and
  shared components of the machine gallery.

### Refactor

- **Styling**: Replace arbitrary Tailwind values with canonical theme tokens,
  `bg-linear-*` gradients and scale-based spacing across the machine pages.

### Dependencies

- **Workspace Dependencies**: Bump every workspace package to 4.1.0 to keep the
  release aligned. No runtime change in `@bemedev/app`.

</details>

<br/>

<details>
<summary>

## **[4.0.2] - 30/11/2026** => _19:50_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 4.0.2 to align with the workspace
  release of `@bemedev/app` and promote the 4.0.0 beta line to stable. No runtime
  change since `4.0.0-beta-03`.

</details>

<br/>

<details>
<summary>

## **[4.0.0-beta-03] - 30/11/2026** => _17:21_

</summary>

### Features

- **Cached `after` timeouts**: replace the sleep-based delayed transitions with
  cached `Timeout3` instances in the sync and async interpreters. An armed timeout is
  reused, while idle, paused or disposed ones are rebuilt.
- **Lazy timeout duration**: compute the `after` duration only when a fresh timeout
  is armed, so context changes affecting the delay are taken into account.
- **Lifecycle-aware timers**: pause cached timeouts on `pause`, resume those whose
  origin state is still active on `resume`, and dispose all of them on `stop`.

### Fixes

- **Inactive origin states**: skip arming `after` timeouts for states that are not
  active at startup, and pause a pending timeout once its origin state can no longer
  perform.
- **Blocked sync states**: break out of the activity loop and clear the pending
  `after` timer when the source state becomes unreachable.
- **Bundle metadata**: rename `bundledDependencies` to `bundleDependencies` so the
  bundled `@bemedev/interval3` is published correctly.

### Refactor

- **Stale timer cleanup**: centralize cleanup in a single subscription over the
  cached timeouts and intervals, and rename `__timeoutFrom` to `__getFrom`.

</details>

<br/>

<details>
<summary>

## **[4.0.0-beta-02] - 28/11/2026** => _12:50_

</summary>

### Breaking changes

- **Descriptions leave the config**: remove `description` from every machine token —
  actions included — and drop the `{ name, description }` (`Describer`) /
  `WithDescriber` form. Actions and guards are referenced by their plain string name.
- **String-based action helpers**: replace the `NoExtraKeysWithDescriber*` and
  `FromDescriber` generics with the `NoExtraKeysAction*` helpers and a plain
  pass-through `FromActionConfig`.

### Features

- **`describe` on machines**: add `CommonMachine.describe`, forwarding the typed
  description hierarchy to the contract and returning the machine for chaining.
- **Typed description props**: type `describe` with `DescriptionProps` imported from
  `@bemedev/app-contract`.

### Refactor

- **Shared types**: import config and option types from `@bemedev/app-contract`,
  re-exported through `@bemedev/app/types`, and remove the obsolete `reduceDescriber`
  helper.

### Dependencies

- Move the workspace package manager to pnpm 12.23.0.
- Align the workspace on TypeScript 6.0.3.
- Bump the Lucide packages to 1.83.0.

</details>

<br/>

<details>
<summary>

## **[3.3.1] - 26/11/2026** => _18:31_

</summary>

### Breaking changes (upcoming 4.0.0)

- **4.0.0 roadmap — AI agents first**: the next major of the `@bemedev/app` family —
  `@bemedev/app-contract` included — is a **breaking** release focused on AI agents
  as first-class consumers of machine definitions. `description` is removed from
  **every** token — **actions included** — in contracts and machines alike, and the
  `{ name, description }` (`Describer`) object form is no longer accepted. Actions
  and guards are referenced by their plain string name; states, actors, activities
  and transitions keep their shape minus the field. Descriptions for any token are
  added with the new `describe` method, available on both contracts and machines.

### Dependencies

- Downgrade the workspace `packageManager` to `pnpm@12.22.0`.

</details>

<br/>

<details>
<summary>

## **[3.3.0] - 25/11/2026** => _23:35_

</summary>

### Breaking changes

- **Helper peer removed**: `@bemedev/app-utils-bemedev` is no longer a dependency or
  peer. Import the shared helpers from `@bemedev/app-contract/bemedev`;
  `@bemedev/app/bemedev` re-exports the same surface.
- **ESM-only**: the CommonJS export conditions were removed from every subpath.

### Fixes

- **Install**: `npm install @bemedev/app` no longer fails on the unpublished
  `@bemedev/app-utils-bemedev@^0.2.0`. The helpers are inlined in
  `@bemedev/app-contract` and consumed through `@bemedev/app-contract/bemedev`.
- **Bundled interval3**: `@bemedev/interval3` ships inside `@bemedev/app`, so the
  install never queries the registry for it.
- **Contract packaging**: `@bemedev/app-contract` no longer ships a duplicate copy of
  the helpers; they are inlined at build time.
- **Async examples**: `service.send(...)` is awaited in the documentation so state
  reads observe the transition.

### Docs

- Replace the removed `typings(...)` helper with `type(...)` schemas in the Quick
  Start and all examples, add the missing `optional` helper and an upgrade note.

### Refactor

- **Single helper entry point**: every `@bemedev/app-utils-bemedev` import now uses
  `@bemedev/app-contract/bemedev`.

### Dependencies

- Move `@bemedev/interval3` to `dependencies` and `bundledDependencies` of
  `@bemedev/app`.
- Remove `@bemedev/app-utils-bemedev` from the dependencies, peers and bundled
  dependencies of every package.

</details>

<br/>

<details>
<summary>

## **[3.2.0] - 25/11/2026** => _04:14_

</summary>

### Breaking changes

- **Peer dependencies**: `@bemedev/app-contract`, `@bemedev/app-utils-bemedev`,
  `@bemedev/decompose`, `@bemedev/boolean-recursive`, `@bemedev/better-promise` and
  `@bemedev/typings` move to `peerDependencies`; install the ones your machines use
  alongside `@bemedev/app`.
- **Plugin API**: `configureOptions`, `registerPlugins`, `createUtility` and
  `UtilityPlugin` are no longer re-exported. Declare plugins as plain records and
  attach them with `plugins`.

### Features

- **Decompose subpath**: add the `@bemedev/app/decompose` export.
- **Unique typings**: re-export `StateValue`, `NotReadonly` and `TrueObject` from
  `@bemedev/app-utils-bemedev`.

### Refactor

- **Dedicated packages**: shared helpers move to `@bemedev/app-utils-bemedev`, shared
  addons and interpreter types to the options engine, and contract types to
  `@bemedev/app-contract`.
- **Removed local helpers**: `byKey2`, `constructEventMap`, `identity`, `soa` and the
  local environment module are replaced by re-exports from the dedicated packages.
- **Barrel cleanup**: reorder and prune the `#exports`, `#common`, `#sync` and
  `#utils` barrels around the new package boundaries.

### Dependencies

- Adopt the pnpm catalog for every dependency.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[3.1.0] - 22/11/2026** => _00:34_

</summary>

### Breaking changes

- **Contract-driven helpers**: `buildHelpers` now takes
  `{ contract, plugins, legacy }`; the machine surfaces derive the mode and
  configuration from the contract.

### Features

- **Utilities**: re-export `createUtility`, `same`, the plugin registry helpers and
  the utility builder types (`UtilityBuilder`, `UtilityBuilderContext`,
  `UtilityInstance`, `UtilityMode`) from `@bemedev/app-options`.

### Refactor

- **Shared merge helper**: `utils` re-exports `merge2` from
  `@bemedev/app-options/internal` instead of keeping a local copy.

### Dependencies

- Add `@bemedev/app-contract` as a direct dependency, since the root package
  re-exports it and `@bemedev/app-options` declares it as a peer dependency.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[3.0.3] - 17/11/2026** => _13:00_

</summary>

### Dependencies

- **Build Externals**: `@bemedev/interval3` is declared in the package build
  `externals`, so the interval runtime is resolved from the bundled dependency
  instead of being inlined in the published bundle.
- **Dev Utils**: Bump `@bemedev/dev-utils` to `^1.5.4`.
- **Workspace Dependencies**: Bump version to 3.0.3 to align with the workspace
  release.

</details>

<br/>

<details>
<summary>

## **[3.0.2] - 15/11/2026** => _21:37_

</summary>

### Dependencies

- **Bundled Interval**: `@bemedev/interval3` is declared in `devDependencies` again
  while staying in `bundledDependencies`, so it is installed for the build and packed
  into the published tarball without becoming a runtime dependency of the package.
- **Workspace Dependencies**: Bump version to 3.0.2 to align with the workspace
  release.

</details>

<br/>

<details>
<summary>

## **[3.0.1] - 15/11/2026** => _20:22_

</summary>

### Breaking Changes

- **Interval Re-export**: `@bemedev/app/bemedev` re-exports `createInterval3` from
  the `@bemedev/interval3/interval` subpath and no longer re-exports the
  `createInterval` and `create` aliases. Import them from
  `@bemedev/interval3/interval` when the previous names are required.

### Docs

- Update the v3.0.0 migration section of the README with the narrowed interval
  re-export and the `createInterval3` example.

### Dependencies

- **Interval Runtime**: `@bemedev/interval3` becomes a direct `dependencies` entry
  and is bundled instead of injected, so a fresh install no longer snapshots a
  `lib`-less copy of the dependency.
- **Workspace Dependencies**: Bump version to 3.0.1 to align with the workspace
  release.

</details>

<br/>

<details>
<summary>

## **[3.0.0] - 15/11/2026** => _17:57_

</summary>

### Breaking Changes

- **Interval Engine**: `@bemedev/app/bemedev` re-exports `@bemedev/interval3` instead
  of `@bemedev/interval2`. The interval factory now expects its `interval` member as
  a `() => number` function, evaluated on every pass, instead of a fixed `number`.
  Depend on `@bemedev/interval2` directly to keep the previous `setInterval`
  scheduling.
- **Delay Types**: `SyncDelayFunction`, `SyncDelayFunction2`, `SyncDelayFunction3`,
  `AsyncDelayFunction`, `AsyncDelayFunction2`, `AsyncDelayFunction3`, `SyncDelayMap`
  and `AsyncDelayMap` are replaced by `DelayFunction`, `DelayFunction2`,
  `DelayFunction3` and `DelayMap`, shared by synchronous and asynchronous machines.
- **Interpreter Options**: `interpret`, `interpretSync` and `interpretAsync` no
  longer read `exact`, and the third constructor argument is removed. Interval timing
  is always precise, so `exact` is still accepted by `InterpreterOptions` for
  backward compatibility but ignored.
- **Delay Evaluation Types**: `SyncPerformDelay_F` and `AsyncPerformDelay_F` are
  replaced by a single `PerformDelay_F`.
- **Interval Factory Type**: `CreateInterval2_F` now takes `IntervalParams` and
  returns an `Interval3` instance.

### Features

- **Dynamic Activity Delays**: activities recompute their delay on every pass, so a
  delay function can follow the context between two ticks.
- **Delay Range Guard**: an activity whose computed delay is below
  `DEFAULT_MIN_ACTIVITY_TIME` (10 ms) or above `DEFAULT_MAX_TIME_PROMISE` (600 000
  ms) is paused and reports a warning instead of being armed.
- **Bundled Interval**: `@bemedev/interval3` is injected and bundled, so it ships
  with the package and requires no separate installation.

### Docs

- Document the interval engine, the unified delay types and the ignored `exact`
  option, and add a v3.0.0 migration section to the README.

### Refactor

- **Shared Activities Engine**: move `__executeActivities`, `__executeDelay`,
  `__performDelay` and the delay range guard to class `CommonInterpreter`, leaving
  each interpreter to build only its `__executeActivity` callback.

### Dependencies

- **Workspace Dependencies**: Bump version to 3.0.0 to align with the workspace
  release.

</details>

<br/>

<details>
<summary>

## **[2.8.3] - 14/11/2026** => _19:44_

</summary>

### Breaking Changes

- **Removed Exports**: Drop the `isDefined` and `value` guard helpers along with
  their `IsDefinedS_F` and `IsValueS_F` types, the `CheckKeys_F` and `reduceFnMap`
  utility types, and `nothing` from `@bemedev/app/utils`. Import those runtime
  helpers from `@bemedev/app-options/internal` instead.

### Features

- **Contract Entry Points**: Add the `@bemedev/app/options` and
  `@bemedev/app/contract` subpath exports, re-exporting `@bemedev/app-options` and
  `@bemedev/app-contract`. `createMachine` accepts a contract directly and forwards
  its `config` and `types` to the machine builder.

### Docs

- Document `Merge2_F` and its `multiple` property, the `getIO` parameters and the
  `getEntries`/`getExits` returns, and the `__firstTime` constructor parameter.
- Correct the `SubscriberBase` parent-class list, the `@bemedev/app/contract`
  description and the dangling `Action`/`DelayFunction` references in the async
  machine types.

### Refactor

- **Shared Option Types**: Source the transition, guard, action, actor, state and
  machine configuration types from `@bemedev/app-options`, and re-export
  `isTransitionConfig`, `isTransitionArray`, `isSingleOrArrayT`, `isOn`,
  `checkAction`, `checkActions` and `checkValues` from its internal entry instead of
  duplicating them.

### Dependencies

- Replace `@bemedev/app-utils-bemedev` with `@bemedev/app-options`.

</details>

<br/>

<details>
<summary>

## **[2.8.2] - 13/11/2026** => _19:22_

</summary>

### Docs

- Complete the JSDoc surface across the runtime, domain and public layers: document
  every template parameter with its `{@linkcode}` constraint, fill missing
  `@param`/`@returns`/`@throws`, normalize `type`/`interface`/`class` prefixes in
  `{@linkcode}` references, consolidate `@see`, and correct inaccurate or dangling
  links in constants, state, event and transition types.
- Document interpreter, machine and subscriber class members, including private
  context fields and the `AnyInterpreter` properties.

### Dependencies

- Bump `glob` to `^14.0.6`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.8.1] - 12/11/2026** => _16:48_

</summary>

### Fixes

- **Publishing**: Prefix the build artifact glob with `**/` so archived files keep
  their `packages/<name>/lib` path and the publish jobs can find the build output.

### Build

- **Release Workflow**: Delegate publishing to the reusable `publish-vp` workflow,
  add the Vite+ setup step and run the `pretest` task before building.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.8.0] - 12/11/2026** => _16:06_

</summary>

### Features

- **Internal Events**: Event type helpers (`EventsR`, emitter and children configs)
  now carry the optional `__internal` marker, so internal `EventStrings` such as
  `always` and `after` are valid on event objects and reducer maps.

### Fixes

- **Async Emitters**: `next` and `error` emitter handlers now return the result of
  `__performTransitions`, keeping emitter callbacks consistent with the interpreter
  flow.
- **State Values**: `NextStateValue_F` no longer accepts an explicit `undefined`
  target.

### Build

- **Vite+ Migration**: Replaced the pnpm/rolldown/oxfmt/oxlint pipeline with the
  Vite+ toolchain (`vp`). Added `vite.config.ts`, removed `rolldown.config.ts`, and
  turned build plus size checks into a single cached `pack` task.

### Dependencies

- **Runtime**: Bump `@bemedev/typings` to 1.5.0.
- **Dev**: Bump `glob` to 14.0.5, `size-limit` to 14.3.0, `rimraf` to 6.1.4 and
  `tslib` to 2.9.1; rely on the workspace catalog for `vitest` (5.1.0) and Vite+
  (1.6.0).

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.7.2] - 23/10/2026** => _10:39_

</summary>

### Fixes

- **Publish Workflow**: Fixed the release artifact upload, which shipped the whole
  workspace including stale `dist` folders instead of only the compiled `lib` output.
  Published packages now contain the expected build files.

### Dependencies

- **Workspace Dependencies**: Bump version to 2.7.2 to align with the workspace
  release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.7.1] - 21/10/2026** => _16:19_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 2.7.1 to align with the workspace
  release.
- **Dev Dependencies**: Update `vitest` to 5.0.5, `rolldown` to 1.2.14, `size-limit`
  to 14.2.0, `oxfmt` to 0.74.0, `oxlint` to 1.89.0, `@types/node` to 26.6.5,
  `@vitest/coverage-v8` to 5.0.5, `@vitest/ui` to 5.0.5, `globals` to 17.13.0, and
  `tsc-alias` to 1.9.8.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.7.0] - 30/09/2026** => _18:36_

</summary>

### Breaking Changes

- **Remove `AsyncVoidAction_F`**: Removed the deprecated `AsyncVoidAction_F` type.
  Use `AsyncAction_F` instead.

### Features

- **Loop Action Helpers**: Added `_for`, `_while`, and `_doWhile` action helpers to
  both `SyncMachine` and `AsyncMachine`. `_for` repeats a single action a fixed
  number of times, `_while` repeats it while a predicate holds, and `_doWhile` runs
  it at least once. The repeated action may itself be a `batch` action, and each
  iteration reads the context committed by the previous one.
- **New Exported Types**: Exported `SyncForAction_F`, `SyncWhileAction_F`,
  `AsyncForAction_F`, and `AsyncWhileAction_F` types.
- **Conditional Async Options**: `AsyncOptions` arguments are now required when the
  handler returns a `Promise` and rejected for synchronous handlers.

### Docs

- **Machine Options JSDoc**: Enhanced JSDoc annotations across synchronous and
  asynchronous machine option types.

### Refactor

- **In-Place Context Merging**: Batch and loop sub-actions now merge the committed
  context in place after each execution, so following sub-actions observe the updated
  context.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.6.2] - 22/09/2026** => _19:58_

</summary>

### Breaking Changes

- **Remove Timer Actions**: Removed `pauseTimer`, `resumeTimer`, and `stopTimer`
  actions from `ExtendedActionsParams`, `CommonInterpreter`, `SyncInterpreter`, and
  `AsyncInterpreter`.
- **Remove `ScheduledData`**: Removed `ScheduledData` type from machine types and
  package exports.

### Docs

- **Interpreter JSDoc**: Standardized and updated JSDoc annotations across
  `CommonInterpreter`, `SyncInterpreter`, and `AsyncInterpreter`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.6.1] - 22/09/2026** => _18:59_

</summary>

### Breaking Changes

- **Remove `debounce`**: Removed `debounce` action helper and associated types from
  synchronous and asynchronous machine configurations.
- **Remove `toFunction`**: Removed `toFunction` utility helper and `ToFunction_F`
  type from `@bemedev/app/utils`.

### Fixes

- **Merger Accumulation**: Fixed conditional merging and merger array accumulation in
  `AsyncMachine` and `SyncMachine`.
- **`ToEventObject` Type**: Included optional `__internal` event identifier in
  normalized string event objects.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.6.0] - 22/09/2026** => _16:03_

</summary>

### Features

- **Internal Event Routing**: Support `__internal` event identifiers in `EventObject`
  and route internal transitions through `reduceFnMap`, `reduceFnMapFilterArray`, and
  `reduceFnMapFilterObject` for delayed and always transitions.
- **Interpreter Event Dispatch**: Add `__changeEventInternal` to `CommonInterpreter`
  to schedule and propagate internal event changes.

### Fixes

- **Context Mergers**: Fix `SyncMachine` merger accumulation when processing extended
  machine configurations.
- **Delayed Transitions**: Fix `SyncInterpreter` transition scheduling and event
  payload propagation for delayed actions.
- **Event Types Constraint**: Exclude internal `EventStrings` from generic key
  mappings in `_FnMap`, `_FnMapFilterArray`, and `_FnMapFilterObject`.

### Docs

- **`JSDoc`**: Enhance JSDoc typing, tags, and parameter annotations across
  `CommonInterpreter` and `reduceFnMap`.

### Dependencies

- **Workspace Dependencies**: Bump version to 2.6.0 across workspace packages.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.5.0] - 24/08/2026** => _12:32_

</summary>

### Breaking Changes

- **`voidAction` to `action`**: Renamed `voidAction` option helper to `action` across
  synchronous and asynchronous machine configurations.
- **Unified Contexts**: Consolidated public and private context management into a
  unified `Contexts` interface across machines and interpreters.
- **Direct References**: Replaced `clone-deep` with direct object references and
  removed redundant state cloning routines.

### Features

- **Event Builders**: Introduce `always` and `after` event builder utilities to
  construct delimited event strings.
- **Event-Keyed `reduceFnMap`**: Support string event matching and standardized
  payload transformations across `reduceFnMap`, `reduceFnMapFilterArray`, and
  `reduceFnMapFilterObject`.
- **`byKey2` Utility**: Introduce `byKey2` helper for deep object key extraction and
  transformation.
- **`Dequal_F`**: Add `Dequal_F` type definition for customizable deep equality
  comparator functions.
- **`erase` Helper**: Extend `erase` helper support in machine action definitions.

### Docs

- **`JSDoc`**: Add comprehensive JSDoc annotations and `{@linkcode}` references
  across builder functions and primitive types.

### Refactor

- **Transition Keys Generics**: Streamlined generic parameter resolution for machine
  transition keys and state targets.
- **Remove Dependencies**: Removed `clone-deep` and `@types/clone-deep` dependencies.

### Dependencies

- **Workspace Dependencies**: Bump version to 2.5.0 across all workspace packages.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.0.0] - 21/08/2026** => _17:25_

</summary>

### Breaking Changes

- **State Merging (`merge2`)**: Replaced direct and external object merging
  (`deepmerge-ts`) with `@bemedev/decompose`-backed `merge2` across `assign`,
  `filter`, `erase`, `batch`, and interpreter state reconcilers.
- **Interpreter Lifecycle Enforcement**: Enforced strict ready-state verification
  (`isReady`) preventing event emission and dispatch before `service.start()` has
  completed.

### Features

- **`guardBatch`**: Add `guardBatch` combiner supporting recursive boolean evaluation
  (`and`, `or`, nested closures, negation) across synchronous and asynchronous
  machines.
- **`merge2.multiple`**: Introduce multi-path sequential deep merge utility.
- **`ActionResult`**: Upgrade action return contracts to structured `ActionResult`
  with granular `mergers` and `ExtendedActionsParams`.

### Refactor

- **`CommonMachine`**: Standardize `CommonMachine` typing hierarchy, getters, and
  option bindings.
- **`JSDoc`**: Comprehensive JSDoc type-linking standardisation across actions,
  machines, and interpreters.
- **Dependencies**: Remove `deepmerge-ts` dependency in favor of
  `@bemedev/decompose`.

### Dependencies

- **Workspace Dependencies**: Bump version to 2.0.0 across all workspace packages.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.11.0] - 18/08/2026** => _11:15_

</summary>

### Features

- **`filter`**: Enhance `filter` action to support event-keyed function maps
  (`FnMapFilterArray` and `FnMapFilterObject`) with event payload access and `else`
  fallback handlers.
- **`reduceFnMap`**: Introduce `reduceFnMapFilterArray` and `reduceFnMapFilterObject`
  reducers to compile filter function maps.
- **`bemedev`**: Re-export additional utility types from `@bemedev/typings`.

### Refactor

- **`SyncMachine` / `AsyncMachine`**: Update action option type definitions
  `SyncFilterAction_F` and `AsyncFilterAction_F` to accept `FnMap` structures.

### Dependencies

- **Workspace Dependencies**: Bump version to align with the 1.11.0 workspace
  release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.10.0] - 11/08/2026** => _10:27_

</summary>

### Docs

- **`JSDoc`**: Add comprehensive JSDoc annotations and `{@linkcode}` references
  across source files.

### Dependencies

- **Workspace Dependencies**: Bump version to align with the 1.10.0 workspace
  release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.9.4] - 03/08/2026** => _21:09_

</summary>

### Features

- **`CommonInterpreter`**: Add `reset()` and `softReset()` methods to reset service
  state to its initial configuration.
- **`canEvents`**: Replace `canEvent` with `canEvents` to support variadic event
  capability checking.

### Refactor

- **`SyncInterpreter`**: Preserve `mode` and `exact` options when calling `renew`.
- **`CommonMachine`**: Refine `eventsList` typing for better event key extraction.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.9.3] - 02/08/2026** => _21:50_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to align with the 1.9.3 workspace release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.9.1] - 01/08/2026** => _17:20_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to align with `@bemedev/app` `1.9.1`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.9.0] - 30/07/2026** => _17:30_

</summary>

### Refactor

- **Valibot Migration**: Extract Valibot schemas and validation helpers into
  `@bemedev/app-valibot` package.
- **State Schemas**: Streamline machine configuration and interpreter state
  validation.

### Dependencies

- **Workspace Dependencies**: Add `@bemedev/app-valibot` dependency.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.8.1] - 30/07/2026** => _02:40_

</summary>

### Features

- **Swap Helper**: Document and expand `swap` helper integration to showcase usage
  inside `assign`, `guards`, `delays`, and standalone options.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.8.0] - 30/07/2026** => _02:15_

</summary>

### Features

- **Assign Helper**: Add support for multi-variable assignments in state machine
  actions.
- **State Machine Core**: Introduce synchronous (`SyncMachine`) and asynchronous
  (`AsyncMachine`) interpreters with unified `interpret` interface.
- **Async Actions**: Enhance async actions with error handling, timeout options, and
  error propagation (`errorFn`).

### Refactor

- **Machine Actions**: Refactor machine actions to utilize `@bemedev/function-swap`.
- **Node Config**: Streamline `isNodeConfig` checks and state resolution logic.
- **Decompose Integration**: Update `@bemedev/decompose` integration across machine
  type definitions and schemas.

### Dependencies

- **Dependencies**: Update `@bemedev/function-swap` to `^0.2.5` and upgrade
  `rolldown` to `1.2.1`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.7.0] - 02/07/2026** => _10:39_

</summary>

### Features

- **Package Metadata**: Add `homepage` key to `package.json` referencing
  documentation links.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.6.0] - 02/07/2026** => _10:11_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to `1.6.0` to align with the core release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.5.0] - 26/06/2026** => _20:20_

</summary>

### Features

- **Multi-variable assignment**: Support array of keys in `assign` helper for both
  sync and async machines to allow multi-variable assignments.

### Refactor

- **Simplify assign logic**: Remove `expandFnMap` utility and refactor the `assign`
  implementation to use `reduceFnMap` directly.
- **Rename interpreter export**: Rename the internal `interpret` from `#interpreter`
  to `interpretAsync` for consistency with async-specific machine logic.

- <u>Test coverage **_99.86%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.4.0] - 25/06/2026** => _12:05_

</summary>

### Features

- **Atomic state machine verification**: Add support for atomic state machine
  verification and edge cases testing.
- **`any` type validator helper**: Add `any` type validator helper to `typings`.

### Fixes

- **Initial config check**: Handle null/undefined values in initial configuration
  parsing.

### Refactor

- **Simplify test configuration**: Simplify test config by replacing custom TS
  aliases plugin with native `resolve.tsconfigPaths` in `vitest.config.ts`.
- **Remove type assertion**: Remove unnecessary type assertion in
  `valueToNodeConfig`.

- <u>Test coverage **_99.58%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.3.0] - 17/06/2026** => _18:45_

</summary>

### Breaking Changes

- **Update options type parameters**: Rename `error` parameter to `catch` in option
  parameter schemas for `assign`, `voidAction`, and `sendTo` helpers, aligning it
  with the native Promise `.catch` syntax.
- **Refactor engine structure**: Move engine implementation from `src/machine/` to
  `src/asyncMachine/` and update internal exports.

### Features

- **Add `then` chaining support**: Implement the `then` option in `assign` and
  `voidAction` helper options to support executing sequential actions after a promise
  resolves.

### Refactor

- **Update path mappings**: Re-point path aliases `#machine` and `#machines` in
  `tsconfig.json` to the new `src/asyncMachine/` directory and update related
  imports.

- <u>Test coverage **_99.82%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.2.5] - 15/06/2026** => _00:58_

</summary>

### Features

- **Async Predicate Evaluation**: Guards can now return `Promise<boolean>` in
  addition to `boolean`. The `AsyncInterpreter` evaluates all predicates sequentially
  using `await`, enabling async data fetches, token validation, and other async
  checks directly in guard functions
- **`toPredicate.async`**: Expose `_toPredicate.async` and `toPredicate.async`
  variants via `expandFn`, allowing async AND/OR guard composition with full
  error-safety (rejected promises resolve to `false`)
- **`MaybePromise<boolean>` in types**: `AsyncPredicateS`, `AsyncPredicateS3`, and
  `AsyncPerformPredicate_F` now accept `MaybePromise<boolean>` instead of `boolean`,
  aligning the type surface with runtime behaviour

### Refactor

- **Error Handler Signatures**: `errorFn` in async machine actions now follows a
  two-step curried signature — `errorFn(error)` returns an action function
  `(state) => Promise<result>`, making error handlers composable and consistent with
  the action pipeline
- **`#performPredicates` made async**: The private predicate runner in
  `AsyncInterpreter` is now `async` and short-circuits on the first `false` result
  (fail-fast semantics)
- **`__performFinally` made async**: The finally handler in `AsyncInterpreter` now
  properly `await`s actions and predicate checks
- **`toPredicateFn` override**: `AsyncInterpreter` overrides `toPredicateFn` to use
  `toPredicate.async` instead of the sync variant

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.2.4] - 09/06/2026** => _19:38_

</summary>

### Features

- **Machine Property**: Add `machine` getter to `CommonInterpreter` class returning
  the underlying machine instance

### Refactor

- **Centralized Constants**: Move `TIME_TO_RINIT_SELF_COUNTER` constant from
  interpreter modules to centralized `packages/app/src/constants/numbers.ts` file
- **Interpreter Generics**: Refactor `constructTests` utility signature in fixtures
  to accept `SyncInterpreter` or `AsyncInterpreter` with explicit type parameters,
  improving type safety and inference

- <u>Test coverage **_99.89%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.2.2] - 08/06/2026** => _22:15_

</summary>

### Features

- **Strict Schema Verification**: Update `Config_Schema` and `NodeConfig_Schema` to
  use stricter `NodeConfig2` type mapping
- **Strict Parsing Context**: Update `ParseTreeContext` type definitions to use the
  new `NodeConfig3` type to align with stricter validation constraints
- **Export Stricter Config Types**: Add `NodeConfig2`, `NodeConfig3` and
  `CommonConfig2`, `CommonConfig3` exports to the package root

### Fixes

- **CLI Binary Permissions**: Update build script to execute
  `chmod +x lib/cli/index.js` to ensure CLI binary has execution permissions

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.2.1] - 08/06/2026** => _21:44_

</summary>

### Dependencies

- **Workspace Protocols**: Update workspace protocols to use range specifiers
  (`workspace:^`) for workspace-managed packages

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.2.0] - 08/06/2026** => _21:30_

</summary>

### Features

- **betterTimeout**: Add custom timeout utility that rejects with a specific
  `MAX_EXCEEDED` error or custom error handler
- **NoExtraKeysConfig**: Implement compile-time type validation enforcing strict
  object shape constraints on state machine configurations
- **Valibot Schemas**: Integrate `valibot` schema definitions for runtime validation
  of states, transitions, actions, and guards
- **Asynchronous Delays**: Add asynchronous delay options support to the interpreter

### Refactor

- **Simplified Machine Types**: Remove generic events and actors maps from root
  machine and interpreter definitions to simplify type hierarchy and internals
- **Standardized Schemas**: Align naming conventions for internal transition and
  state validation schemas

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.1.5] - 01/06/2026** => _22:04_

</summary>

- Breaking: Rename async machine helper types to explicit `Async*` names and remove
  legacy aliases from exported type surface
- Add: Re-export core utility helpers (`expandFn`, `switchValue`, `toArray`,
  `tupleOf`, and related helpers) from the package root entrypoint
- Update: Expand exported type utilities for events, guards, delays, emitters,
  transitions, actions, and interpreter internals
- Refactor: Move shared `ByKey_F` typing helper to common types and align internal
  imports to shared machine/common modules
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.1.4] - 01/06/2026** => _20:05_

</summary>

- Dependencies: Update Vitest stack to `4.1.8` (`vitest`, `@vitest/ui`,
  `@vitest/coverage-v8`)
- Dependencies: Update Ox tooling (`oxfmt` to `0.53.0`, `oxlint` to `1.68.0`)
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.1.3] - 01/06/2026** => _06:14_

</summary>

- Fix: Add explicit module entry points (main, types, module fields) in package.json
  for improved module resolution
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.1.2] - 31/05/2026** => _19:26_

</summary>

- Refactor: Migrate interpreter and machine types to common module exports for
  improved accessibility
- Refactor: Rename internal CollectedService to CommonCollectedService for
  consistency
- Refactor: Update PrimitiveObject type imports to use @bemedev/typings
- Fix: Adjust build script formatting
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.1.1] - 31/05/2026** => _17:20_

</summary>

- Fix module declaration to use `~types` instead of `@bemedev/app`
- Adjust build scripts to ensure type declaration generation in pretest phase
- Update TypeScript configuration for proper module resolution
- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>
## **[1.1.0] - 31/05/2026** => _14:30_

</summary>

### Features

- **CLI Binary**: Package now includes executable CLI entry point (`bin` field),
  allowing direct invocation via `npx @bemedev/app` or global installation
- **CLI Commands**: Introduce `generate` and `watch` commands for machine files with
  fast-glob pattern matching
- **Sync Interpreter**: Implement synchronous interpreter for state machine
  interpretation
- **Sync Machine**: Add synchronous machine implementation for sync-only state
  management
- **Expression Evaluation**: Support spread operators and enhance expression
  evaluation capabilities
- **API Methods**: Enhance `addOptions` and `provideOptions` methods across
  interpreters and machines

### Fixes

- **Error Handler**: Fixed error handler for unhandledRejection in Vitest
  configuration
- **Package Manager**: Fixed package manager initialization and import handling in
  CLI generator
- **CLI Paths**: Fixed file exclusion paths for CLI files in Vitest configuration

### Refactoring

- **Tests**: Reorganized test structure with separate `async/` and `sync/` test
  directories
- **Examples**: Removed `examples/tan-solid/` directory for simplified project
  maintenance
- **CLI Constants**: Refactored to use centralized `LIB` variable for consistency

### Documentation

- **DevContainer**: Enhanced container configuration with improved settings
- **Types**: Updated type definitions and improved type safety for pContext

### Dependencies

- **fast-glob**: Added for advanced pattern matching in CLI commands
- **Typings**: Updated @bemedev/typings dependency

- <u>Test coverage **_99.89%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.0.0] - 29/05/2026** => _22:26_

</summary>

### Features

- **Interpreter**: Implement unified interpret function for sync and async contexts.
- **Sync**: Introduce `SyncMachine` and related types for synchronous state
  management.
- **Actions**: Enhance `expandFnMap` to support synchronous actions.
- **Hooks**: Add utility hooks for scroll, sleep, and window management.
- **State Management**: Add interpreter and subscriber types for enhanced state
  management, and `ScheduledData` type.
- **Documentation**: Add project overview and conventions in `GEMINI.md`.
- **Environment**: Enhance devcontainer configuration with increased CPU, additional
  extensions, and optimized type checks.

### Updates

- **Typings**: Update `@bemedev/typings` to version 1.2.0 and adjust CI scripts.

### Refactors

- **Machine**: Streamline machine class by removing deprecated properties and
  methods, rename private methods to protected.
- **Interpreter**: Clean up imports and remove deprecated methods in
  `SyncInterpreter`.
- **Checks**: Simplify `isNodeConfig` and related checks, remove unused strict and
  `__longRuns` properties.
- **Guards**: Update `isAfter` function to use `Object.values` for key checks.
- **Utilities**: Reorganize async utilities and tests.

- <u>Test coverage **_95.09%_**</u>

</details>

<br/>

<details>
<summary>

## **[0.1.5] - 24/05/2026** => _14:30_

</summary>

> 🚀 **Stable release** — CLI extraction, test infrastructure upgrade, and enhanced
> developer experience.

### Breaking Changes

- **CLI Removal**: Remove embedded CLI commands from core package; use external
  `@bemedev/app-cli` package instead (`generate` and `generate:watch` scripts now use
  `pnpm dlx @bemedev/app-cli`).

### Features

- **Error Handling**: Add `unhandledRejection` utility to fixtures for robust
  unhandled promise rejection tracking in tests.

### Updates

- **Test Infrastructure**: Upgrade Vitest from `3.2.4` to `4.1.7` and
  `@vitest/coverage-v8`, `@vitest/ui` to `4.1.7` for enhanced testing capabilities.
- **Build Tools**: Update `oxfmt` to `0.51.0` and `oxlint` to `1.66.0` for improved
  code formatting and linting.
- **Development Experience**: Enhance devcontainer configuration with optimized
  extension handling and CI/admin scripts refinement.
- **Dependencies**: Update `typescript` to `6.0.3`, `tsx` to `4.22.3`, `@types/node`
  to `25.9.1`, `rolldown` to `1.0.2`, and typings utilities for consistency.

### Refactors

- **CLI Migration**: Move generate/watch functionality to external `@bemedev/app-cli`
  package.
- **Scripts**: Refactor CI and admin scripts for cleaner separation of concerns.
- **Type Exports**: Consolidate registry implementation into `registry.types.ts`.

### Dependencies

- **Added**: `@bemedev/app-cli@^0.2.2`, `@bemedev/better-set@^0.2.1`,
  `@bemedev/pipe@^1.6.1`, `cmd-ts@^0.15.0`, `valibot@^1.4.0`.
- **Updated**: All core and dev dependencies to latest stable versions.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[0.1.4-canary] - 22/05/2026** => _11:44_

</summary>

> ⚠️ **Canary update** — unstable release with package exports and typing
> improvements.

### Features

- **Exports**: Add new public exports from `src/index.ts` and `src/types/index.ts`
  for `EventArgObject`, `EventObject`, `EventsMap`, `AllEvent`, `InitEvent`,
  `MAX_EXCEEDED_EVENT_TYPE`, state/node config types, emitter helpers, and guard
  predicate utilities.
- **Type utilities**: Export `inferSh` from `@bemedev/typings` through
  `src/utils/typings.ts`.

### Updates

- **Package exports**: Expose `./constants` in `package.json` to support package-wide
  `constants` imports.

</details>

<br/>

<details>
<summary>

## **[0.1.3-canary] - 21/05/2026** => _22:11_

</summary>

> ⚠️ **Canary update** — unstable release with package, export and tooling
> improvements.

### Features

- **Public Exports**: Add public type exports in `src/index.ts` to expose `Action2`,
  `ActorsConfigMap`, `ToEventObject`, `ToEvents`, `DelayFunction2`,
  `EmitterFunction2`, and `PredicateS` to package consumers.
- **Devcontainer**: Add a development container configuration
  (`.devcontainer/devcontainer.json`) for seamless out-of-the-box development
  environments.

### Fixes

- **Repository URL**: Fix repository URL in `package.json` pointing to correct repo
  (`github.com/chlbri/app`).
- **Build Script**: Remove `generate` command execution from the main `build` script
  in `package.json` for a cleaner, faster build pipeline.

### Refactors

- **Migration**: Migrate configuration files and documentation from `.claude/` to
  `.agents/` directory structure.
- **Verification**: Enhance development workflows with a spacing verification
  utility.
- **Tooling**: Streamline devcontainer specs for increased memory/CPU allocation and
  optimize VSCode configuration settings.

### Dependencies

- **Package Manager**: Update workspace to explicitly declare and use `pnpm` as the
  package manager.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[0.1.2-canary] - 21/05/2026** => _17:16_

</summary>

> ⚠️ **Canary update** — unstable release with package and tooling improvements.

### Refactors

- **parseTree**: adopt new `@bemedev/pipe` Monad APIs (`monad`, `toggleMonad`) in
  `src/utils/parseTree.helpers.ts`

### Dependencies

- **Dependencies**: update `@bemedev/better-set` to `^0.2.1`, `@bemedev/pipe` to
  `^1.6.1`, `@bemedev/typings` to `^0.5.5`, `nanoid` to `^5.1.11`
- **Dev tooling**: update `rolldown` to `1.0.2`, `vitest` to `^4.1.7`, `oxlint` to
  `^1.66.0`, `oxfmt` to `^0.51.0`, `@types/node` to `^25.9.1`, and other developer
  utilities

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[0.1.1-canary] - 24/04/2026** => _10:00_

</summary>

> ⚠️ **Canary update** — unstable release with package and tooling improvements.

### Updates

- **Version**: bumped from `0.1.0-canary` to `0.1.1-canary`
- **Package**: added modern `exports` map and improved `generate` script support
- **Dependencies**: updated `@bemedev/dev-utils`, `@vitest/coverage-v8`,
  `@vitest/ui`, `vitest`, `@bemedev/pipe`
- **Add**: `@bemedev/app-cli` and `@bemedev/better-set`
- **Note**: CLI helpers and type-generation tooling are delivered via the companion
  `@bemedev/app-cli` package, a complementary library for better typing similar to
  TanStack Start
- **Dev tooling**: align build/test tooling with the rewritten package structure

</details>

<br/>

<details>
<summary>

## **[0.1.0-canary] - 23/04/2026** => _10:00_

</summary>

> ⚠️ **Complete rewrite** — unstable canary version intended for testers. Do not use
> in production.

### Breaking Changes

- **Rename**: package renamed from `app-ts` to `@bemedev/app`
- **Version**: reset to `0.1.0-canary` (new version line)
- **Node.js**: minimum version raised from ≥ 22 to ≥ 24
- **TypeScript**: upgraded to TypeScript 6.x (≥ 6.0.3)
- **Removed** `src/actor.types.ts` — types merged into `src/actors/types.ts`
- **Removed** `src/machine/registry.ts` — replaced by `src/registry.ts`
- **Test convention**: machine fixtures are now in `*.machine.ts` files separate from
  `*.test.ts` files

### New Features

- **`registry.ts`**: global machine registry exported from the package —
  `registerMachine`, `getMachine`, `MACHINES`, `Register` interface (augmentable via
  `declare module`)
- **`actors/` module**: `reduceActors`, `reduceChild`, `reduceEmitter` — reduces
  actor configurations (emitters and children) into sets of actions, guards and
  targets
- **`utils/parseTree.ts`**: full traversal of a machine config — extracts all paths,
  actions, guards, emitters, children, delays, events, tags and pContext keys in a
  single call
- **`utils/set.ts`**: `BetterSet<T>` class — enhanced Set with custom equality,
  iterable, extended API (`add`, `has`, `values`, `size`, `isEmpty`, `toArray`,
  `map`, `filter`)
- **`utils/reduceDescribers.ts`**: `reduceDescribers` utility to flatten describer
  configurations without duplicates
- **`guards/helpers/reduceGuards.ts`**: `reduceGuards` — recursively flattens AND/OR
  guard unions into a flat array of `WithDescriber[]`, without duplicates
- **`transitions/functions/reduceTransitions.ts`**: `reduceTransitions` — extracts
  targets, actions and guards from a list of transition configurations
- **`transitions/functions/reduceTransitionsConfig.ts`**: `reduceTransitionsConfig` —
  reduces a transition map by event
- **`states/functions/reduceActivity.ts`**: `reduceActivity` — reduces the activity
  configurations of a state
- **CLI**: `--dry-run` flag on the `generate` command — prints output without writing
  to disk
- **CLI**: `dev` alias for the `watch` command
- **CLI**: machine detection pattern extended — `*.machine.ts` and `*.fsm.ts`

### Refactors

- `cli/core/generator.ts` fully rebuilt around `parseTree` for more reliable and
  complete type extraction
- `flatMap` (states) refactored via `expandFn` — centralised logic
- `Machine` class: enriched generic parameters (`AllPaths`, `Eo`)
- `Interpreter`: event and actor type handling refined
- `transitions/` module reorganised with modular reduction logic
- `utils` exports simplified: `buildPaths` now exported directly from
  `src/utils/index.ts`
- `typings` helpers rewired for stricter `actorsMap` inference and cleaner type
  utilities in `src/utils/typings.ts`

### Dependencies

- **Update**: `rolldown` 1.0.0-rc.16 → 1.0.0-rc.17
- **Update**: `typescript` ^5.x → ^6.0.3
- **Add**: `rimraf` ^6.1.3 (dev)
- **Update**: `@types/node` → ^25.6.0
- **Update**: `oxlint` → ^1.61.0, `oxfmt` → ^0.46.0

- <u>Test coverage **_100%_**</u>

</details>

<br/>

## License

MIT

<br/>

## Author

chlbri (bri_lvi@icloud.com)

[My GitHub](https://github.com/chlbri?tab=repositories)

[<svg width="98" height="96" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z" fill="#24292f"/></svg>](https://github.com/chlbri?tab=repositories)

<br/>

## Links

- [Documentation](https://github.com/chlbri/app/blob/main/packages/reactjs/README.md)
