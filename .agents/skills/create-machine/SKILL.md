---
name: create-machine
description:
  Create a new example state machine and its dedicated documentation page in a docs
  site built with a TanStack Start / file-based router. Use when adding a machine to
  a `/machines` gallery, changing an example page, or working with the machine
  catalog, route-owned services and page conventions.
---

# Create a machine

This skill describes how to add an example state machine and its dedicated page to a
docs site, following the conventions the gallery uses.

## Repository discovery

Before applying the workflow, locate the equivalents in the current repository:

- **Docs site root** (`<docs-site>`) — the app that owns the gallery and docs.
- **Machine route folder** (`<machine-routes>`) — where machine pages live (something
  like `src/routes/machines/`).
- **Shared machine hook** (`<ui-helpers>`) — the module that starts and stops a
  service on mount/unmount (for example `useStartMachine`).
- **Gallery catalog** (`<machine-catalog>`) — the module exporting the machine list
  and its metadata.
- **Layout route and footer** — the parent route that wraps every machine page and
  any shared footer component it renders.
- **Unknown-slug fallback** — the dynamic route handling slugs that do not match a
  machine.
- **Statechart library** (`<machine-lib>`) and its framework bindings
  (`<machine-react-lib>`) — the packages providing `createMachine`, `interpret`,
  `provideOptions`, `assign`, `useService` and the `SyncInterpreterFrom` type.
- **Shared types alias** (`<types-alias>`) — the project's import alias for common
  types such as `FC`.
- **Validation commands** — the project's content/route generation, typecheck, test
  and build commands, plus its test runner.

Use the names you discover in place of the placeholders below. Everything else in
this skill is a reusable pattern, not a binding to one repository.

## Layout

Each example lives in one folder named after its slug under `<machine-routes>`:

| Concern               | Location                                             |
| --------------------- | ---------------------------------------------------- |
| Machine configuration | `<machine-routes>/<slug>/-machine.ts`                |
| Machine service       | `<machine-routes>/<slug>/-service.ts`                |
| Page component        | `<machine-routes>/<slug>/-page.tsx`                  |
| Route file            | `<machine-routes>/<slug>/index.tsx`                  |
| Shared hook           | `<ui-helpers>` (`useStartMachine`)                   |
| Layout route          | `<machine-routes>/route.tsx`                         |
| Layout footer         | shared footer component rendered by the layout route |
| Gallery metadata      | `<machine-catalog>`                                  |
| Gallery index         | `<machine-routes>/index.tsx`                         |
| Unknown-slug fallback | `<machine-routes>/$machineId.tsx` (or equivalent)    |
| Site-core machines    | a `machines/` folder outside the per-slug route tree |

The `-` prefix on `-machine.ts`, `-service.ts` and `-page.tsx` keeps the router's
file-based route generator from creating routes for them. Only `index.tsx` is a route
file.

Each page owns a real interpreter created in its route context — never a mock state.

## Non-negotiable rules

1. **Each example machine lives in its route folder.** The four files are
   `index.tsx`, `-machine.ts`, `-service.ts` and `-page.tsx` under
   `<machine-routes>/<slug>/`. Site-core machines stay in their own folder.
2. **Configs are pure data.** Actions, guards and delays are names in the config;
   implementations live in `provideOptions`.
3. **Context only changes through `assign`.** Never mutate context in a page.
4. **The page does not imitate the machine.** Controls call `service.send(...)`;
   selectors read `useService(service)`. No local boolean replaces a state.
5. **The service is route-owned.** Each machine route provides its own
   `machineService` through the route `context` option.
6. **Use route `context`, never `beforeLoad`, for the service.** The router validates
   `beforeLoad` results as serializable and rejects interpreter or machine instances.
   The route `context` factory is the non-serialized channel.
7. **Tailwind classes must be literal.** Write complete class strings in source;
   derive variants through records such as an `ACCENT` map, not string concatenation
   that hides entire class names from the scanner.
8. **Keep the page accessible.** Label icon-only buttons, use `aria-pressed` for
   filters, keep motion behind `motion-safe:` / `prefers-reduced-motion`, and
   maintain visible focus.
9. **Clean the service up.** The shared hook starts it on mount and calls `stop()` on
   unmount, discarding every pending `after` timer.

## Step 1 — design the machine

Pick a `slug`, one sentence of philosophy, and the statechart features the page
should teach. Illustrative themes:

- traffic light → `after`, tags, emergency branch
- vending → payload guards, credit context, delayed drop
- coffee → compound `brewing` with ordered children
- rocket → countdown activity plus a delayed launch transition
- character → parent `alive` state with inherited `HIT`
- wizard → guards on validation, one state per step

Prefer a **sync** machine unless the page really needs async actions. When the
statechart library supports it, `sync: true` keeps tests deterministic.

## Step 2 — create the machine file

`<machine-routes>/<slug>/-machine.ts`:

