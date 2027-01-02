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

### Dependencies

- **Workspace Dependencies**: bump version to `5.0.0` to align with the workspace
  release. No runtime change.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[5.0.0-beta-02] - 02/01/2027** => _12:59_

</summary>

### Breaking changes

- **Sync/async aliases removed**: `AsyncAddons`, `SyncAddons`, `AsyncGuardUnion`,
  `SyncGuardUnion`, `AsyncOptionsHelpers` and `SyncOptionsHelpers` are removed;
  `Addons`, `GuardUnion` and `OptionsHelpers` are the single surfaces.

### Fixes

- **Event list deduplication**: `constructEventsMap` removes duplicate event names
  while preserving first-seen order across nested states.

### Refactor

- **Single options engine**: rename `createSyncUtilities` to `createUtilities` and
  drop the remaining async/sync helpers.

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

### Refactor

- **Sync-only options engine**: remove `internal/async.ts` and `AsyncOptions`; action
  and guard signatures are synchronous and async work belongs to promise actors.
- **Promise plugin surface**: update addon and plugin types to expose the `promises`
  actor kind and its registered option names.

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

### Fixes

- **Async `assign` inference**: the `assign` function-map overloads no longer
  suppress inference, so async handlers expose their required `catch` options.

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

### Dependencies

- **Workspace Dependencies**: bump version to 4.5.0 to align with the workspace
  release. No runtime change.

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

- **Unified helper aliases**: `SyncAssign` and `AsyncAssign` are removed in favor of
  `Assign`; `AsyncActionHelper` is renamed to `ActionHelper`. Helper aliases collapse
  into contract-aware `PredicateS3`, `Action2`, `GuardUnion` and `Assign`, with
  syncness derived from `IsSync` / `MaybePromise2`.
- **`TraversableTuple` moved**: the type now lives in the actions addon types.
- **Options surface**: `SimpleMachineOptions2` is replaced by `AnyMachineOptions`
  from `@bemedev/app-contract`.

### Fixes

- **Plugin merge**: `MergeOptions` preserves concrete plugin records when merging
  any-valued signatures.

### Docs

- **JSDoc and README**: documented the addon action types and aligned the sync/async
  table with `SyncAddons` / `AsyncAddons`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.3.0] - 12/12/2026** => _20:55_

</summary>

### Breaking Changes

- **`buildHelpers` removed**: the exported `buildHelpers` factory and its
  `BuildHelpersOptions` type are gone. `createHelpers(contract)` is now internal to
  the package.
- **`same` helper removed**: declare utilities directly as `{ sync, async }` pairs
  instead of wrapping a single implementation with `same(fn)`.
- **Plugins are not merged here**: plugins are plain records carried by machine
  options; the engine no longer applies plugins or caches helpers.

### Docs

- **JSDoc**: document the `resend`, `forceSend` and activity/timer action factories.

### Refactor

- **Explicit utility pairs**: the internal sync, async and common helpers declare
  their `{ sync, async }` implementations directly, removing the `same` indirection.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.2.0] - 12/12/2026** => _19:26_

</summary>

### Breaking Changes

- **Plugins folded in**: the former plugin packages are merged into
  `@bemedev/app-options`. Import plugins from `@bemedev/app-options/plugins`.
  `createUtilities` and the `utility/` helpers are removed.
- **`OptionsPlugin` type removed**: plugin typing no longer flows through a generic
  parameter.

### Features

- **Recursive options builder**: `createOptions` returns a chainable callable whose
  `provide` and `provideOptions` accumulate a frozen `_legacy`, merging actions,
  guards, delays and actors with the latest values winning.
- **`MergeOptions`**: new exported type that concatenates the option records of two
  options surfaces, with incoming keys overriding existing ones.

### Docs

- **JSDoc**: document the plugin merge types, legacy options and the recursive
  `createOptions` builder.

### Refactor

- **Internals**: `engine`, `async`, `sync` and the checker helpers replace
  destructuring defaults with explicit nullish checks.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.1.7] - 12/12/2026** => _11:27_

</summary>

### Dependencies

- **Workspace Dependencies**: bump version to 4.1.7 to align with the workspace
  release of `@bemedev/app`. No runtime change.

</details>

<br/>

<details>
<summary>

## **[4.1.6] - 10/12/2026** => _23:23_

</summary>

### Dependencies

