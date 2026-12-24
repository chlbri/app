---
name: create-machine
description:
  Create a new state machine plus its dedicated page, service, wire-up and tests in a
  frontend or full-stack project. Use when adding an example/interactive machine,
  changing an existing machine page, or working with a machine catalog, route-owned
  interpreters, or state-machine conventions. Framework- and repo-agnostic; examples
  show `@bemedev/app` with TanStack Router, but adapt to the project at hand.
---

# Create a machine

This skill describes how to add a state machine and its interactive page without
breaking the target project's conventions. It is intentionally generic: first
**discover** the project's layout and conventions, then follow the steps.

## Step 0 — discover the project conventions

Before writing anything, inspect the repo and answer:

1. **State-machine library**: is it `@bemedev/app`, XState, or something else? Check
   `package.json` and an existing machine file.
2. **Machine location**: where do existing machines live? (e.g. `src/machines/`,
   `src/routes/<area>/<slug>/`, a feature folder).
3. **File naming**: what naming separates route files from helper files (for example
   a `-` prefix in TanStack Router)? Match it.
4. **Router/framework**: how are pages registered? Is there a catalog/manifest that
   lists machines, or does the file system drive routing?
5. **Interpreter ownership**: is the service created per route/context, per
   component, or in a global store? Find an existing example and copy it.
6. **UI helpers**: is there a shared hook for starting/stopping a service, and a
   shared layout for machine pages?
7. **Styling**: what styling system and design tokens are in use (Tailwind, CSS
   modules, CSS vars)? Check how class names are generated.
8. **Tests**: which test runner and where do machine tests live?

If the project has an existing machine, treat it as the canonical template and mirror
its structure exactly.

## Core rules (library-agnostic)

1. **One machine per feature.** Keep machine config, interpreter/service, UI and
   route in the feature's folder, following the project's naming.
2. **Configs are pure data.** Actions, guards and delays are referenced by name in
   the config; implementations live in the options/provision block.
