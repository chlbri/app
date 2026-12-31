---
name: create-machine
description:
  Create a new example state machine and its dedicated page in the TanStack Start
  documentation site (`docs/tan-react`). Use when adding a machine to the `/machines`
  gallery, changing an example page, or working with the machine catalog, route-owned
  services, or the 20-machine conventions.
---

# Create a machine

This skill summarizes how the machine gallery of `docs/tan-react` was built and how
to add another machine without breaking its conventions.

## What exists today

| Concern               | Location                                                           |
| --------------------- | ------------------------------------------------------------------ |
| Example machines (20) | `docs/tan-react/src/routes/machines/<slug>/-machine.ts`            |
| Machine services      | `docs/tan-react/src/routes/machines/<slug>/-service.ts`            |
| Page components       | `docs/tan-react/src/routes/machines/<slug>/-page.tsx`              |
| Machine routes        | `docs/tan-react/src/routes/machines/<slug>/index.tsx`              |
| Shared machine hook   | `docs/tan-react/src/ui/helpers.ts` (`useStartMachine`)             |
| Machines layout route | `docs/tan-react/src/routes/machines/route.tsx`                     |
| Layout footer         | `docs/tan-react/src/routes/machines/-components/MachineFooter.tsx` |
| Gallery metadata      | `docs/tan-react/src/machines/catalog.ts`                           |
| Gallery index         | `docs/tan-react/src/routes/machines/index.tsx`                     |
| Unknown-slug fallback | `docs/tan-react/src/routes/machines/$machineId.tsx`                |
| Site core machines    | `docs/tan-react/src/machines/docs/docs.ts` and `roadmap.ts`        |

Each example lives in one folder named after its slug. The `-` prefix on
`-machine.ts`, `-service.ts` and `-page.tsx` keeps TanStack Router from generating
routes for them. Only `index.tsx` is a route file.

The twenty examples cover very different philosophies: timed cycles, payload guards,
compound brewing, security gates, pipelines, countdowns, hierarchy, pause states,
hardware preconditions, and workflow boards. Each page owns a real interpreter
created in its route context — never a mock state.

## Non-negotiable rules

1. **Each example machine lives in its route folder.** The four files are
   `src/routes/machines/<slug>/index.tsx`, `-machine.ts`, `-service.ts` and
   `-page.tsx`. The site-core machines stay in `src/machines/docs/`.
2. **Configs are pure data.** Actions, guards and delays are names in the config;
   implementations live in `provideOptions`.
3. **Context only changes through `assign`.** Never mutate context in a page.
4. **The page does not imitate the machine.** Controls call `service.send(...)`;
   selectors read `useService(service)`. No local boolean replaces a state.
5. **The service is route-owned.** Each machine route provides its own
   `machineService` through the route `context` option.
6. **Use route `context`, never `beforeLoad`, for the service.** TanStack Start
   validates `beforeLoad` results as serializable and rejects interpreter or machine
   instances. The route `context` factory is the non-serialized channel.
7. **Tailwind classes must be literal.** Write complete class strings in source;
   derive variants through records such as `ACCENT`, not string concatenation that
   hides entire class names from the scanner.
8. **Keep the page accessible.** Label icon-only buttons, use `aria-pressed` for
   filters, keep motion behind `motion-safe:` / `prefers-reduced-motion`, and
   maintain visible focus.
9. **Clean the service up.** `useStartMachine` starts it on mount and calls `stop()`
   on unmount, discarding every pending `after` timer.

## Step 1 — design the machine

Pick a `slug`, one sentence of philosophy, and the statechart features the page
should teach. Good examples:

- traffic light → `after`, tags, emergency branch
- vending → payload guards, credit context, delayed drop
- coffee → compound `brewing` with ordered children
- rocket → countdown activity plus a delayed launch transition
- character → parent `alive` state with inherited `HIT`
- wizard → guards on validation, one state per step

Prefer a **sync** machine unless the page really needs async actions. All current
examples use `sync: true`.

## Step 2 — create the machine file

