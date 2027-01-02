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

### Fixes

- **Atomic output write**: write `app.gen.ts` to a temporary file and rename it into
  place.

### Refactor

- **No floating promise**: discard the CLI `run` promise with `void`.

### Build

- **Package metadata**: mark `sideEffects: false`, set a public `publishConfig` and
  add the MIT `LICENSE`.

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

### Features

- **Preserve previous register entries**: when a machine or contract call omits the
  third `types` argument, the generator reuses the matching entry from the existing
  `app.gen.ts` instead of falling back to default types.
- **Richer config evaluation**: evaluate `satisfies` and parenthesized expressions
  and resolve identifiers imported from other modules.
- **Tags union preserved**: keep the `tags` union from a previous register entry when
  regenerating.

### Fixes

- **Unresolved types fallback**: warn and fall back to the default types when the
  types argument cannot be resolved.

### Refactor

- **Dead helper removed**: remove the unused `pContext.ts` helper.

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
- **Whole-machine `Register`**: generated `app.gen.ts` entries now carry the full
  typing surface, so named `createMachine('name', config)` and
  `createContract('name', config)` calls are fully typed without a third `types`
  argument.
- **Simplified typings**: fewer generic parameters must be named explicitly.

### Features

- **Fully-typed `Register` generation**: add `serializeTypes.ts` to emit the
  `context`, `pContext`, `eventMap`, `actorsMap`, `tags`, `paths`, `events` and
  `options` fields of each registry entry.
- **Promise actor parsing**: add `reducePromise.ts` so `promises` actors declared on
  states are extracted and emitted in the generated types.

### Fixes

- **Type identifier extraction**: resolve the `types` identifier used by contracts
  instead of only inline literals when serializing `pContext`.

### Refactor

- **Parse tree**: extend the parse tree and its reducers to carry promise actors.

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

### Dependencies

- **Workspace Dependencies**: bump version to 4.5.1 to align with the workspace
  release. No runtime change.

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

### Dependencies

- **Workspace Dependencies**: bump version to 4.4.0 to align with the workspace
  release. No runtime change.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.3.0] - 12/12/2026** => _20:55_

</summary>

### Breaking Changes

- **`--contract` flag removed**: `generate` and `watch` no longer accept
  `--contract`. Both `createMachine` and `createContract` calls are discovered in a
  single pass, registered in the `@bemedev/app-contract` `Register` interface and
  written to `app.gen.ts`.
- **Contract output removed**: `app.contract.gen.ts`, `CONTRACT_GLOB` and
  `CONTRACT_SUFFIX` are gone; `*.contract.ts` files are no longer scanned.

### Features

- **Install-aware starter**: a newly created empty machine file is scaffolded with
  `createMachine` when the nearest `package.json` declares `@bemedev/app`, and with
  `createContract` otherwise.

### Fixes

- **Package-scoped detection**: the starter check stops at the nearest `package.json`
  and never reads the monorepo root, so a hoisted `@bemedev/app` cannot leak into the
  decision.

### Docs

- **Registry**: the README documents the single `Register` interface from
  `@bemedev/app-contract`, and the former 4.3.x roadmap disclaimer is removed.

### Refactor

- **Single generation pass**: contract generation is merged into the machine
  pipeline, and the constants module is trimmed to the shared values.

### Dependencies

- **Peer dependency**: `@bemedev/app` stays a peer dependency because the parser
  reuses its runtime utilities; `@bemedev/app-contract` is the registry peer.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.2.1] - 12/12/2026** => _19:42_

</summary>

### Dependencies

- **Workspace Dependencies**: bump version to 4.2.1 to align with the workspace
  release of `@bemedev/app`. No runtime change.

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

### Fixes

- **Package exports**: drop the `require` condition from the package exports so the
  CLI resolves through its ESM entry only.

### Dependencies

- **Workspace Dependencies**: bump version to 4.1.3 to align with the workspace
  release of `@bemedev/app`.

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

- **Describer removal**: `parseTree` and its reducers handle action names as plain
  strings, and `reduceDescribers` is removed.

### Features

- **`reduceActions`**: add a reducer that deduplicates plain action names and use it
  in the `parseTree` pipeline.

### Refactor

- Import machine config types from `@bemedev/app/types` instead of
  `@bemedev/app-contract/internal`.

### Dependencies

- Add `@bemedev/app-contract` as a peer dependency.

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
- **Peer removed**: `@bemedev/app-utils-bemedev` is no longer a peer; the reducers
  now import the shared helpers from `@bemedev/app-contract/bemedev`.

</details>

<br/>

<details>
<summary>

## **[3.2.0] - 25/11/2026** => _04:14_

</summary>

### Fixes

- **`pContext` generation**: generated modules emit the concrete `pContext` schema
  type (for example `{ count: number }`) instead of `any`.

### Refactor

- **Contract types**: reducers and the tree parser read node, actor, guard and
  activity types from `@bemedev/app-contract/internal`.
- **Shared helpers**: `toArray`, `isDescriber` and `fromDescriber` now come from
  `@bemedev/app-utils-bemedev`, `@bemedev/app-options/internal` and
  `@bemedev/app/types` instead of the root `@bemedev/app` barrel.

### Dependencies

- Add `@bemedev/app-utils-bemedev` as a peer dependency.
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
  release of `@bemedev/app`.

</details>

<br/>

<details>
<summary>

