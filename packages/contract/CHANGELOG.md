# Changelog

## CHANGELOG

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

- **Promise source signal**: `PromiseFunction` accepts an optional `AbortSignal` as
  its second argument.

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

- **`PromiseConfig` requires a handler**: a promise actor must declare at least one
  of `then`, `catch` or `finally`.

### Features

- **Promise type helpers**: add `PromiseReturn` and `PromiseError` to read the
  resolved and rejected types of a promise actor, plus `EventListOf` for the runtime
  event-name union excluding internal lifecycle events.
- **Typed promise sources**: add `PromiseSourcesMap` and use it for `PromisesMap` so
  promise sources correlate with the promise definitions in the contract actors map.
- **`catch` events when declared**: only generate the `::catch` event when the
  promise config declares a `catch` transition.

### Docs

- **JSDoc**: restore the `ContractTypesFromRegister` doc block and document the
  registry helper types.

### Refactor

- **Bundled utility dependency**: move `@bemedev/app-utils-bemedev` to runtime
  dependencies and bundle it into the package.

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
- **Whole-machine `Register`**: `Register` entries now carry the full typing surface
  (`context`, `pContext`, `eventMap`, `actorsMap`, `tags`, `paths`, `events`,
  `options`), so named `createContract('name', config)` calls are fully typed without
  the third `types` argument.
- **Simplified typings**: fewer generic parameters must be named explicitly.

### Features

- **`RegisterType` full surface**: add the `RegisterType` type recording the complete
  typing surface for each registry entry.
- **Registered promise actors**: expose `promises` in `RegisterOptions` and in the
  contract options surface.

### Refactor

- **Single options surface**: derive action and guard signatures directly from a sync
  contract; drop the `sync` flag from contract types.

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

- **Registered option names on contracts**: contract types now expose `optionNames`
  for named contracts and `describe` keys are constrained to the registered option
  identifiers through `ContractOptionNamesOf`, falling back to the options surface
  for unnamed contracts.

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

- **`*Of` helper suffix**: `ContractEvents`, `ContractContext`, `ContractPContext`,
  `ContractTags`, `ContractPaths`, `ContractOptions`, `ContractEventArg`,
  `ContractEventsMap`, `ContractActorsMap`, `ContractEventType`, `ContractSync`,
  `ContractDescriptions`, `ContractEventKeys` and `ContractConfig` are renamed to
  their `*Of` variants; the old names are removed.
- **Unified sync/async aliases**: `Sync/AsyncAction2`, `Sync/AsyncPredicateS*`,
  `Sync/AsyncEmitterFunction`, `Sync/AsyncEmittersMap`, `Sync/AsyncChildFunction2`,
  `Sync/AsyncMachineOptions2` and `Sync/AsyncSimpleMachineOptions` are replaced by
  `Action2`, `PredicateS*`, `EmitterFunction`, `EmittersMap`, `ChildFunction2`,
  `MachineOptions2` and `SimpleMachineOptions`. `SimpleMachineOptions2` is replaced
  by `AnyMachineOptions`.
- **`MaybePromise2` arity**: the type now takes a contract and a value type; its
  third type parameter is removed.

### Features

- **New helpers**: `ContractDescriptionsOf`, `ContractEventKeysOf`, `IsSync` and
  `_ActionResult`; description helpers `SimpleHelper` and `SimpleDescriptionProps`.

### Refactor

- **Contract helpers module**: contract-like helpers moved to
  `internal/contractLike.ts` and are exported type-only.
- **JSDoc**: documented the new contract helpers and description types.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.3.0] - 12/12/2026** => _20:55_

</summary>

### Docs

- **Registry target**: document that CLI-generated declarations now live in
  `app.gen.ts` and register machines and contracts in the single `Register` interface
  of `@bemedev/app-contract`.

### Refactor

- **CLI compatibility**: the README describes the merged single-pass generation that
  handles both `createMachine` and `createContract` calls.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.2.0] - 12/12/2026** => _19:26_

</summary>

### Breaking Changes

- **Actor configs simplified**: `CommonActor` is removed; `EmitterConfig` and
  `ChildConfig` no longer intersect an empty actor base.

### Features

- **Shared primitives**: add `AnyRecord`, `EmptyObject` and `EmptyO` to the internal
  primitives module and reuse them across events and options.
- **Plugin records**: machine option types accept an optional `plugins` record.

### Docs

- **JSDoc**: document `AnyRecord` and the shared empty-object primitives.

### Refactor

- **Options and event types**: reuse `AnyRecord` and the shared `EmptyObject` instead
  of redefining them.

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

### Features

- **Simple state types**: add `SimpleCommonState` and `SimpleState`, the
  contract-agnostic state shapes consumed by simple subscribers.
- **Option records**: add `ExtendedRecord`, letting machine option records accept the
  registered keys plus arbitrary string keys.
- **Event map handlers**: `FnMap` keys handlers from the contract event map and
  accepts `::on::`, `::next` and `::error` entries.

### Docs

- **JSDoc**: document the simple state and extended record types.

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
  change since `4.0.0-beta-03`.

</details>

<br/>

<details>
<summary>

## **[4.0.0-beta-03] - 30/11/2026** => _17:21_

</summary>

### Dependencies

- Bundle `@bemedev/app-utils-bemedev` through `bundleDependencies` so the package
  resolves its helpers when installed standalone.

</details>

<br/>

<details>
<summary>

## **[4.0.0-beta-02] - 28/11/2026** => _12:50_

</summary>

### Breaking changes

