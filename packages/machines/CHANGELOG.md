# CHANGE LOG

<details>
<summary>

## **[5.0.0] - 02/01/2027** => _18:49_

</summary>

### Breaking changes

- **Promise actors**: async actions, guards and child factories are removed.
- **Unified runtime**: `Machine`/`Interpreter` replace the sync/async pairs.
- **Unified types**: `Async*`/`Sync*` aliases removed and `sync` is dropped.
- **PromiseConfig**: a promise actor must declare `then`, `catch` or `finally`.

### Refactor

- **No floating promise**: discard the CLI `run` promise with `void`.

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

### Refactor

- **Codegen wiring**: use `app-cli` for the generate script and make codegen depend
  on `@bemedev/app-cli#pretest`.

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

### Features

- **Regenerated `app.gen.ts`**: emit the fully-typed `Register` entries for all
  example machines.

### Refactor

- **Contract fixtures**: drop the removed `sync` flag from every `contract.fsm`
  definition.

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

- **State machine library**: added twenty state machines, each exposed from its own
  subpath (`atm`, `auth`, `character`, `checkout`, `coffee`, `desk-lamp`,
  `door-lock`, `elevator`, `garage-door`, `kanban`, `media-player`, `network`,
  `order`, `pomodoro`, `quiz`, `rocket`, `thermostat`, `traffic-light`, `vending`,
  `washing` and `wizard`), with their contracts, actions, guards and inferred
  contexts.
- **Machine scripts**: `add` and `remove` now operate on machine folder names, and
  removal prunes files that are no longer imported.

### Fixes

- **Remove pruning**: handle non-string configuration entries and files still
  imported by another machine.

### Dependencies

- **Workspace Dependencies**: bump version to 4.5.1 and add `@bemedev/app-contract`
  as a peer dependency.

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

### Features

- **Quiz bank switching**: add the `CHANGE_BANK` event to the quiz contract, the
  `changeBank` and `resyncSession` actions, and the `isEmpty` guard.
- **Session resync**: expose `resyncSession` to update the session texts from a
  translated bank while preserving order, option positions and answers.

### Dependencies

- **Workspace Dependencies**: bump version to 4.4.1 to align with the workspace
  release.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

<details>
<summary>

## **[4.4.0] - 15/12/2026** => _04:30_

</summary>

### Breaking Changes

- **Machine registry removed**: the root `machines` registry, `getMachine`,
  `MachineName`, `MachineOf`, `MachineRegistry` and `StoredMachine` exports are
  removed; the package no longer exposes a root `./types` subpath.

### Features

- **Machines CLI**: add the `machines` binary with the `add` (alias `copy`), `remove`
  and `list` subcommands, plus the programmatic `add`, `remove` and `list` helpers,
  backed by `@bemedev/codebase` to add or remove machines in a consumer project.
- **Quiz machine**: expose `QuizMachine`, its session helpers and its types from the
  `./quiz` subpath.

### Refactor

- **Quiz session**: drive the quiz view and reveal actions from the public context
  and drop the unused fixture stub.

### Dependencies

- Add `@bemedev/codebase`, `cmd-ts` and `valibot` as runtime dependencies.

- <u>Test coverage **_100%_**</u>

</details>

<br/>

## Version [0.0.1]

- First version of `@bemedev/machines`
- Provides the typed `machines` registry, `MachineName`, `MachineOf`,
  `MachineRegistry` and `StoredMachine` exports
- Exposes `getMachine` to retrieve a registered machine by name
- Generates a `.codebase.json` analysis with `@bemedev/codebase` so the store can be
  imported partially
