# Changelog

## CHANGELOG

<details>
<summary>

## **[5.1.0] - 02/01/2027** => _20:37_

</summary>

### Features

- **`useStartMachine`**: add a hook that starts a service on mount and stops it on
  unmount. The stop is deferred to the next task so React StrictMode remounts do not
  leave the service permanently stopped. Exported from the package root and the
  `@bemedev/app-reactjs/useStartMachine` subpath.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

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

- **Package metadata**: mark `sideEffects: false`, set a public `publishConfig` and
  add the MIT `LICENSE`.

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

### Dependencies

- **Workspace Dependencies**: bump version to `5.0.0-beta-02` to align with the
  workspace release. No runtime change.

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

- **Subscription throttle and debounce**: `useState`, `effect` and the hooks returned
  by `useService` accept mutually exclusive `throttle` and `debounce` options,
  forwarded to the service subscriber.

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

### Breaking Changes

- **Selector-based `effect`**: `effect` now takes positional
  `(selector, fn, options?)` arguments instead of `effect({ fn })`. Selected values
  default to `deepEqual` comparison and a new `stateEquals` option compares raw
  machine states before selection.

### Refactor

- **`useService`**: the `effect` helper now forwards the selector and callback to the
  standalone `effect` hook.

### Dependencies

- **Workspace Dependencies**: bump version to 4.4.1 to align with the workspace
  release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.4.0] - 15/12/2026** => _02:20_

</summary>

### Refactor

- **Contract typing**: `useCan` and `useService` now consume `ContractEventTypeOf`
  from `@bemedev/app-contract`.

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

## **[4.1.3] - 04/12/2026** => _07:56_

</summary>

### Breaking Changes

- **Root exports**: `useCan` and `useIsInside` are no longer re-exported from the
  package root. Import them from `@bemedev/app-reactjs/useCan` and
  `@bemedev/app-reactjs/useIsInside`.
- **Effect options**: `hooks.effect` no longer accepts the `firstTime` option. A
  subscriber registered before the first `service.start()` receives the initial state
  once at that start, then observes only subsequent changes.

### Features

- **Subpath exports**: expose every module through the package `exports` map
  (`./Wrapper`, `./effect`, `./types`, `./useCan`, `./useIsInside`, `./useService`,
  `./useState`, `./wrap`), with `./types` as a type-only entry.

### Documentation

- **Hooks and imports**: document the subpath imports and the `createHooks` alias,
  and correct the peer requirements (React 19) in the README.

### Dependencies

- **Workspace Dependencies**: bump to 4.1.3 to align the workspace release.

</details>

<br/>

<details>
<summary>

## **[4.1.2] - 03/12/2026** => _16:38_

</summary>

### Refactor

- **Simpler helpers**: drop the `useCallback` wrappers around `state`, `effect`,
  `wrap` and `noParams` in `useService`, so they are returned as plain functions
  instead of memoised ones.

</details>

<br/>

<details>
<summary>

## **[4.1.1] - 01/12/2026** => _11:30_

</summary>

### Features

- **Wrapper hook**: `hooks.Wrapper` now accepts a parameterless `hook` option whose
  return value is forwarded as the second argument of the `children` render function,
  so React hooks can run inside it without breaking the rules of hooks.
- **Effect helper**: expose `hooks.effect` to subscribe callbacks to a service
  through React effects, with `equals`, `firstTime`, `fn` and `hook` options.

### Docs

- **JSDoc**: document `EffectOptions` and the `effect` helper, and list `effect` in
  the `useService` return description.

### Refactor

- **Stable identities**: keep `wrap` and `Wrapper` identities stable across renders
  so consumers no longer need `useRef`.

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

### Features

- **Wrapper utilities**: add `wrap` and `Wrapper` helpers backed by
  `@bemedev/hook-wrapper`, returning render-prop components bound to a service and
  its selection options.
- **Service helpers**: expose `wrap` and `Wrapper` through the object returned by
  `useService`.

### Dependencies

- Add `@bemedev/hook-wrapper` as a dependency.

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
- **Peer removed**: `@bemedev/app-utils-bemedev` is no longer a peer; the hooks now
  import the shared helpers from `@bemedev/app-contract/bemedev`.

</details>

<br/>

<details>
<summary>

## **[3.2.0] - 25/11/2026** => _04:14_

</summary>

### Breaking changes

- **Contract-first hooks**: `useService`, `useState`, `useCan` and `useIsInside` take
  a single `Ct extends Contract` generic instead of `(Tc, Ta, Eo)`. Every type is
  derived from the service contract.