## **[3.0.2] - 15/11/2026** => _21:37_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 3.0.2 to align with the workspace
  release of `@bemedev/app`.

</details>

<br/>

<details>
<summary>

## **[3.0.1] - 15/11/2026** => _20:22_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 3.0.1 to align with the workspace
  release of `@bemedev/app`.

</details>

<br/>

<details>
<summary>

## **[3.0.0] - 15/11/2026** => _17:57_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 3.0.0 to align with the workspace
  release of `@bemedev/app`.

</details>

<br/>

<details>
<summary>

## **[2.8.3] - 14/11/2026** => _19:44_

</summary>

### Features

- **Public Entry**: Export the `cli` command definition from the package root.

### Fixes

- **Watch Mode**: Queue regeneration events so overlapping `node-watch` notifications
  cannot race on the output file, and log generation failures instead of surfacing an
  unhandled rejection.
- **Discovery**: Load sources with `addSourceFileAtPathIfExists` so files deleted
  between `fast-glob` and `ts-morph` are skipped.
- **Messages**: Simplify the generation error handling and the empty-run messages.

### Docs

- Normalize the `@see` kind prefix on `emitRegisterEntry`.

### Dependencies

- **Workspace Dependencies**: Bump version to 2.8.3 to align with the workspace
  release.

</details>

<br/>

<details>
<summary>

## **[2.8.2] - 13/11/2026** => _19:22_

</summary>

### Features

- **Contract Generation**: Add `--contract` to `app generate` and `app watch` to emit
  `app.contract.gen.ts` from `*.contract.ts` files and register contracts in
  `@bemedev/app-contract`'s `Register` interface. Machine and contract passes stay
  exclusive.
- **Contract Discovery**: Recognize `createContract` next to `createMachine` in the
  extraction pipeline, add `*.contract.ts` to the watcher globs, and scaffold a
  ready-to-edit contract when an empty contract file is created.
- **Constants**: Add `CONTRACT_OUTPUT`, `CONTRACT_GLOB`, `CONTRACT_LIB` and
  `CONTRACT_SUFFIX`.

### Docs

- Complete the JSDoc surface: document every template parameter, add missing
  `@param`/`@returns`/`@throws`, fix `{@linkcode}` kind prefixes, consolidate `@see`
  and correct inaccurate option and watcher documentation.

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

### Fixes

- **Generated Types**: Removed the trailing spaces after `targets` in the generated
  `app.gen.ts` declarations, so regenerated files are format-stable.
- **AST Parser**: Simplified the return type of `findCreateMachineCall`.

### Build

- **Vite+ Migration**: Replaced the pnpm/rolldown/oxfmt/oxlint pipeline with the
  Vite+ toolchain (`vp`). Added `vite.config.ts`, removed `rolldown.config.ts` and
  `vitest.config.ts`, and turned build plus size checks into a single cached `pack`
  task.

### Dependencies

- **Dev**: Bump `typescript` to 7.0.2, `size-limit` to 14.3.0, `rimraf` to 6.1.4 and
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
  `@vitest/coverage-v8` to 5.0.5, and `@size-limit/file` to 14.2.0.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.7.0] - 30/09/2026** => _18:36_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 2.7.0 to align with `@bemedev/app`
  2.7.0 release.
- **Dev Dependencies**: Update `vitest` to 5.0.2, `rolldown` to 1.2.11, `size-limit`
  to 14.1.0, `oxfmt` to 0.71.0, `oxlint` to 1.86.0, and `@types/node` to 26.6.3.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.6.2] - 22/09/2026** => _19:58_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 2.6.2 to align with `@bemedev/app`
  2.6.2 release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.6.0] - 22/09/2026** => _16:03_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 2.6.0 to align with `@bemedev/app`
  2.6.0 release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.5.0] - 24/08/2026** => _12:35_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump version to 2.5.0 to align with `@bemedev/app`
  2.5.0 release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.0.0] - 21/08/2026** => _17:25_

</summary>

### Refactor

- **`JSDoc`**: Comprehensive JSDoc type-linking standardisation across CLI commands
  and AST parsers.

### Dependencies

- **Workspace Dependencies**: Bump version to 2.0.0 to align with `@bemedev/app`
  2.0.0 release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.11.0] - 18/08/2026** => _11:15_

</summary>

### Fixes

- **`watch`**: Improve file path resolution and starter execution handling during
  file watching.
- **`starter`**: Correct helper initialization path resolution.

### Dependencies

- **Dependencies**: Update `rolldown` to 1.2.4.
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

- **`JSDoc`**: Add comprehensive JSDoc annotations across CLI tools and AST parsers.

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

### Dependencies

- **Workspace Dependencies**: Bump version to align with the 1.9.4 workspace release.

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

- **Valibot Migration**: Update AST parseTree and extractor helpers to import from
  `@bemedev/app-valibot`.

### Dependencies

- **Workspace Dependencies**: Bump version to align with `@bemedev/app` `1.9.0`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.8.0] - 30/07/2026** => _02:15_

</summary>

### Features

- **CLI Tool**: Provide CLI entry point and commands (`generate`, `watch`) for
  `@bemedev/app` state machine type generation.
- **AST Parser**: Implement `parseTree` AST parser and reducers (`reduceActivity`,
  `reduceGuards`, `reduceTransitions`).

- <u>Test coverage **_100%_**</u>

</details>

<br/>
