# CHANGE LOG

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
