# `@bemedev/machines`

<br/>

A store for custom state machines built with
[`@bemedev/app`](https://github.com/chlbri/app).

The package ships no machine of its own. It provides the registry and the tooling
used to collect machines as they are authored, so consumers import a single, typed
entry point instead of reaching into individual files.

<br/>

## Installation

```bash
pnpm add @bemedev/machines @bemedev/app
```

`@bemedev/app` and `@bemedev/app-options` are peer dependencies: machines are created
by the runtime and typed against its options surface.

<br/>

## Usage

```ts
import { getMachine, machines } from '@bemedev/machines';
```

`machines` is a readonly record of every registered machine. `getMachine` retrieves
one by name and keeps its exact type.

Each machine file is also exposed as a subpath, so a consumer can import one
directly:

```ts
import { toggleMachine } from '@bemedev/machines/toggle';
```

<br/>

## CLI

The package ships a `machines` binary, exposed like `core` from `@bemedev/core`,
which copies a machine source into a project so that the project does not need
`@bemedev/machines` as a dependency.

```bash
# Copy one machine into ./src/machines
pnpm dlx @bemedev/machines add quiz

# Copy every machine into another project root
pnpm dlx @bemedev/machines add --cwd ./apps/web

# List the available machines
pnpm dlx @bemedev/machines list
```

`add` (aliased as `copy`) accepts one or more machine folder basenames; when omitted
it copies every machine. The target folder is `<cwd>/src/machines`; test files and
generated machine files are skipped, and existing machines are preserved unless
`--force` (`-f`) is passed. The package `app.gen.ts` declaration is copied on the
first `add` only; if it already exists in the target, it is left untouched. The
copied files import `@bemedev/app` and `@bemedev/app-options` only, never
`@bemedev/machines`.

The same commands are available programmatically from the package root:

```ts
import { add, list } from '@bemedev/machines';

list();
add({ machines: ['quiz'], cwd: './apps/web' });
```

<br/>

## Adding a machine

1. Create the machine file under `src/machines/`:

   ```ts
   import { createMachine } from '@bemedev/app';
   import { type } from '@bemedev/app-contract/typings';

   export const toggleMachine = createMachine(
     {
       initial: 'off',
       states: { off: { on: { TOGGLE: '/on' } }, on: { on: { TOGGLE: '/off' } } },
     },
     {
       context: type({ switches: 'number' }),
       eventsMap: type({ TOGGLE: 'never' }),
       sync: true,
     },
   );
   ```

2. Register it in `src/machines.ts`:

   ```ts
   import { toggleMachine } from './machines/toggle';
   import type { MachineRegistry } from './types';

   export const machines = {
     toggle: toggleMachine,
   } as const satisfies MachineRegistry;
   ```

The `as const` literal is what makes `MachineName` and `MachineOf` resolve to the
registered names and machine types.

<br/>

## Codebase analysis

Like `@bemedev/core`, the package keeps a `.codebase.json` analysis of `src/`. It is
generated with [`@bemedev/codebase`](https://github.com/chlbri/codebase) and is what
allows other projects to import a subset of the store:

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
