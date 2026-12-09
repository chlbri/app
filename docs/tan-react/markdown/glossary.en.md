---
title: 'Glossary'
summary: 'Every term used across the @bemedev/app* family, in alphabetical order.'
kind: guide
level: beginner
tags:
  - reference
  - vocabulary
date: '2025-11-30'
author: chlbri
order: 3
---

# Glossary

Every term used across the `@bemedev/app*` family, in alphabetical order. Each entry
says where the term lives (config, types, options, or binding) so you always know
which token you are looking at.

---

## A

### `action`

A named side-effect that runs when a transition is taken, a state is entered
(`entry`) or exited (`exit`), or an actor emits. In a machine config, actions are
referenced by their **string name only** — implementations are provided separately
through `provideOptions`, `addOptions`, or `createOptions`.

```typescript
// config — names only
on: { LOGIN: { target: '/authenticated', actions: 'log' } }

// options — implementations
provideOptions(({ action }) => ({
  actions: { log: action(({ event }) => console.log(event)) },
}))
```

The core library ships action helpers: `assign`, plain `action`, `sendTo`,
`resend`/`forceSend`, batch & loop helpers, `filter`/`erase`, activity lifecycle
actions (`pause`, `resume`, `stop`) and async actions for async machines.

### `activity`

Long-running, cancellable work attached to a state, declared under `activities`.
Backed by `@bemedev/interval3`, a cancellable interval whose delay is **recomputed on
every pass** (dynamic cadence). Activities expose a pause/resume/stop lifecycle that
the interpreter drives, and their lifecycle can be observed through the matching
lifecycle actions.

```typescript
polling: {
  activities: { POLL: 'refresh' },
  on: {
    PAUSE: { actions: 'pausePoll' },
    RESUME: { actions: 'resumePoll' },
    STOP: { actions: 'stopPoll' },
  },
}
```

### `actor`

The umbrella term for **external work** a machine connects to. Two kinds:

| Actor      | Shape                    | Direction                 | Control      |
| ---------- | ------------------------ | ------------------------- | ------------ |
| `emitters` | `() => Pausable<T>`      | Source → machine (listen) | none         |
| `children` | `() => Interpreter<...>` | Bidirectional (talk)      | `sendTo` API |

Actors are declared in config by name and implemented in the `actors` section of the
options. See `emitter`, `child`, `actorsMap`, `sendTo`.

### `after`

Timed (delayed) transitions. Keys are **delay names** (or fixed values); the
transition fires automatically once the delay elapses. When several delays are
declared, the **shortest one whose guard passes wins**.

```typescript
idle: {
  after: {
    POLL: '/refreshing';
  }
}
// delays: { POLL: 5000 } — provided in the options
```

Leaving the state before the delay elapses cancels the pending timer.

### `always`

Eventless transitions, evaluated **every time a state is entered**, before any event
is processed. Candidates are evaluated top-to-bottom; the first guard that passes
wins. A circular chain of `always` transitions is treated as a no-op.

```typescript
gate: {
  always: [
    { guards: 'isAdmin', target: '/adminDashboard' },
    { guards: 'isLoggedIn', target: '/dashboard' },
    '/login', // catch-all fallback
  ],
}
```

### `ambient types`

TypeScript declarations merged globally, without imports. The CLI writes `app.gen.ts`
(machines) and `app.contract.gen.ts` (contracts), which augment the `Register`
interface of `@bemedev/app-contract/registry`. A named machine or contract then
resolves its whole typing surface through that ambient entry — no import chain
needed. See `Register`.

### `app.gen.ts` / `app.contract.gen.ts`

Generated files produced by `@bemedev/app-cli`. `app.gen.ts` registers machines
(`createMachine('name', ...)` calls found in `*.machine.ts` / `*.fsm.ts` files) and
`app.contract.gen.ts` registers contracts (`createContract('name', ...)` calls found
in `*.contract.ts` files). Both feed the `Register` interface.

### `assign`

The primary action helper for updating **context**. `assign(key, fn)` writes one
context key; `assign(key, map)` dispatches on the received event with an `else`
fallback.

```typescript
provideOptions(({ assign }) => ({
  actions: {
    increment: assign('count', ({ context }) => context.count + 1),
    log: assign('logs', {
      LOGIN: ({ context, payload }) => [...context.logs, payload],
      else: ({ context }) => context.logs,
    }),
  },
}));
```

### `actorsMap`

Part of the machine **types**: a schema describing each actor's events and payloads,
so emitters and children are fully typed. Declared as `types.actorsMap` and readable
as `ContractActorsMap<typeof contract>`.

---

## B

### `betterTimeout`

Internal utility of `@bemedev/app`: a cancellable timeout with an `onError` handler
and a `maxTime` bound. It backs delayed transitions. Exported for advanced use.