`src/routes/machines/<slug>/-machine.ts`:

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const exampleMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['waiting'],
        on: { START: { target: '/running', actions: 'setStarted' } },
      },
      running: {
        tags: ['busy'],
        after: { FINISH: { target: '/done', actions: 'finish' } },
        on: { CANCEL: { target: '/idle', actions: 'reset' } },
      },
      done: { tags: ['done'], on: { RESET: { target: '/idle', actions: 'reset' } } },
    },
  },
  {
    context: type({ startedAt: 'string', message: 'string' }),
    eventsMap: type({ START: 'never', CANCEL: 'never', RESET: 'never' }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    setStarted: assign(({ context }) => ({
      ...context,
      startedAt: new Date().toISOString(),
      message: 'Started.',
    })),
    finish: assign('message', () => 'Finished by a delayed transition.'),
    reset: assign(() => ({ startedAt: '', message: 'Reset.' })),
  },
  delays: { FINISH: 1_500 },
}));
```

### Payload events

Declare the payload shape and use a mapped `assign`/guard:

```ts
eventsMap: type({
  SELECT: { name: 'string', price: 'number' },
}),

actions: {
  choose: assign('product', { SELECT: ({ payload }) => payload.name }),
},

guards: {
  canAfford: {
    SELECT: ({ context, payload }) => context.credit >= payload.price,
  },
},
```

Send with an object:

```ts
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

### `assign` gotchas verified in this repository

- `assign('key', bareFunction)` is fine when the function only needs `context`.
- For payload-based updates, use `assign('key', { EVENT: handler })` so `payload` is
  narrowed.
- A **keyless** `assign(fn)` must return the **whole context object**. Spread the
  current context: `assign(({ context }) => ({ ...context, ... }))`.
- A plain object as the first argument (`assign({ a: 1 })`) is not a valid overload.
- Delayed self-transitions do **not** re-arm: a transition targeting its own state is
  internal, so the state is never re-entered, the cached `after` timer fires once and
  `always` is only evaluated on entry. Repeatable ticks need an external hop through
  a twin state (for example `focus` → `checkFocus` → `focus`), so each tick re-enters
  the phase and re-runs its guards. Twin names must not start with the phase path,
  because the library resolves hierarchy by path prefix. The pomodoro machine uses
  this pattern and is covered by a test. Activities tick repeatedly but never
  re-evaluate `always`.
- Nested targets use full paths: `/brewing/extracting`, `/alive/attacking`.

## Step 3 — create the service file

`src/routes/machines/<slug>/-service.ts`:

```ts
import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { exampleMachine } from './-machine';

export type ExampleService = SyncInterpreterFrom<typeof exampleMachine>;

export const createExampleService = () =>
  interpret(exampleMachine, { context: { startedAt: '', message: 'Waiting.' } });
```

The page imports only the `ExampleService` type. The route imports only
`createExampleService`, so reading the machine file is never required outside the
service.

## Step 4 — add catalog metadata

In `src/machines/catalog.ts`, append to `MACHINES`:

```ts
{
  slug: 'example',
  title: 'Example machine',
  tagline: 'One sentence of philosophy.',
  description: 'What the page and the machine teach, in plain prose.',
  family: 'software', // motion | commerce | domestic | software | play
  accent: 'cyan',     // red | orange | yellow | green | cyan | purple
  icon: Wifi,         // imported from lucide-react
  states: ['idle', 'running', 'done'],
  events: ['START', 'CANCEL', 'RESET'],
  concepts: ['after', 'guards', 'assign'],
},
```

The index page groups cards by family, so the machine appears automatically once the
catalog entry exists. Use literal accent classes through `ACCENT[...]`.

## Step 5 — create the page component

`src/routes/machines/<slug>/-page.tsx`:

```tsx
import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Play } from 'lucide-react';

import { useStartMachine } from '#/ui/helpers';
import type { FC } from '#types';

import type { ExampleService } from './-service';

type Props = { service: ExampleService };

export const ExamplePage: FC<Props> = ({ service }) => {
  useStartMachine(service);

  const hooks = useService(service);
  const state = hooks.state({ selector: s => s.value as string });
  const message = hooks.state({ selector: s => s.context.message });

  return (
    <div className='bg-[#0b1114] px-4 py-10 text-[#e8f6fb] sm:px-8'>
      <div className='mx-auto max-w-6xl'>
        <Link
          to='/machines'
          className='inline-flex items-center gap-2 font-mono text-xs text-[#8fb4c2]'
        >
          <ArrowLeft className='h-3.5 w-3.5' /> All machines
        </Link>

        <h1 className='mt-8 font-sans text-5xl font-extrabold'>
          A page shaped like its machine.
        </h1>
        <p className='mt-2 font-mono text-xs'>state: {state}</p>
        <p className='mt-2 text-sm'>{message}</p>

        <button
          type='button'
          onClick={() => service.send('START')}
          className='mt-6 inline-flex items-center gap-2 rounded-xl bg-[#66d9ef] px-4 py-3 font-mono text-sm font-bold text-[#071820]'
        >
          <Play className='h-4 w-4' /> START
        </button>
      </div>
    </div>
  );
};
```

