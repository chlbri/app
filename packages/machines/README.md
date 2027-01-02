# `@bemedev/machines`

<br/>

A store for custom state machines built with
[`@bemedev/app`](https://github.com/chlbri/app).

The package ships a library of state machines, each exposed from its own subpath with
its contract, concrete machine, types and helpers separated into a folder under
`src/machines/`. It also provides a `machines` CLI backed by `@bemedev/codebase` to
add or remove machines in a consumer project without depending on `@bemedev/machines`
at runtime.

<br/>

## Breaking changes (5.0.0 & 4.0.0)

- **5.0.0**: async actions, guards and child factories become promise actors.
- **5.0.0**: `Machine`/`Interpreter` replace sync/async pairs; `sync` removed.
- **5.0.0**: `Register` carries the whole type; `Async*`/`Sync*` aliases removed.
- **4.0.0**: `description` removed from config tokens in favour of `describe`.

---

## Installation

```bash
pnpm add @bemedev/machines @bemedev/app
```

`@bemedev/app`, `@bemedev/app-contract` and `@bemedev/app-options` are peer
dependencies: machines are created by the runtime and typed against its options
surface.

<br/>

## Usage

```ts
import { add, list, remove } from '@bemedev/machines';
import { AtmMachine } from '@bemedev/machines/atm';
import { QuizMachine, buildView, createSession } from '@bemedev/machines/quiz';
```

The package root exposes the `add`, `remove` and `list` helpers used by the CLI.
Every machine folder is also an export subpath: `atm`, `auth`, `character`,
`checkout`, `coffee`, `desk-lamp`, `door-lock`, `elevator`, `garage-door`, `kanban`,
`media-player`, `network`, `order`, `pomodoro`, `quiz`, `rocket`, `thermostat`,
`traffic-light`, `vending`, `washing` and `wizard`. Each subpath exposes its
`<Name>Machine`, its public context type and any helpers or constants it needs. The
`./quiz` subpath additionally exposes `createSession`, `resyncSession`, `buildView`
and `revealStore`; send the `CHANGE_BANK` event to swap the question bank, and
`resyncSession` updates the texts of an existing session while keeping its order,
option positions and answers.

<br/>

## CLI

The package ships a `machines` binary, exposed like `core` from `@bemedev/core`,
which adds or removes a machine in a project so that the project does not need
`@bemedev/machines` as a dependency.

```bash
# Add the quiz machine to the project analysis
pnpm dlx @bemedev/machines add quiz

# Remove an added machine from the project analysis
pnpm dlx @bemedev/machines remove quiz

# List the available machines
pnpm dlx @bemedev/machines list
```

`add` (aliased as `copy`) and `remove` accept one or more machine folder basenames.
Both delegate to `@bemedev/codebase` and update the `.machines.json` configuration in
the project root, writing or deleting the analysed machine files under the configured
folder. Imported dependencies of a machine are added automatically, and test files
are excluded from the analysis. The copied files import `@bemedev/app` and
`@bemedev/app-options` only, never `@bemedev/machines`.

The same operations are available programmatically from the package root:

```ts
import { add, list, remove } from '@bemedev/machines';

list();
add({ machines: ['quiz'] });
remove({ machines: ['quiz'] });
```

<br/>

## Adding a machine

A machine is a folder under `src/machines/` whose name is the CLI name and which
exposes an `index.ts` entry file. For example:

```text
src/machines/toggle/
├── index.ts
├── toggle.fsm.ts
└── types.ts
```

The codegen task analyses every folder with an `index.ts` file under `src/machines/`,
excluding tests and declarations.

1. Create the contract and machine under `src/machines/toggle/`:

   ```ts
   // src/machines/toggle/toggle.fsm.ts
   import { createMachine } from '@bemedev/app';
   import { type } from '@bemedev/app-contract/typings';

   export const toggleMachine = createMachine(
     {
       initial: 'off',
       states: { off: { on: { TOGGLE: '/on' } }, on: { on: { TOGGLE: '/off' } } },
     },
     { context: type({ switches: 'number' }), eventsMap: type({ TOGGLE: 'never' }) },
   );
   ```

2. Export the public surface from `src/machines/toggle/index.ts`:

   ```ts
   export { toggleMachine } from './toggle.fsm';
   ```

Run `vp run generate` to refresh `src/machines/app.gen.ts`, then `vp run codegen` (or
`vp run build`) refreshes `.codebase.json` so `machines list` shows the new folder.

<br/>

## Codebase analysis

Like `@bemedev/core`, the package keeps a `.codebase.json` analysis of
`src/machines/`, keyed by machine folder (for example `quiz/index`). It is generated
with [`@bemedev/codebase`](https://github.com/chlbri/codebase) and is what allows
other projects to add or remove a subset of the store:

```bash
vp run codegen
```

The `pack` task depends on `codegen`, so every build refreshes the analysis.

<br/>

## Development

```bash
vp run pack       # generate .codebase.json and build lib/
vp test           # run the test suites
vp run test:watch # watch mode
```

<br/>

## License

MIT