### `BetterSet<T>`

An extended `Set` shipped by `@bemedev/app`, supporting keyed intersections
(`common`, `byId`) and other set operations used by the runtime. Exported as an
internal utility.

### `buildHelpers`

Contract-driven helper builder from `@bemedev/app-options` that produces the
option-creation helpers without needing a machine instance. See `createOptions`.

---

## C

### `child`

An actor that is a **nested interpreter**. The parent creates it through
`actors.children.<name>` and talks to it with `sendTo`; the child can report back by
handling the events declared in its config. A child's public context can be mapped
into the parent's `pContext` through `contexts`.

```typescript
actors: {
  children: {
    worker: {
      src: 'workerMachine',
      on: { PONG: { actions: 'notify' } },
    },
  },
},
```

### `CLI`

`@bemedev/app-cli`. Commands:

- `generate` — one-shot scan of machine files (`*.machine.ts`, `*.fsm.ts`), writing
  `app.gen.ts`.
- `generate --contract` — scans `*.contract.ts` files only, writing
  `app.contract.gen.ts`.
- `watch` / `watch --contract` — regenerate on change; also scaffolds a
  `createContract` starter when a new empty `*.contract.ts` appears.

The CLI parses source with an AST (`parseTree`), so registration is static and
reliable.

### `config`

The machine definition: **pure, serialisable JSON data**. States, transitions, guard
names, action names, delay names — never implementations.

```typescript
{
  initial: 'idle',
  states: {
    idle: { on: { FETCH: { guards: 'canFetch', target: '/loading' } } },
    loading: { after: { TIMEOUT: '/error' } },
    success: {},
    error: { always: [{ guards: 'hasRetry', target: '/idle' }] },
  },
}
```

Strictly typed: unknown keys are rejected at compile time (`NoExtraKeysConfig`).

### `constructTests`

`@bemedev/app-vitest` helper. Builds a declarative test sequence for an interpreter —
send events, tick, assert — removing manual `await`/assert boilerplate in Vitest
suites.

### `context`

The machine's **public extended state** — data that changes over time. Its shape is
declared with a schema in `types.context`; initial values are given at `interpret`
time; updates happen exclusively through `assign` actions.

```typescript
interpret(machine, { context: { count: 0, logs: [] } });
```

Read as `ContractContext<typeof contract>`.

### `contract`

The **single source of truth**. A frozen object produced by `createContract` that
carries the machine `config` plus its whole typing surface (`context`, `pContext`,
`eventsMap`, `actorsMap`, `sync`, inferred `events`, `tags`, `paths`, and the
`options` surface). It contains **no** implementations, so it can be shared with API
layers and consumers that only need the types.

```typescript
const contract = createContract(config, types);
const machine = createMachine(contract);
type Events = ContractEvents<typeof contract>;
```

Also available named: `createContract('auth', config, types)` — the name is
type-level only and selects the matching `Register` entry.

### `createCan` / `createIsInside`

The SolidJS bindings from `@bemedev/app-solidjs`: signals answering "can this event
be sent?" and "is the machine inside this state?". Mirror of the React `useCan` /
`useIsInside`.

### `createMachine`

Core factory of `@bemedev/app`. Accepts a contract, or a config plus types. Returns a
`SyncMachine` when `types.sync` is `true`, an `AsyncMachine` otherwise. Machines
expose `provideOptions`, `addOptions`, `createOptions` and (4.0) `describe`.

### `createOptions`

`@bemedev/app-options` factory that builds the options object **from a contract
alone** — no machine instance needed:

```typescript
const options = createOptions(authContract)(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));
```

Plugins are composed in with `.use(plugin)`.

### `createService` / `createState`

The SolidJS bindings from `@bemedev/app-solidjs`: `createService` binds an
interpreter to the component tree, `createState` selects a slice of state as a
signal.

### `createUtilities`

`@bemedev/app-plugins` helper that builds the plugin **utilities** available inside
`createOptions` (helpers passed to your option factories, such as `same`). Plugins
extend this utility surface.

---

## D

### `delay`

A named duration used by `after` transitions and activities. Provided in the options
`delays` map as a number, or as a function of the current state for **dynamic
cadence**:

```typescript
provideOptions(() => ({
  delays: { POLL: 5000, RETRY_DELAY: ({ context }) => context.retryCount * 1000 },
}));
```

Delay bounds (min/max) are supported for function delays.

### `describe`

Attaches human- and agent-facing descriptions to **any token** (general, states,
actions, events, …) without polluting the config. Available on both contracts and
machines; calls are cumulative and the merged hierarchy is typed by
`DescriptionProps`. In 4.0.0 it replaces every inline `description` field.