- **No more describers**: remove `Describer` and `WithDescriber`. Action, guard,
  activity, transition and actor configurations only accept plain strings, and the
  `description` field is gone from every config type.

### Features

- **`describe` on contracts**: add `Contract.describe`, merging a typed description
  hierarchy that is cumulative across calls.
- **Description hierarchy types**: add `DescriptionProps` and `Helper` to describe
  states, guards, actions, delays, events, children and emitters, plus the
  `mergeDescriptions` runtime merger.
- **New contract helpers**: add `ContractDescriptions` and `ContractEventKeys`, and
  type event descriptions by the contract event keys.
- **Options surface**: keep `describe` in `ContractSurface` so options resolution
  preserves the contract API.

### Docs

- Document `RegisterType` and `ContractEventKeys`.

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
- **Inlined helpers**: `@bemedev/app-utils-bemedev` is no longer a bundled
  dependency; its helpers are inlined at build time and exposed through
  `@bemedev/app-contract/bemedev`.

</details>

<br/>

<details>
<summary>

## **[3.2.0] - 25/11/2026** => _04:14_

</summary>

### Features

- **Subpath exports**: add `@bemedev/app-contract/bemedev`,
  `@bemedev/app-contract/internal`, `@bemedev/app-contract/registry`,
  `@bemedev/app-contract/typings` and `@bemedev/app-contract/types`.
- **Register interface**: expose `Register` as an augmentable interface, matching the
  TanStack Start pattern used by the CLI-generated `app.contract.gen.ts`.

### Refactor

- **Internal split**: contract, options, events and edge helpers move to focused
  `internal` modules, and `machine.ts` becomes `machine.types.ts`.
- **Centralized typings**: the `typings` entry re-exports `@bemedev/typings` and its
  `helpers` namespace from a single module.

### Dependencies

- Bundle `@bemedev/app-utils-bemedev` and add `@bemedev/typings` as a dependency.
- Adopt the pnpm catalog for every dependency.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[3.0.3] - 17/11/2026** => _13:00_

</summary>

### Dependencies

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

- **Workspace Dependencies**: Bump version to 3.0.2 to align with the workspace
  release.

</details>

<br/>

<details>
<summary>

## **[3.0.1] - 15/11/2026** => _20:22_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 3.0.1 to align with the workspace
  release.

</details>

<br/>

<details>
<summary>

## **[3.0.0] - 15/11/2026** => _17:57_

</summary>

### Breaking Changes

- **Unified Delay Types**: Replace `SyncDelayFunction3` and `AsyncDelayFunction3`
  with `DelayFunction3`, and `SyncDelayFunction2` and `AsyncDelayFunction2` with
  `DelayFunction2`. Synchronous and asynchronous machines share the same delay
  signature, so the flavor-suffixed names are removed from `SyncMachineOptions2`,
  `AsyncMachineOptions2`, `SyncSimpleMachineOptions` and `AsyncSimpleMachineOptions`.

### Docs

- Document the unified delay types, shared by both machine flavors, on the option
  shapes.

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

- **Contract Tags**: Add `tags` to the contract types and expose the
  `ContractTags<C>` helper to extract the union of tags declared by a contract.

### Refactor

- **Vendored Types**: Consolidate the machine configuration types in
  `internal/machine.ts` and reuse a single `TargetDef` definition for the registry.

### Docs

- Document the contract-driven options workflow and the `tags` type in the README.

### Dependencies

- **Workspace Dependencies**: Bump version to 2.8.3 to align with the workspace
  release.

</details>

<br/>

<details>
<summary>

## **[2.8.2] - 13/11/2026** => _19:22_

</summary>

### Docs

- Complete the JSDoc surface across the factory, contract helpers and vendored
  machine types: document every template parameter with kind-prefixed `{@linkcode}`
  constraints, fill missing `@param`/`@returns`/`@throws`, add the missing `Tags`
  template and document the factory implementation.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.8.1] - 13/11/2026** => _17:41_

</summary>

### Features

- **Contract Factory**: Add `createContract(config, types?)` and its named
  `createContract('auth', config, types?)` form. Both return a frozen
  `{ config, types }` object and never expose option implementations.
- **Typed Surface**: Infer events, event arguments, contexts, actors and state paths
  from the same schema types accepted by `createMachine`.
- **State Paths**: Add `StatePaths` to resolve the union of every declared state
  path, including the root and nested paths.
- **Contract Helpers**: Export `ContractConfig`, `ContractTypesOf`,
  `ContractOptions`, `ContractEvents`, `ContractEventType`, `ContractEventArg`,
  `ContractEventsMap`, `ContractActorsMap`, `ContractContext`, `ContractPContext`,
  `ContractPaths` and `ContractSync`.
- **Options Selection**: Resolve the options surface from the `sync` flag:
  `SyncMachineOptions2` / `SyncSimpleMachineOptions` when `sync` is `true`,
  `AsyncMachineOptions2` / `AsyncSimpleMachineOptions` otherwise.
- **Self-Contained Types**: Vendor the machine config, event, actor, option and
  primitive types so contracts never import `@bemedev/app`.
- **CLI Discovery**: Parse default-exported named contracts from `*.contract.ts`
  files and register them in the generated `Register` interface.

### Docs

- Add JSDoc to the full public surface: factory, signatures, contract types, registry
  entries, vendored types and their template parameters.
- Add a README covering installation, unnamed and named usage, type extraction,
  machine integration, CLI compatibility and the export table.

### Build

- Add the `publish:first` script and `publishConfig` required for the first public
  release of `@bemedev/app-contract`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>
