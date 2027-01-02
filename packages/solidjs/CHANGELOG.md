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

### Build

- **Package metadata**: set a public `publishConfig` and add the MIT `LICENSE`.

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

### Features

- **Subpath exports**: add a full `exports` map exposing `createCan`,
  `createIsInside`, `createService`, `createState` and `types`, plus
  `sideEffects: false` for tree shaking.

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
- **Whole-machine `Register`**: `Register` entries now carry the full typing surface,
  so named `createMachine('name', config)` calls are fully typed without the third
  `types` argument.
- **Simplified typings**: fewer generic parameters must be named explicitly.

### Dependencies

- **Workspace Dependencies**: bump version to `5.0.0-beta` to align with the
  workspace release. No runtime change.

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

### Features

- **Subscription throttle and debounce**: `createState` accepts mutually exclusive
  `throttle` and `debounce` options, forwarded to the service subscriber.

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

### Refactor

- **Contract typing**: `createCan` and `createService` now consume
  `ContractEventTypeOf` from `@bemedev/app-contract`.

### Dependencies

- **Workspace Dependencies**: bump version to 4.4.0 to align with the workspace
  release.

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

### Breaking changes

- **Family-wide 4.0.0**: the breaking changes announced in 3.3.1 are now released.
  `description` is removed from every token — **actions included** — and the
  `{ name, description }` (`Describer`) form is no longer accepted. Descriptions move
  to the `describe` method available on contracts and machines.

### Dependencies

- **Workspace Dependencies**: Bump version to 4.0.2 to align with the workspace
  release of `@bemedev/app`.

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
- **Peer removed**: `@bemedev/app-utils-bemedev` is no longer a peer; the primitives
  now import the shared helpers from `@bemedev/app-contract/bemedev`.

</details>

<br/>

<details>
<summary>

## **[3.2.0] - 25/11/2026** => _04:14_

</summary>

### Breaking changes

- **Contract-first primitives**: `createService`, `createState`, `createCan` and
  `createIsInside` take a single `Ct extends Contract` generic instead of
  `(Tc, Ta, Eo)`. Every type is derived from the service contract.

### Refactor

- **Dedicated packages**: import contract types from `@bemedev/app-contract`, shared
  helpers from `@bemedev/app-utils-bemedev`, and `decomposeSV` from
  `@bemedev/decompose`.

### Dependencies

- Adopt the pnpm catalog and declare `@bemedev/app-contract`,
  `@bemedev/app-utils-bemedev`, `@bemedev/decompose` and `solid-js` as peers.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[3.0.4] - 18/11/2026** => _15:01_

</summary>

### Fixes

- **Lazy Initial State**: Pass an accessor to `createSignal` so the selector is
  evaluated on first read instead of eagerly when the primitive is created.

</details>

<br/>

<details>
<summary>

## **[3.0.3] - 17/11/2026** => _13:00_

</summary>

### Dependencies

- **Dev Utils**: Bump `@bemedev/dev-utils` to `^1.5.4`.
- **Testing Library**: Bump `@testing-library/user-event` to `^14.6.12`.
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

- Complete the JSDoc surface: fill in `@param options.*` tags on `createState`,
  document `stateEquals`, drop nonexistent `equals` parameters and link `createState`
  from the public types.

### Dependencies

- Bump `glob` to `^14.0.6` and `jsdom` to `^31.0.1`.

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

### Build

- **Vite+ Migration**: Replaced the pnpm/rolldown/oxfmt/oxlint pipeline with the
  Vite+ toolchain (`vp`). Added `vite.config.ts`, removed `rolldown.config.ts`, and
  turned build plus size checks into a single cached `pack` task.
- **TypeScript Config**: Simplified `tsconfig.json` now that the build is driven by
  the shared Vite+ configuration.

### Dependencies

- **Dev**: Bump `typescript` to 7.0.2, `solid-js` to 1.9.19, `vite-plugin-solid` to
  2.11.16 and `glob` to 14.0.5; rely on the workspace catalog for `vitest` (5.1.0)
  and Vite+ (1.6.0).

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
- **Peer Dependencies**: Update `solid-js` to 1.9.17.
- **Dev Dependencies**: Update `vitest` to 5.0.5, `rolldown` to 1.2.14, `size-limit`
  to 14.2.0, `oxfmt` to 0.74.0, `oxlint` to 1.89.0, `@types/node` to 26.6.5,
  `@vitest/coverage-v8` to 5.0.5, `@vitest/ui` to 5.0.5,
  `@testing-library/user-event` to 14.6.8, `jsdom` to 30.1.3, `globals` to 17.13.0,
  `prettier` to 3.9.10, `rolldown-plugin-dts` to 0.28.8, and `@size-limit/file` to
  14.2.0.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.7.0] - 30/09/2026** => _18:36_

</summary>

### Build