- **Workspace Dependencies**: bump version to 4.1.6 to align with the workspace
  release of `@bemedev/app`. No runtime change.

</details>

<br/>

<details>
<summary>

## **[4.1.5] - 09/12/2026** => _09:09_

</summary>

### Dependencies

- **Workspace Dependencies**: bump version to 4.1.5 to align with the workspace
  release of `@bemedev/app`. No runtime change.

</details>

<br/>

<details>
<summary>

## **[4.1.3] - 04/12/2026** => _07:22_

</summary>

### Dependencies

- **Workspace Dependencies**: bump version to 4.1.3 to align with the workspace
  release of `@bemedev/app`. No runtime change.

</details>

<br/>

<details>
<summary>

## **[4.1.0] - 01/12/2026** => _02:17_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 4.1.0 to align with the workspace
  release of `@bemedev/app`. No runtime change.

</details>

<br/>

<details>
<summary>

## **[4.0.2] - 30/11/2026** => _19:50_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 4.0.2 to align with the workspace
  release of `@bemedev/app` and promote the 4.0.0 beta line to stable. No runtime
  change since `4.0.0-beta-02`.

</details>

<br/>

<details>
<summary>

## **[4.0.0-beta-02] - 28/11/2026** => _12:50_

</summary>

### Breaking changes

- **String-only actions**: `checkAction` accepts plain action names, and the checker
  primitives no longer recognize `Describer` objects.
- **Child configs**: `description` is removed from the allowed child actor keys and
  from the validated shape.

### Refactor

- Rename the `@bemedev/boolean-recursive/async` import alias to `bool`.

</details>

<br/>

<details>
<summary>

## **[3.3.1] - 26/11/2026** => _18:31_

</summary>

### Breaking changes

- **4.0.0 roadmap — AI agents first** (upcoming): the next major of the
  `@bemedev/app` family — `@bemedev/app-contract` included — focuses on AI agents and
  removes `description` from **every** token — **actions included** — in contracts
  and machines alike. The `{ name, description }` (`Describer`) form is no longer
  accepted: actions and guards are referenced by their plain string name, while
  states, actors, activities and transitions keep their shape minus the field.
  Descriptions for any token are added with the new `describe` method, available on
  both contracts and machines.
- **ESM-only**: the CommonJS export conditions were removed from every subpath.
- **Peer removed**: `@bemedev/app-utils-bemedev` is no longer a peer; the helpers
  come from `@bemedev/app-contract/bemedev`.

</details>

<br/>

<details>
<summary>

## **[3.2.0] - 25/11/2026** => _04:14_

</summary>

### Breaking changes

- **Plugins are utility maps**: a plugin is now the value returned by
  `createUtilities`, so the `name`, `requires`, `override` and `create` fields are
  gone. Plugins are applied in the order they are given, and a plugin can never
  replace a default addon.
- **Removed global registry**: `configureOptions`, `registerPlugins`, `useAll`,
  `createUtility` and the `./function-swap` subpath are removed. Chain plugins with
  `.use()` and build them with `createUtilities`.

### Features

- **Inline plugins**: `.use()` accepts a builder receiving the contract and the
  utilities built so far, in addition to plugin maps.
- **Contract-first types**: `OptionsPlugin`, `PluginAddons`, `Addons` and the utility
  types come from the shared plugin types and derive from the contract.

### Refactor

- **Extracted engine**: the plugin runtime and the addon definitions move to a shared
  plugin module; this package keeps the options builder and re-exports.
- **Trimmed internals**: remove the embedded addons, `reduceFnMap`, environment and
  event constant modules.

### Dependencies

- Add the shared plugin package and move `@bemedev/app-utils-bemedev`,
  `@bemedev/typings` and `@bemedev/decompose` to peer dependencies.
- Adopt the pnpm catalog for every dependency.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[3.1.1] - 22/11/2026** => _00:59_

</summary>

### Docs

- **README**: Remove the obsolete v3.0.0 breaking-changes section. The delay types
  re-exported from `@bemedev/app-contract` were renamed in v3.0.0, so the migration
  note no longer describes the current API.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[3.1.0] - 22/11/2026** => _00:34_

</summary>

### Breaking changes

- **Utility package merged**: `@bemedev/app-utility` is merged into
  `@bemedev/app-options`; the utility package is removed. Import `createUtility`,
  `same`, utility types and plugin types from `@bemedev/app-options`.