3. **Context changes only through `assign` (or the library's equivalent).** Never
   mutate context or machine state from UI code.
4. **The page does not imitate the machine.** Controls send events to the
   interpreter; selectors read its state. Do not mirror machine state into local
   component state (`useState`) as a substitute.
5. **The interpreter has one clear owner.** Follow the project's existing pattern
   (route context, component effect, store). Do not create the interpreter inline
   during render.
6. **Owned interpreters are cleaned up.** Start/stop (or subscribe/unsubscribe) on
   mount/unmount so timers and scheduled transitions are discarded.
7. **Everything referenced must exist.** Every action, guard, delay and target used
   in the config is implemented/typed. Nested targets use full paths.
8. **Type context and events.** Declare shapes; use typed payload sends rather than
   untyped casts.
9. **Accessibility and literal styles.** Label icon-only buttons, reflect toggle
   state (`aria-pressed`), respect `prefers-reduced-motion`, keep visible focus. If
   utility classes are scanned at build time (e.g. Tailwind), write complete class
   strings; derive variants through records, not string concatenation.
10. **Test the machine, not just the page.** Assert meaningful transitions and clean
    up timers.

## Step 1 — design the machine

Pick a slug/id, one sentence of philosophy, and the statechart features to
demonstrate. Typical choices:

- timed transitions (`after`/delays), tags
- payload guards and context-driven guards
- compound/nested states with ordered children
- parallel states and activities
- hierarchy with inherited events
- validation guards and one state per step (wizard-style)

Prefer a synchronous machine unless async actions are genuinely needed. Keep the
state set small and names meaningful.

## Step 2 — create the machine definition

Place it where the project keeps machines, following naming conventions. Example
using `@bemedev/app`:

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

For a different library (e.g. XState), keep the same separation: pure config + a
provision/options block, typed context/events, named actions/guards/delays.

### Payload events

Declare the payload shape and use mapped handlers:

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
`service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });`

### Common gotchas (`@bemedev/app`)

Verify these against the installed version if behavior looks different:

- `assign('key', fn)` is fine when `fn` only needs `context`.
- For payload-based updates, use `assign('key', { EVENT: handler })` so `payload` is
  narrowed.
- A **keyless** `assign(fn)` must return the **whole context object**; spread the
  current context.
- A plain object as the first argument (`assign({ a: 1 })`) is not a valid overload.
- A delayed transition targeting its **own** state is internal, so it is not
  re-armed: `after` fires once and `always` only re-runs on entry. For repeatable
  ticks, hop through an external twin state (for example `phase` → `checkPhase` →
  `phase`). Twin names must not start with the phase path, because hierarchy resolves
  by path prefix. Activities tick repeatedly but do not re-evaluate `always`.
- Nested targets use full paths such as `/brewing/extracting`.

## Step 3 — create the service / interpreter wrapper

Wrap interpreter creation in one factory so only it imports the machine config:

```ts
import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { exampleMachine } from './example-machine';

export type ExampleService = SyncInterpreterFrom<typeof exampleMachine>;

export const createExampleService = () =>
  interpret(exampleMachine, { context: { startedAt: '', message: 'Waiting.' } });
```

Pages import only the service type; routes/owners import only the factory. This keeps
the machine definition out of UI imports and gives one place to change initial
context.

## Step 4 — register in catalog / routing metadata (if the project has one)

If machines are listed in a manifest, append an entry following the existing schema
(slug, title, tagline, description, grouping, icon, accent, states, events,
concepts). If routing is filesystem-based, registering a route is enough. Match the
existing field names and enums; do not invent new ones.

## Step 5 — create the page component

Wire UI controls to events and read state from the interpreter, using the project's
existing hooks/selectors:

```tsx
// illustrative — use the project's own hooks and router
export const ExamplePage = ({ service }: { service: ExampleService }) => {
  useStartService(service); // project's start/stop helper
  const state = useServiceState(service, s => s.value);
  const message = useServiceState(service, s => s.context.message);

  return (
    <main>
      <p>state: {state}</p>
      <p>{message}</p>
      <button type='button' onClick={() => service.send('START')}>
        START
      </button>
    </main>
  );
};
```

Page rules:

- Read compound state with the project's containment helper (e.g. `isInside('a.b')`)
  rather than string-slicing state values.
- `can('EVENT')`/similar is only a structural hint; guards run when the event is
  actually sent.
- Every interactive control must send a declared event. Disabled styling is a
  courtesy; the machine stays the authority.
- Give the page a visual identity derived from the subject rather than a shared card,
  unless the project intentionally uses a uniform template.
- Do not render shared page chrome (footer/header) inside the page if the router or
  layout already adds it.

## Step 6 — wire the route / entry point

Use the ownership pattern discovered in Step 0. For TanStack Router with route-owned
interpreters, prefer the route `context` (not `beforeLoad`) because `beforeLoad`
results are validated as serializable and reject interpreter instances:

```tsx
export const Route = createFileRoute('/machines/example/')({
  context: () => ({ machineService: createExampleService() }),
  head: () => ({
    meta: [
      { title: 'Example machine' },
      { name: 'description', content: 'A short page description.' },
    ],
  }),
  component: function ExampleRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <ExamplePage service={service} />;
  },
});
```

Keep the context key consistent with other routes in the project. The page receives a
typed service as a prop, avoiding casts and service unions.

## Step 7 — test and validate

Add/update a test beside existing machine tests: start the service, send the
meaningful events, assert states, wait for delayed transitions with real timers (or
fake timers if the project uses them), then stop the service.

```ts
const service = createExampleService();
service.start();
service.send('START');
expect(service.value).toBe('running');
await wait(1_600);
expect(service.value).toBe('done');
service.stop();
```

Then run the project's own validation, discovered from `package.json`/CI - typically
in this order: format/lint, type-check, generate routes if applicable, targeted
tests, then a production build. Only report validation as passed when you actually
ran it.

## Review checklist

- [ ] Machine, service wrapper, page and entry point live where the project keeps
      them; helper files respect the project's naming/route-ignore rules.
- [ ] Context and events are typed; payload events are sent as objects.
- [ ] Every referenced action, guard, delay and target exists (full paths for nested
      targets).
- [ ] The interpreter has a single owner and is cleaned up on unmount.
- [ ] Controls only send declared events; selectors read the interpreter; no
      duplicated local state mirrors machine state.
- [ ] Catalog/route metadata updated following the existing schema (if present).
- [ ] Page is accessible and uses literal style tokens that the build scanner can
      see.
- [ ] Shared layout chrome is not duplicated inside the page.
- [ ] Machine test covers the meaningful transitions and stops the service.
- [ ] Project's lint/format/type-check/test/build steps pass.