- **Pretest Script**: Add a `pretest` script that builds the package before running
  tests.

### Dependencies

- **Workspace Dependencies**: Bump version to 2.7.0 to align with `@bemedev/app`
  2.7.0 release.
- **Dev Dependencies**: Update `vitest` to 5.0.2, `rolldown` to 1.2.11, `size-limit`
  to 14.1.0, `oxfmt` to 0.71.0, `oxlint` to 1.86.0, `@types/node` to 26.6.3, and
  `prettier` to 3.9.9.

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

## **[2.5.1] - 24/08/2026** => _13:57_

</summary>

### Refactor

- **Signal Setter Callbacks**: Pass `selector` directly to `setState` in `createCan`
  and `createIsInside`.
- **Signal Options & Subscriptions**: Simplify `equals` option destructuring and
  inline subscription callback in `createState`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[2.5.0] - 24/08/2026** => _12:35_

</summary>

### Breaking Changes

- **Rename Hooks to Primitives**: Renamed SolidJS hooks to idiomatic SolidJS
  primitives:
  - `useService` → `createService`
  - `useState` → `createState`
  - `useCan` → `createCan`
  - `useIsInside` → `createIsInside`
  - `UseServiceOptions` → `CreateStateOptions` / `CreateServiceOptions`

### Features

- **`stateEquals` Option**: Add `stateEquals` option with `Dequal_F` typing to
  configure pre-selector deep state equality comparison.
- **`createHooks` Alias**: Maintain `createHooks` alias pointing to `createService`.

### Refactor

- **State Subscriptions**: Use `service.subscribe({ equals: stateEquals })` with
  direct listener delegation and `onCleanup(sub.unsubscribe)`.
- **`identity` & `deepEqual`**: Utilize centralized utilities from
  `@bemedev/app/utils`.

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

- **`JSDoc`**: Comprehensive JSDoc type-linking standardisation across hooks,
  signals, and options.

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

### Dependencies

- **Dependencies**: Update `solid-js` to 1.9.15, `@testing-library/user-event` to
  14.6.5, `globals` to 17.11.0, `rolldown` to 1.2.4, and `rolldown-plugin-dts` to
  0.28.2.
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

- **`JSDoc`**: Add comprehensive JSDoc annotations to `useService`, `useState`,
  `useCan`, `useIsInside`, and options types.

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

### Refactor

- **`useCan` / `useService`**: Update hook signatures and internals to use
  `canEvents` instead of `canEvent`.
- **`useState`**: Remove unused `canEvent` property from service typing.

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

### Features

- **`useState` / `useCan` / `useIsInside`**: Add modular SolidJS reactive signals for
  state selection, transition predicate checks, and nested state location checks.
- **`useService` / `createHooks`**: Update hook factory structure to expose `state`,
  `can`, and `isInside` helpers.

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

- **`useService`**: Refactor hook implementation and reactivity signal bindings to
  align with `@bemedev/app` `1.9.0`.

### Dependencies

- **Workspace Dependencies**: Bump version to align with `@bemedev/app` `1.9.0`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.8.0] - 30/07/2026** => _02:15_

</summary>

### Dependencies

- **Peer Dependencies**: Update `solid-js` peer dependency to `^1.9.14` and remove
  `@bemedev/decompose`.
- **Dependencies**: Upgrade build tool dependencies including `rolldown` to `1.2.1`.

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

- **Workspace Dependencies**: Bump dependencies to align with `@bemedev/app` version
  `1.6.0`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.5.0] - 26/06/2026** => _20:20_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump dependencies to align with `@bemedev/app` version
  `1.5.0`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.4.0] - 25/06/2026** => _12:05_

</summary>

### Refactor

- **Simplify test configuration**: Simplify test config by replacing custom TS
  aliases plugin with native `resolve.tsconfigPaths` in `vitest.config.ts`.

### Dependencies

- **Workspace Dependencies**: Bump dependencies to align with `@bemedev/app` version
  `1.4.0`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.3.0] - 17/06/2026** => _18:45_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump workspace dependencies to align with
  `@bemedev/app` version `1.3.0`

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.2.5] - 15/06/2026** => _01:01_

</summary>

### Dependencies

- **Workspace Dependencies**: Bump workspace dependencies to align with
  `@bemedev/app` version `1.2.5`

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.2.4] - 09/06/2026** => _19:37_

</summary>

### Features

- **SolidJS Integration**: Add `useService` hook to bind `@bemedev/app` state machine
  interpreter services to SolidJS signals, automatically utilizing deep state
  selector comparison to avoid unnecessary reactiveness

### Tests

- **Signal Coverage**: Add integration and unit test suites for `useService` hook
  covering various selectors and async action transitions

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[0.1.0] - 01/06/2026** => _20:50_

</summary>

- Initial setup for `@bemedev/app-solidjs` package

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