```typescript
authContract.describe({
  general: ['Authenticates a user'],
  states: { '/idle': ['Waits for a login attempt'] },
  actions: { login: ['Calls the auth API'] },
});
```

### `Describer`

The 3.x `{ name, description }` object form for actions. **Removed in 4.0.0** —
actions and guards are referenced by their plain string name and descriptions move to
`describe`.

---

## E

### `emitter`

An actor that is a **pausable stream** the machine listens to. Declared in config
with `next`, `error` and `complete` handlers; implemented in options as
`() => Pausable<T>`. Emitters never receive events from the machine — they are
read-only sources. They can be state-scoped (started when entering a state, disposed
when leaving).

```typescript
actors: {
  emitters: {
    ticker: {
      next: { actions: 'accumulate' },
      complete: { actions: 'onDone' },
    },
  },
},
```

### `entry` / `exit`

Actions run when a state is entered or exited. Declared on the state node by name,
implemented like any other action.

```typescript
loading: { entry: ['startSpinner'], exit: ['stopSpinner'] }
```

### `event`

The only way to trigger work from outside: `service.send('FETCH', payload?)`. Event
names and payload shapes come from the `eventsMap` schema. The machine reacts by
matching the event against the `on` transitions of its active states, top-to-bottom,
guarded candidates first.

### `eventsMap`

Part of the machine **types**: a schema mapping each event name to its payload type —
`'never'` (no payload accepted), `'undefined'`, `'string'`, object schemas, … It
drives both `send`'s signature and the event union (`ContractEvents`).

---

## F

### `final state`

A terminal state **by convention** — usually named `final`. It is a regular state
node: it can carry tags and, if needed, still declare transitions (the counter demo
allows `RESET` out of `final`).

---

## G

### `guard`

A named predicate gating a transition. Referenced by string in config, implemented in
the options `guards` map. Custom guards are plain functions of
`{ context, event, value, tags }`; async predicates are allowed on async machines.
Several guards on one transition must all pass; composition (`and`, `or`) is
available through `guardBatch` and inline guard objects.

```typescript
on: {
  SUBMIT: [{ guards: 'isOk', target: '/success' }, { guards: 'isRetry', target: '/loading' }, '/error'],
}
```

### `guardBatch`

Helper to compose guards declaratively with `and` / `or` groups, evaluated by the
runtime's `reduceGuards`.

---

## I

### `initial state`

Where the machine starts: the top-level `initial` key, plus one `initial` per nested
level. The interpreter enters the full initial path when started.

### `interpreter` (a.k.a. `service`)

The runtime instance produced by `interpret(machine, { context })`. It holds the
context, processes events, schedules timers, subscribes to actors and notifies
listeners. Lifecycle: `start()` → `send(...)` → `stop()`; disposable through
`Symbol.asyncDispose` (sync machines also support `Symbol.dispose`).

Members include `value` (current state path value), `context`, `status`, `state`,
`can(event)`, `subscribe(...)` and `send`.

---

## M

### `machine`

The compiled artefact of a config plus its contract: either a `SyncMachine` or an
`AsyncMachine`. A machine is inert data with an options surface — the **interpreter**
brings it to life.

### `MachineOptions`

The implementation surface of a machine: `{ actions, guards, delays, actors }`. For
registered (named) machines and contracts the keys are narrowed by the `Register`
entry, so a missing implementation is a compile error.

---

## N

### `names, not references`

The design rule: configs reference actions, guards, delays and actors by **string
name**. Consequences: configs are JSON-serialisable, implementations are swappable,
config shape is testable in isolation, and the CLI can statically extract every name
to generate precise types.

---

## O

### `options`

The bundle of implementations (actions, guards, delays, actors) attached to a machine
or an interpreter. Attached with `machine.provideOptions(...)` /
`machine.addOptions(...)` / `machine.createOptions(...)`, or built standalone with
`createOptions(contract)`. Multiple calls merge.

### `on`

Event-driven transitions. The first guard-passing candidate wins; a bare string is a
target-only shorthand.

---

## P

### `parseTree`

The AST parser inside `@bemedev/app-cli` that reads machine and contract files
statically, extracting names, configs and types to feed the generator.

### `pContext`

The **private context**: state that flows from children into their parent. Declared
with `types.pContext`; children map their public context into it through their
`contexts` mapping. Read as `ContractPContext<typeof contract>`.

### `Pausable<T>`

The stream contract returned by emitters: a source the interpreter can pause and
resume. See `emitter`.

### `paths`

Every state path declared by a config, as a union of strings — e.g.
`'/' | '/idle' | '/authenticated/loading'`. Read as `ContractPaths<typeof contract>`
/ `StatePaths<T>`.

### `plugin`