Page rules:

- Read compound state with `hooks.isInside('brewing.grinding')`; the helper uses dot
  paths from `decomposeSV`.
- Use `hooks.can('EVENT')` only as a structural hint. Guards are evaluated when the
  event is sent.
- Every interactive control must map to a declared event. Disabled styling is a
  courtesy; the machine remains the authority.
- The visual language should come from the subject. Existing pages use asphalt,
  cream, terminal green, neon vending glass, bank screens, an elevator shaft, paper
  receipts, a launch pad, an RPG HUD, an appliance drum, a sky scene, and a kanban
  board.
- Never render `MachineFooter` from a page; the `/machines` layout route
  (`src/routes/machines/route.tsx`) adds it to every machine detail page.

## Step 6 — create the route

`src/routes/machines/<slug>/index.tsx`:

```tsx
import { createFileRoute } from '@tanstack/react-router';

import { ExamplePage } from './-page';
import { createExampleService } from './-service';

export const Route = createFileRoute('/machines/example/')({
  context: () => ({ machineService: createExampleService() }),
  head: () => ({
    meta: [
      { title: 'Example machine — machine examples' },
      { name: 'description', content: 'A short page description.' },
    ],
  }),
  component: function ExampleRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <ExamplePage service={service} />;
  },
});
```

Why this exact shape:

- `context` (not `beforeLoad`) is what makes the interpreter available to
  `Route.useRouteContext`.
- `machineService` is intentionally the same key on every machine route. Each route
  owns its own instance, so navigating creates a fresh session.
- The page receives the typed service as a prop; there is no cast and no generic
  service union.
- The `$machineId.tsx` fallback only handles unknown slugs. Static machine routes win
  over the dynamic fallback.

## Step 7 — test, type-check, build

Add a test to `src/__tests__/examples.test.ts` (or a new test file) that imports the
factory from the machine folder, starts the service, sends the meaningful events, and
stops it. Use real timers for `after` transitions:

```ts
import { describe, expect, test } from 'vite-plus/test';

import { createExampleService } from '../routes/machines/example/-service';

const service = createExampleService();
service.start();
service.send('START');
expect(service.value).toBe('running');
await wait(1_600);
expect(service.value).toBe('done');
service.stop();
```

Then run:

```bash
cd docs/tan-react
pnpm exec tsr generate
pnpm exec tsc --noEmit -p tsconfig.json
pnpm exec vp test run src/__tests__/examples.test.ts
pnpm run _build
```

Optionally smoke-test SSR:

```bash
node -e "const {spawn}=require('child_process'); const p=spawn('node',['.output/server/index.mjs'],{stdio:'ignore',env:{...process.env,PORT:'3101'}}); setTimeout(async()=>{const r=await fetch('http://localhost:3101/machines/example'); console.log(r.status, (await r.text()).includes('Example machine')); p.kill('SIGKILL')},2000)"
```

## Review checklist

- [ ] The four files live in `src/routes/machines/<slug>/`: `index.tsx`,
      `-machine.ts`, `-service.ts` and `-page.tsx`.
- [ ] Every non-route file name starts with `-` so it is ignored by the route
      generator.
- [ ] Context and events are fully typed; payload events use object sends.
- [ ] Every referenced action, guard and delay exists in `provideOptions`.
- [ ] Catalog entry added with family, accent, icon, states, events, concepts.
- [ ] Page uses `useStartMachine`, `useService`, declared events only.
- [ ] Page has a visual identity derived from the machine, not a shared card.
- [ ] Route uses `context: () => ({ machineService: create...Service() })`.
- [ ] `head` metadata is set.
- [ ] Page omits `MachineFooter`; the `/machines` layout route renders it.
- [ ] Type-check, machine tests and production build pass.

## Known unrelated test issue

`src/__tests__/machines.test.ts` test `#14` waits 2 seconds while the site-core
`docsMachine` declares a 5-second `RESOLVE` delay. Fix the wait or the delay when
touching that home-page playground; it is independent from the machine gallery.