- **Required builder context**: `createUtility(context, ...plugins)` now requires a
  `{ contract }` context; the former optional `Partial` context is gone.
- **Contract-driven helpers**: `buildHelpers` accepts
  `{ contract, plugins, legacy }`; `config` and `mode` are derived from the contract.
- **Contract-typed utilities**: `UtilityContext.contract` and
  `UtilityPlugin<Adds, Ct>` are typed from `@bemedev/app-contract`.

### Features

- **Plugins**: `createOptions(contract, ...plugins)`, `.use()` and `.useAll()` add
  helpers to the option surface with full type inference.
- **Global registry**: `configureOptions` and `registerPlugins` apply plugins to
  every build at library level.
- **Engine**: `buildHelpers({ contract, plugins, legacy })` is the single builder
  behind every derived API. The execution mode and the event list are derived from
  the contract.
- **Utilities**: helper surfaces are derived from one descriptor map per mode, so
  synchronous and asynchronous helpers no longer drift.
- **`createUtility`**: contract-aware utility builder. The context (`{ contract }`)
  is required, the built-in helpers are always seeded, and registered plugins are
  applied automatically. Utility plugins receive the contract, its config, the
  derived events, the legacy options and the built utilities.
- **Cache**: resolved helpers are cached by contract and plugin signature; the
  registry version invalidates the cache.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[3.0.3] - 17/11/2026** => _13:00_

</summary>

### Dependencies

- **Build Externals**: `@bemedev/app-utils-bemedev` is declared in the package build
  `externals`, so the bundled utilities are resolved from the bundled dependency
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

- **Bundled Utilities**: `@bemedev/app-utils-bemedev` is declared in
  `devDependencies` again while staying in `bundledDependencies`, so it is installed
  for the build and packed into the published tarball without becoming a runtime
  dependency of the package.
- **Workspace Dependencies**: Bump version to 3.0.2 to align with the workspace
  release.

</details>

<br/>

<details>
<summary>

## **[3.0.1] - 15/11/2026** => _20:22_

</summary>

### Build

- **npm Publication**: `@bemedev/app-options` is now built and published by the
  release workflow, with its artifacts pre-staged alongside the other packages before
  upload.

### Dependencies

- **Bundled Utilities**: `@bemedev/app-utils-bemedev` becomes a direct `dependencies`
  entry instead of an injected dev dependency, so the bundled copy survives a fresh
  install and `pnpm pack` follows the workspace link.
- **Workspace Dependencies**: Bump version to 3.0.1 to align with the workspace
  release.

</details>

<br/>

<details>
<summary>

## **[3.0.0] - 15/11/2026** => _17:57_

</summary>

### Breaking Changes

- **Unified Delay Types**: `@bemedev/app-contract` renames the delay types it
  re-exports. `SyncDelayFunction3` and `AsyncDelayFunction3` become `DelayFunction3`,
  while `SyncDelayFunction2` and `AsyncDelayFunction2` become `DelayFunction2`.
  Synchronous and asynchronous machines share the same delay signature, so the
  flavor-suffixed names no longer exist.

### Dependencies

- **Workspace Dependencies**: Bump version to 3.0.0 to align with the workspace
  release.

</details>

<br/>

<details>
<summary>

## **[2.8.3] - 14/11/2026** => _19:44_

</summary>

### Features

- **Initial Release**: Publish `@bemedev/app-options`, the contract-driven option
  package extracted from `@bemedev/app-utils-bemedev`. `createOptions(contract)`
  builds the object returned by `machine.createOptions` without a machine instance,
  the contract's `sync` flag selecting the synchronous or asynchronous surface.
- **Contract Re-exports**: Re-export every `@bemedev/app-contract` export from the
  package root, so consumers only depend on `@bemedev/app-options`.
- **Internal Entry**: Expose the shared runtime helpers (`merge2`, `expandFn`,
  `reduceFnMap`, the checkers and `nothing`) from `@bemedev/app-options/internal`.

### Fixes

- **Filters**: Preserve defined values when filtering object contexts, ignoring
  `undefined` and `null` entries instead of treating them as objects.
- **Action Checks**: Turn `checkAction` into a type guard narrowing to `string` or
  `Describer`.

### Docs

- Document the package, its option surfaces and every internal checker.

</details>

<br/>
