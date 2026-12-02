---
title: 'Installation'
summary:
  'Requirements, package selection and the smallest end-to-end setup that produces a
  running machine.'
group: start
order: 3
tags:
  - installation
  - packages
install:
  - '@bemedev/app'
  - '@bemedev/app-reactjs'
---

## Requirements

The runtime is framework-agnostic. The React bindings require React 18 or newer, and
the repository toolchain targets Node.js 22 or newer. TypeScript strict mode is
strongly recommended: most of the value of the family is in the derived types.

```bash
node --version
# v22.x or newer
```

## Choose your packages

Most applications need two packages: `@bemedev/app` and `@bemedev/app-reactjs`. Use
the installer above to add them with pnpm, bun, npm or yarn.

`@bemedev/app` re-exports the core options and plugin APIs, so a single dependency is
enough for the runtime. Add the others only when you need them:

| Need                                     | Package                 |
| ---------------------------------------- | ----------------------- |
| A contract shared with an API layer      | `@bemedev/app-contract` |
| Build options without a machine instance | `@bemedev/app-options`  |
| CLI type/registry generation             | `@bemedev/app-cli`      |
| Config validation with Valibot           | `@bemedev/app-valibot`  |
| Declarative service test sequences       | `@bemedev/app-vitest`   |
| Solid bindings                           | `@bemedev/app-solidjs`  |

## A minimal machine

Create `counter.machine.ts`:

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const counterMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        on: {
          START: { guards: 'canStart', target: '/running', actions: 'setStarted' },
        },
      },
      running: {
        after: { FINISH: { target: '/done', actions: 'finish' } },
        on: { CANCEL: { target: '/idle', actions: 'reset' } },
      },
      done: { on: { RESET: { target: '/idle', actions: 'reset' } } },
    },
  },
  {
    context: type({ runs: 'number', message: 'string' }),
    eventsMap: type({ START: 'never', CANCEL: 'never', RESET: 'never' }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    setStarted: assign(({ context }) => ({
      ...context,
      runs: context.runs + 1,
      message: 'Running…',
    })),
    finish: assign('message', () => 'Finished by a delayed transition.'),
    reset: assign(({ context }) => ({
      ...context,
      message: `Reset after ${context.runs} run(s).`,
    })),
  },
  guards: { canStart: ({ context }) => context.runs < 3 },
  delays: { FINISH: 1_500 },
}));
```

Three details are worth noticing:

- `sync: true` makes `send` synchronous. That is the right choice for local UI logic.
- `eventsMap` is the type source of truth. Every event sent to the service is checked
  against it.
- `actions`, `guards` and `delays` live in `provideOptions`, not in the config. The
  config only carries their names.

## Interpret it

```ts
import { interpret } from '@bemedev/app';

import { counterMachine } from './counter.machine';

const service = interpret(counterMachine, {
  context: { runs: 0, message: 'Waiting.' },
});

service.start();
service.send('START');
console.log(service.value); // 'running'
console.log(service.context.message); // 'Running…'

// The delayed transition moves it to 'done' after 1.5 s.
setTimeout(() => console.log(service.value), 1_600);

// Release timers and subscriptions when the session ends.
service.stop();
```

`interpret` does not start the machine. `start()` enters the initial path, runs entry
actions, arms `after` timers and evaluates `always` transitions. Nothing happens
before it.

## Add React

```tsx
import { useService } from '@bemedev/app-reactjs';
import { useEffect } from 'react';

import { counterMachine } from './counter.machine';

const service = interpret(counterMachine, {
  context: { runs: 0, message: 'Waiting.' },
});

export function Counter() {
  const hooks = useService(service);
  const value = hooks.state({ selector: state => state.value });
  const message = hooks.state({ selector: state => state.context.message });

  useEffect(() => {
    service.start();
    return service.stop;
  }, []);

  return (
    <section>
      <p>state: {String(value)}</p>
      <p>{message}</p>
      <button onClick={() => service.send('START')}>Start</button>
    </section>
  );
}
```

The component does not own a `isRunning` boolean. It selects `state.value`, which
changes when — and only when — the machine changes.

## Optional tooling

### TypeScript

Enable `strict`. The schemas are designed to surface invalid event payloads and
missing context fields at compile time.

### CLI

If you want ambient machine registration and generated types:

```bash
pnpm add -D @bemedev/app-cli
pnpm exec app-cli generate
```

The CLI parses `*.machine.ts` / `*.fsm.ts` files and writes `app.gen.ts`. A contract
mode (`app-cli generate --contract`) writes `app.contract.gen.ts` instead. See the
[Typing & contracts](/docs/typing) chapter for the full pipeline.

### Validation and tests

```bash
pnpm add -D @bemedev/app-valibot @bemedev/app-vitest
```

Valibot validates a config before instantiation; the Vitest package turns a service
into a declarative sequence of assertions. Both are optional, and both are covered in
[Testing a flow](/docs/flow-testing).

## Verify the setup

Run the TypeScript compiler before touching the UI:

```bash
pnpm exec tsc --noEmit
```

Then start the machine in a small script and send one event. If `service.value`
changes, the runtime and the types agree. If it does not, check two things first:
`start()` was called, and the event is declared by the **active** state.

## Where to go next

- [Your first machine](/docs/first-machine) — a guided build, file by file.
- [States](/docs/states) — the shape of the configuration.
- [Services](/docs/services) — the full interpreter lifecycle.