```ts
import { createMachine } from '<machine-lib>';
import { type } from '<machine-lib>/typings';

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

### `assign` and statechart gotchas

These follow from the statechart library's API and semantics; confirm against the
current version in the repo:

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
  because the library resolves hierarchy by path prefix. Activities tick repeatedly
  but never re-evaluate `always`.
- Nested targets use full paths: `/brewing/extracting`, `/alive/attacking`.

## Step 3 — create the service file

`<machine-routes>/<slug>/-service.ts`:

```ts
import { interpret } from '<machine-lib>';
import type { SyncInterpreterFrom } from '<machine-lib>/types';

import { exampleMachine } from './-machine';

export type ExampleService = SyncInterpreterFrom<typeof exampleMachine>;

export const createExampleService = () =>
  interpret(exampleMachine, { context: { startedAt: '', message: 'Waiting.' } });
```

The page imports only the `ExampleService` type. The route imports only
`createExampleService`, so reading the machine file is never required outside the
service.

## Step 4 — add catalog metadata

In `<machine-catalog>`, append an entry to the exported machine list (shown here as
`MACHINES`):

```ts
{
  slug: 'example',
  title: 'Example machine',
  tagline: 'One sentence of philosophy.',
  description: 'What the page and the machine teach, in plain prose.',
  family: 'software', // one of the families the gallery defines
  accent: 'cyan',     // one of the accents the site defines
  icon: Wifi,         // a lucide-react icon, or the project's icon set
  states: ['idle', 'running', 'done'],
  events: ['START', 'CANCEL', 'RESET'],
  concepts: ['after', 'guards', 'assign'],
},
```

The index page groups cards by family, so the machine appears automatically once the
catalog entry exists. Use literal accent classes through the site's accent map.

## Step 5 — create the page component

`<machine-routes>/<slug>/-page.tsx`:

```tsx
import { useService } from '<machine-react-lib>';
import type { FC } from '<types-alias>';
import { useStartMachine } from '<ui-helpers>';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Play } from 'lucide-react';

import type { ExampleService } from './-service';

type Props = { service: ExampleService };

export const ExamplePage: FC<Props> = ({ service }) => {
  useStartMachine(service);

  const hooks = useService(service);
  const state = hooks.state({ selector: s => s.value as string });
  const message = hooks.state({ selector: s => s.context.message });

  return (
    <div className='px-4 py-10 sm:px-8'>
      <div className='mx-auto max-w-6xl'>
        <Link
          to='/machines'
          className='inline-flex items-center gap-2 font-mono text-xs'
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
          className='mt-6 inline-flex items-center gap-2 rounded-xl px-4 py-3 font-mono text-sm font-bold'
        >
          <Play className='h-4 w-4' /> START
        </button>
      </div>
    </div>
  );
};
```

Page rules:

- Read compound state with `hooks.isInside('<parent>.<child>')`; the helper uses dot
  paths from the library's state decomposition.
- Use `hooks.can('EVENT')` only as a structural hint. Guards are evaluated when the
  event is sent.
- Every interactive control must map to a declared event. Disabled styling is a
  courtesy; the machine remains the authority.
- Derive the visual language from the subject, using the site's design tokens.
- Never render the shared machine footer from a page; the layout route
  (`<machine-routes>/route.tsx` or your project's equivalent) adds it to every
  machine detail page.

## Step 6 — create the route

`<machine-routes>/<slug>/index.tsx`:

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
- The dynamic fallback route (`$machineId.tsx` or equivalent) only handles unknown
  slugs. Static machine routes win over the dynamic fallback.

## Step 7 — test, type-check, build

Add a test (in the project's test folder or a new test file) that imports the factory
from the machine folder, starts the service, sends the meaningful events, and stops
it. Use real timers for `after` transitions and the project's test runner/imports:

```ts
import { createExampleService } from '<machine-routes>/example/-service';
import { describe, expect, test } from '<test-runner>';

const service = createExampleService();
service.start();
service.send('START');
expect(service.value).toBe('running');
await wait(1_600);
expect(service.value).toBe('done');
service.stop();
```

Then run the project's commands — route/content generation (if the router or content
layer needs it), typecheck, the machine tests, and a production build. Use whatever
commands the repository defines for these steps.

Optionally smoke-test the built server by starting it on a free port and requesting
the new machine page, checking that it returns `200` and contains the page title.

## Review checklist

- [ ] The four files live in `<machine-routes>/<slug>/`: `index.tsx`, `-machine.ts`,
      `-service.ts` and `-page.tsx`.
- [ ] Every non-route file name starts with `-` so it is ignored by the route
      generator.
- [ ] Context and events are fully typed; payload events use object sends.
- [ ] Every referenced action, guard and delay exists in `provideOptions`.
- [ ] Catalog entry added with family, accent, icon, states, events, concepts.
- [ ] Page uses the shared start hook and `useService`, declared events only.
- [ ] Page has a visual identity derived from the machine, not a shared card.
- [ ] Route uses `context: () => ({ machineService: create...Service() })`.
- [ ] `head` metadata is set.
- [ ] Page omits the shared footer; the layout route renders it.
- [ ] Typecheck, machine tests and production build pass.