A unit that extends the utilities available inside `createOptions`. The runtime and
built-in addons live in `@bemedev/app-plugins` (`createUtilities`, `same`); optional
plugins such as `swap` live in `@bemedev/app-bemedev-plugins` and are opted in with
`.use(...)`.

### `provideOptions` / `addOptions`

Machine (and interpreter) methods to attach implementations. `provideOptions` returns
the machine for chaining; repeated calls merge options. Interpreter `addOptions`
enriches a running service.

### `partialCall` / `toArray` / `trueO`

Type and runtime helpers vendored in `@bemedev/app-utils-bemedev` and re-exported
from `@bemedev/app-contract/bemedev` (and `@bemedev/app/bemedev`). They support the
option helpers and the typings system.

---

## R

### `Register`

The augmentable interface mapping registered names to their typing surfaces. Filled
by the generated `app.gen.ts` / `app.contract.gen.ts`. A named
`createMachine('auth', ...)` or `createContract('auth', ...)` resolves its types
through the matching entry.

### `resend` / `forceSend`

Action helpers that (re)send an event to the machine itself — `resend` respects
guards, `forceSend` bypasses them.

### `reduceGuards`

Internal evaluator that reduces guard batches (`and` / `or` trees) to a single
boolean when a transition is processed.

---

## S

### `same`

Built-in plugin utility from `@bemedev/app-plugins`: keeps previous behaviour when an
implementation is not overridden — useful for partial option patches.

### `sendTo`

Action helper for talking to a **child** actor by name:

```typescript
actions: {
  forwardPing: sendTo({ to: 'worker', event: { type: 'PING' } }),
}
```

### `service`

Synonym of **interpreter** in these docs and in the React/Solid bindings
(`useService`). See `interpreter`.

### `state`

A node of the config's `states` tree. A state node can declare: nested `states` and
`initial`, `on`/`after`/`always` transitions, `entry`/`exit` actions, `activities`,
`actors` and `tags`.

### `StatePaths` / `ContractPaths`

Type helpers resolving the union of all state paths of a config or contract.

### `swap`

Optional plugin from `@bemedev/app-bemedev-plugins`. Converts a multi-argument
function into a single-state-argument function by mapping each parameter index to a
context path — used for guards, actions and delays computed from context.

```typescript
const isAdult = swap((age: number) => age >= 18)({ '[0]': '[0].context.age' });
```

### `sync machine`

A machine whose `types.sync` is `true`: `send` is synchronous, actions and guards are
synchronous, `Symbol.dispose` is supported. Without the flag, the machine is
**async**: `send` returns a promise and async actions, guards and actors are allowed.

---

## T

### `tag`

String metadata attached to a state node. Tags of the active state are readable in
every action callback (`{ tags }`) and in framework bindings, letting UI and logic
branch on roles instead of exact paths.

```typescript
loading: {
  tags: ['busy'];
}
```

### `target`

The destination of a transition: a state path. Both plain names and absolute `'/a/b'`
paths appear in the configs of this family.

### `transition`

The edge between states. Three flavors: `on` (event-driven), `after` (delay-driven),
`always` (eventless). A transition carries optional `guards`, `actions` and a
`target`.

### `type` (schema builder)

The schema builder used in `types` (from `@bemedev/app-contract/typings`, re-exported
by `@bemedev/app`). Declares context, event payloads and actor maps:

```typescript
createMachine(config, {
  context: type(({ array }) => ({ count: 'number', logs: array({ id: 'string' }) })),
  eventsMap: type({ START: 'never' }),
  sync: true,
});
```

Primitive strings: `'string'`, `'number'`, `'boolean'`, `'any'`, `'never'`,
`'undefined'`, plus `array(...)` and nested object schemas.

---

## U

### `useService`

`@bemedev/app-reactjs` hook binding an interpreter to a React tree. Returns
`{ state, can, isInside }`:

- `state({ selector, equals, stateEquals })` — selected slice, re-rendered on
  deep-equal change.
- `can(...events)` — with `.or` / `.and` combinators.
- `isInside(...states)` — with `.or` / `.and` combinators.

### `useState` / `useCan` / `useIsInside`

Standalone React hooks from `@bemedev/app-reactjs` accepting the service directly.
See `useService` for their shapes.

---

## V

### `valibot integration`

`@bemedev/app-valibot`: schema collection validating machine configs at runtime —
targets, node kinds, transitions, actions, guards, actors — before a machine is
instantiated. Useful at build or test time to catch malformed configs early.

---

## W

### `watch`

CLI mode (`app-cli watch`, `app-cli watch --contract`) that regenerates the
`app.gen.ts` / `app.contract.gen.ts` files on every change, and scaffolds newly
created `*.contract.ts` files with a `createContract` starter.