### Refactor

- **Dedicated packages**: import contract types from `@bemedev/app-contract`, shared
  helpers from `@bemedev/app-utils-bemedev`, and `deepEqual` from
  `@bemedev/app/utils`.
- **Imports**: sort and group imports in `useService`.

### Docs

- **README**: document the `{ state, can, isInside }` shape returned by `useService`
  and the service-object signatures of the standalone hooks.

### Dependencies

- Adopt the pnpm catalog and declare `@bemedev/app-contract`,
  `@bemedev/app-utils-bemedev`, `@bemedev/decompose` and `react` as peers.

- <u>Test coverage **_100%_**</u>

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

- Complete the JSDoc surface: document the `stateEquals` option, fill in
  `@param options.*` tags and link `useState`/`useService` from the public types.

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

- **Dev**: Bump `typescript` to 7.0.2, `jsdom` to 31.0.0, `prettier` to 3.10.1,
  `glob` to 14.0.5 and `@testing-library/user-event` to 14.6.10; rely on the
  workspace catalog for `vitest` (5.1.0) and Vite+ (1.6.0).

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
- **Peer Dependencies**: Update `react` and `react-dom` to 19.3.1.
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

### Features

- **`stateEquals` Option**: Add `stateEquals` option to `UseStateOptions` with
  `Dequal_F` typing for granular pre-selector state equality checks.

### Refactor

- **`UseStateOptions`**: Rename `UseServiceOptions` to `UseStateOptions` and align
  equality comparator typing with `Dequal_F`.
- **Subscription Optimization**: Simplify `useState` subscription listener by
  delegating equality comparisons directly to
  `service.subscribe({ equals: stateEquals })`.

### Dependencies

- **Dependencies**: Update `@testing-library/user-event` to 14.6.6 and
  `@types/react-dom` to 19.2.5.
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

- **`JSDoc`**: Comprehensive JSDoc type-linking standardisation across hooks and
  options.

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

- **Dependencies**: Update `@testing-library/user-event` to 14.6.5, `globals` to
  17.11.0, `rolldown` to 1.2.4, and `rolldown-plugin-dts` to 0.28.2.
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

## **[1.9.5] - 05/08/2026** => _18:06_

</summary>

### Refactor

- **`useCan` / `useIsInside` / `useState`**: Migrate internal hook state
  subscriptions to use `useSync` from `@bemedev/react-sync`.

### Dependencies

- **Dependencies**: Add `@bemedev/react-sync` as a runtime dependency.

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

### Dependencies

- **Workspace Dependencies**: Bump version to align with the 1.9.4 workspace release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.9.3] - 02/08/2026** => _21:50_

</summary>

### Refactor

- **`useState` / `useCan` / `useIsInside`**: Refine selector memoization and deep
  equality checks to keep hook subscriptions stable and reduce redundant renders.
- **`useService`**: Tighten state comparison logic for more predictable reactivity
  while preserving existing hook behavior.

### Dependencies

- **Workspace Dependencies**: Align the ReactJS package with the latest
  `@bemedev/app` workspace release and refresh package metadata.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.9.2] - 02/08/2026** => _03:24_

</summary>

### Refactor

- **`useState`**: Optimize selector memoization and equality comparison using
  `useCallback` for stable subscription handling.
- **`useCan` / `useIsInside`**: Simplify initial state evaluation and refine
  subscription equality comparison using deep value comparison.
- **`Imports`**: Update utility imports to consume modular exports from
  `@bemedev/app/utils`.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[1.9.1] - 01/08/2026** => _17:20_

</summary>

### Features

- **`useState` / `useCan` / `useIsInside`**: Add modular React hooks for state
  selection, transition predicate checks, and nested state location checks.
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

- **`useService`**: Refactor hook implementation and selector state comparison logic
  to support both sync and async machines seamlessly.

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

- **Peer Dependencies**: Update `react` peer dependency to `^19.2.8` and remove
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

## **[1.6.0] - 02/07/2026** => _10:08_

</summary>

### Features

- **ReactJS Integration**: Add `useService` hook to bind `@bemedev/app` state machine
  interpreter services to ReactJS component state, using `useState` and `useEffect`
  with unsubscribe cleanup, and employing deep state selector comparisons.

### Tests

- **Hook Coverage**: Add integration and unit test suites for `useService` hook using
  `@testing-library/react` renderHook, covering various state selectors and
  transitions.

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
