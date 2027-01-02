# @bemedev/app

A TypeScript library for building **finite state machines** with a fully type-safe,
declarative API. It models states, transitions, context, asynchronous operations, and
reactive streams through a unified **actors** model.

The core idea: **write machines as pure data, wire implementations separately,
generate types automatically.**

<br/>

## Demos

Live interactive demonstrations are available on Vercel:

- **ReactJS Demo**:
  [https://bemedev-app-reactjs.vercel.app](https://bemedev-app-reactjs.vercel.app)
- **SolidJS Demo**: [https://app-solidjs.vercel.app](https://app-solidjs.vercel.app)

<br/>

## Philosophy

### The machine defines _what can happen_. The interpreter _makes it happen_.

A machine is **purely declarative**. Its configuration is plain data: state names,
transitions, guard names, action names. It never calls external code, never imports
side-effects. You can serialise, clone, inspect, and test it in complete isolation.

```
Machine config           provideOptions / provide
─────────────            ────────────────────────────
states: {                actions: {
  idle: {                  fetchUser: assign(...),
    on: {                  canFetch: ({ context }) => ...,
      FETCH: {           }
        guards: 'canFetch',
        target: 'loading',
        actions: 'fetchUser',
      }
    }
  }
}
```

The **interpreter** receives the machine and brings it to life at runtime. It holds
context, processes events, schedules timers, and subscribes to actors.

### The contract is the single source of truth

A contract carries the machine config and its inferred typing surface. Every machine
and interpreter class is parameterized by that contract only: the config, public and
private contexts, events map, event union, actors map, tags, paths and options are
all derived from it. No class declares its own `Event`, `EventsMap`, `Tags` or
context type parameter.

The same rule applies to typing primitives. `State`, `StateP`, `StateExtended`,
`StatePextended`, `FnR`, `FnMap`, actions, guards, delays, emitters, transitions and
every options surface take a contract as their first type parameter.

```typescript
import { createContract, createMachine, interpret } from '@bemedev/app';

const contract = createContract(config, types);

// Machine<typeof contract>
const machine = createMachine(contract);
const service = interpret(machine);

type Events = ContractEventsOf<typeof contract>;
type Options = ContractOptionsOf<typeof contract>;
```

The second class parameter, `L`, is intentionally **outside** the contract: it only
accumulates the options of chained `provideOptions` calls.

### Names, not references

Every action, guard, delay, and actor is referred to by a **string name** in the
config. This is intentional:

- The machine config is serialisable (JSON-friendly)
- Implementations are replaceable without touching the config
- Tests can verify the config shape independently of side-effects
- The CLI code generator can statically extract all names and produce accurate
  TypeScript types

### Actors — three kinds of external work

| Actor type | Shape                    | Direction                        | Control        |
| ---------- | ------------------------ | -------------------------------- | -------------- |
| `emitters` | `() => Pausable<T>`      | **Source → Machine** (read-only) | None           |
| `children` | `() => Interpreter<...>` | **Bidirectional**                | `sendTo` API   |
| `promises` | `(state) => Promise<T>`  | **Async → Machine** (settlement) | `then`/`catch` |

An **emitter** is a pausable stream the machine _listens to_. It never receives
events from the machine. A **child** is a nested interpreter the parent can _talk
to_. A **promise actor** performs asynchronous work started when a state is entered;
its settlement applies a `then` or `catch` transition without blocking the machine.

## 5.0.0 — Upcoming breaking changes

> **BREAKING CHANGE**: version **5.0.0** of the `@bemedev/app` family introduces the
> following breaking changes. They are **not** part of the 4.5.x line.

- **Async actions become promise actors**: asynchronous actions, guards and child
  factories are replaced by **promise actors** that start when the state is
  **entered**, after all `entry` actions. Async actions, `AsyncOptions` and async
  predicates no longer exist.
- **Unified runtime**: `SyncMachine`/`AsyncMachine` and
  `SyncInterpreter`/`AsyncInterpreter` collapse into one `Machine` and one
  `Interpreter` with a synchronous transition engine plus async actors. `sync: true`
  is removed; `send` is always synchronous and returns `void`.
- **`register` registers the whole machine type**: the `Register` entry now carries
  `context`, `pContext`, `eventMap`, `actorsMap`, `tags`, `paths`, `events` and
  `options`, so named `createContract('name', config)` /
  `createMachine('name', config)` calls are fully typed without a third argument.
- **Simplified typings**: the typing surface is simplified, so fewer generic
  parameters have to be named explicitly.

---

## Installation

```bash
npm install @bemedev/app
# or
pnpm add @bemedev/app
```

> **Requirements:** Node.js ≥ 24 · TypeScript ≥ 6.0 · ESM-only
>
> **Upgrading from 3.2.x?** `@bemedev/app-utils-bemedev` is no longer a peer
> dependency. Import the shared helpers from `@bemedev/app-contract/bemedev`
> (re-exported by `@bemedev/app/bemedev`) and remove the old package from your
> install.

<br/>

## 4.0.0

Version **4.0.0** of the `@bemedev/app` family is a **breaking** release that focuses
the API on **AI agents** as first-class consumers of machine definitions.
Agent-facing configs are pure data, so human-oriented prose leaves the model
entirely:

| Surface     | 3.x                                                          | 4.0.0         |
| ----------- | ------------------------------------------------------------ | ------------- |
| Actions     | `'fetchUser'` or `{ name: 'fetchUser', description: '...' }` | `'fetchUser'` |
| States      | `description?: string`                                       | removed       |
| Actors      | `description?: string`                                       | removed       |
| Activities  | `description?: string`                                       | removed       |
| Transitions | `description?: string`                                       | removed       |

No token accepts `description` anymore — **including actions** — and the
`{ name, description }` object form of `Describer` is removed. Actions and guards are
referenced by their plain string name; states, actors, activities and transitions
keep their shape minus the field.

Contracts are affected too: `@bemedev/app-contract` carries the same config, so every
`description` disappears there as well. Contract-level and machine-level descriptions
move out of the config and into the new `describe` method.

Descriptions are not lost: `describe` — available on both contracts and machines —
becomes the single way to add a description to any token, keeping the machine
definition pure data while tooling and agents can still read the metadata on demand.

The 3.3.1 release changed no runtime behaviour: it announced the 4.0.0 breaking
changes so the migration could start.

The removal is released in 4.0.0: no token accepts `description`, and `describe`
forwards a typed description hierarchy to the contract and returns the machine for
chaining:

```typescript
const machine = createMachine(contract).describe({
  general: ['Handles authentication'],
  actions: { login: ['Calls the auth API'] },
});
```

<br/>

## Quick Start

```typescript
import { createContract, createMachine, interpret, type } from '@bemedev/app';

// 1. Declare the machine contract (pure data + schemas)
const contract = createContract(
  {
    initial: 'idle',
    states: {
      idle: { on: { START: '/running' } },
      running: { on: { STOP: '/idle' } },
    },
  },
  { eventsMap: type({ START: 'never', STOP: 'never' }) },
);

// 2. Create and start an interpreter
const service = interpret(createMachine(contract));
service.start();

// 3. Send events and read state
console.log(service.value); // 'idle'
await service.send('START');
console.log(service.value); // 'running'
await service.send('STOP');
console.log(service.value); // 'idle'

// 4. Dispose cleanly
await service[Symbol.asyncDispose]();
```

<br/>

## Table of Contents

- [Philosophy](#philosophy)
  - [The machine defines _what can happen_. The interpreter _makes it happen_.](#the-machine-defines-what-can-happen-the-interpreter-makes-it-happen)
  - [Names, not references](#names-not-references)
  - [Actors — two kinds of external work](#actors--two-kinds-of-external-work)
- [Installation](#installation)
- [4.0.0](#400)
- [Quick Start](#quick-start)
- [1. Machine Configuration](#1-machine-configuration)
  - [`createConfig(config)`](#createconfigconfig)
  - [Synchronous runtime & promise actors](#synchronous-runtime-and-promise-actors)
  - [Strict Configuration Type Checking (`NoExtraKeysConfig`)](#strict-configuration-type-checking-noextrakeysconfig)
- [2. Typings System](#2-typings-system)
  - [Schema Builders](#schema-builders)
  - [Supported Schemas](#supported-schemas)
  - [Full Machine Typings Example](#full-machine-typings-example)
- [3. Interpreter](#3-interpreter)
  - [Adding options at runtime](#adding-options-at-runtime)
  - [Plugin records](#plugin-records)
- [4. State Subscriptions](#4-state-subscriptions)
  - [Subscribe to all state changes](#subscribe-to-all-state-changes)
  - [Subscribe to specific events](#subscribe-to-specific-events)
- [5. Actions](#5-actions)
  - [5.1 assign](#51-assign)
  - [5.2 action](#52-action)
  - [5.3 batch & loop helpers](#53-batch--loop-helpers)
  - [5.4 filter & erase](#54-filter--erase)
  - [5.5 sendTo](#55-sendto)
  - [5.6 resend & forceSend](#56-resend--forcesend)
  - [5.7 Activity Lifecycle Actions](#57-activity-lifecycle-actions)
  - [5.8 Promise actors](#58-promise-actors)
- [6. Guards](#6-guards)
  - [6.1 Built-in Guard Helpers](#61-built-in-guard-helpers)
  - [6.2 Custom Predicates](#62-custom-predicates)
  - [6.3 Guard Batching (`guardBatch`)](#63-guard-batching-guardbatch)
  - [Using guards in config](#using-guards-in-config)
  - [AND/OR guard composition](#andor-guard-composition)
- [7. Transitions: on, after, always](#7-transitions-on-after-always)
  - [`on` — event-driven](#on--event-driven)
  - [`after` — timed / delayed](#after--timed--delayed)
  - [`always` — immediate / eventless](#always--immediate--eventless)
- [8. Activities](#8-activities)
- [9. Actors: Emitters & Promise actors](#9-actors-emitters--promise-actors)
  - [9.1 Lifecycle](#91-lifecycle)
  - [9.2 Simple emitter — accumulating values](#92-simple-emitter--accumulating-values)
  - [9.3 Error handling](#93-error-handling)
  - [9.4 State-scoped emitters](#94-state-scoped-emitters)
  - [9.5 Emitters vs Children](#95-emitters-vs-children)
  - [9.6 Promise actors](#96-promise-actors)
- [10. Actors: Children](#10-actors-children)
  - [10.1 Sending events to a child](#101-sending-events-to-a-child)
  - [10.2 Context mapping (child → parent `pContext`)](#102-context-mapping-child--parent-pcontext)
- [11. Tags](#11-tags)
  - [Tags in action callbacks](#tags-in-action-callbacks)
- [12. Registry & Code Generation](#12-registry--code-generation)
  - [12.1 Machine file convention](#121-machine-file-convention)
  - [12.2 CLI: generate](#122-cli-generate)
  - [12.3 CLI: watch / dev](#123-cli-watch--dev)
  - [12.4 `app.gen.ts` and the `Register` interface](#124-appgents-and-the-register-interface)
  - [12.5 `registerMachine` & `getMachine`](#125-registermachine--getmachine)
- [13. Legacy Options (`_legacy`)](#13-legacy-options-_legacy)
  - [Composing on a Machine](#composing-on-a-machine)
  - [Composing on an Interpreter](#composing-on-an-interpreter)
  - [`_legacy` properties](#_legacy-properties)
- [14. Internal Utilities](#14-internal-utilities)
  - [14.1 `BetterSet<T>`](#141-bettersett)
  - [14.2 `parseTree`](#142-parsetree)
  - [14.3 `reduceGuards`](#143-reduceguards)
  - [14.4 `betterTimeout`](#144-bettertimeout)
- [15. API Reference](#15-api-reference)
  - [Machine creation](#machine-creation)
  - [Machine methods](#machine-methods)
  - [Utility helper exports](#utility-helper-exports)
  - [`interpret(machine, options?)`](#interpretmachine-options)
  - [Interpreter properties](#interpreter-properties)
  - [Interpreter methods](#interpreter-methods)
  - [State configuration shape](#state-configuration-shape)
  - [Transition configuration](#transition-configuration)
  - [`Pausable<T>` interface](#pausablet-interface)
  - [Typings utilities](#typings-utilities)
  - [Advanced Exported Types](#advanced-exported-types)
  - [CLI](#cli)
- [Changelog](#changelog)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

<br/>

---

## 1. Machine Configuration

`createMachine(config, types?)` is the entry point. The first argument is the machine
config; the second is optional type information.

```typescript
import { createMachine, type } from '@bemedev/app';

const machine = createMachine(
  {
    // The state the machine starts in
    initial: 'idle',

    // Root-level actors (emitters/children) shared across all states
    actors: {/* optional */},

    // All states
    states: {
      idle: {
        // Entry/exit side-effects (by name)
        entry: 'onEnterIdle',
        exit: 'onExitIdle',

        // Event-driven transitions
        on: { FETCH: '/loading' },

        // Recurring timed action while this state is active
        activities: { POLL: 'refreshToken' },
      },

      loading: {
        // Automatic transition after a delay
        after: { TIMEOUT: '/error' },

        // Unconditional transitions evaluated on entry
        always: [{ guards: 'isDone', target: '/success' }, '/error'],

        on: {
          SUCCESS: { actions: 'storeData', target: '/success' },
          ERROR: '/error',
        },
      },

      success: {},
      error: {},
    },
  },
  {
    context: type(({ array, optional }) => ({
      data: array('string'),
      error: optional('string'),
    })),
    eventsMap: type(({ array }) => ({
      FETCH: 'never',
      SUCCESS: { data: array('string') },
      ERROR: { message: 'string' },
    })),
  },
);
```

### `createConfig(config)`

Share a typed config object without creating a full machine:

```typescript
import { createConfig } from '@bemedev/app';

export const myConfig = createConfig({
  initial: 'idle',
  states: { idle: {}, done: {} },
});
```

### Synchronous runtime and promise actors

There is a single runtime: transitions, actions and guards run synchronously and
`send` updates the state and subscribers immediately, returning `void`. There is no
`sync` flag to set.

Asynchronous work is declared as a **promise actor** on the state. The source is
provided in options under `actors.promises`; settlement applies `then` / `catch`
transitions and runs `finally` on both paths:

```typescript
const machine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: { on: { FETCH: '/loading' } },
      loading: {
        actors: {
          load: {
            then: { target: '/done', actions: 'onLoaded' },
            catch: { target: '/failed', actions: 'onFailed' },
            finally: ['onSettled'],
          },
        },
      },
      done: {},
      failed: {},
    },
  },
  {
    context: type({ user: 'string' }),
    eventsMap: type({ FETCH: 'never' }),
    actorsMap: type({ promises: { load: { then: 'string', catch: 'string' } } }),
  },
).provideOptions(() => ({
  actors: { promises: { load: () => fetchUser() } },
  actions: { onLoaded: assign('user', { 'load::then': ({ payload }) => payload }) },
}));
```

The source starts on state entry, after all entry actions have run, and never blocks
the machine while pending. Settlements after the state has been left are ignored;
leaving the state path and entering it again restarts the source (a self-target
transition is not a re-entry and does not restart it).

### Strict Configuration Type Checking (`NoExtraKeysConfig`)

To ensure your machine configs are free of spelling errors and invalid configuration
keys, `@bemedev/app` enforces compile-time strictness. If you add any unrecognized
options at the root or within state configuration blocks, TypeScript will raise an
error.

For example, typing `init` instead of `initial` will produce a compilation error:

```typescript
const machine = createMachine({
  init: 'idle', // ❌ Type error: Object literal may only specify known properties...
  states: { idle: {} },
});
```

This ensures that state hierarchies, actions, and guards are always defined using
correct keywords.

<br/>

---

## 2. Typings System

TypeScript cannot always infer complex generic types from nested object literals
alone. `@bemedev/app` relies on `@bemedev/typings` to let you describe TypeScript
types as plain schema values that the machine can read at compile and build time.

### Schema Builders

Type schemas are built using `type` from `@bemedev/typings`, along with structural
helpers (e.g. from `@bemedev/typings/helpers` or dynamically within the `type`
callback):

```typescript
import { type } from '@bemedev/typings';
import {
  array,
  partial,
  optional,
  record,
  union,
  litterals,
} from '@bemedev/typings/helpers';

// Define schemas
const user = type(({ partial }) => partial({ name: 'string', age: 'number' }));
```

### Supported Schemas

- **Primitives**: `'string'`, `'number'`, `'boolean'`, `'undefined'`, `'never'`.
- **Objects**: `partial({ ... })` for optional fields, `any({ ... })` for strict
  objects.
- **Collections**: `array(...)` for arrays, `record(...)` for maps, `tuple(...)` for
  tuples.
- **Unions & Literals**: `union(...)` and `litterals(...)`.

### Full Machine Typings Example

To attach types, supply them as the second argument to `createMachine`:

```typescript
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/typings';

const machine = createMachine(
  { initial: 'idle', states: { idle: { on: { FETCH: '/loading' } }, loading: {} } },
  {
    // Public context (exposed via service.context)
    context: type(({ partial, array, optional }) =>
      partial({
        items: array('string'),
        error: optional('string'),
        count: 'number',
      }),
    ),

    // Private context (not exposed to subscribers)
    pContext: type(({ partial }) => partial({ token: 'string' })),

    // All events the machine can receive
    eventsMap: type(({ partial, array }) => ({
      FETCH: 'never',
      SUCCESS: { data: array('string') },
      ERROR: { message: 'string' },
    })),
  },
);
```

<br/>

---

## 3. Interpreter

The interpreter is the runtime engine. It receives a configured machine, holds state
and context, processes events, schedules timers, and manages actor subscriptions.

```typescript
import { interpret } from '@bemedev/app';

const service = interpret(machine, {
  // Initial public context (must satisfy the declared type)
  context: { items: [], error: undefined, count: 0 },

  // Initial private context (optional)
  pContext: { token: undefined },

  // 'strict' (default) — throws on unknown events/options
  // 'normal' — silently ignores unknown events
  mode: 'strict',
});

// Must call start() before sending events
service.start();

// Send events — string shorthand or full event object
service.send('FETCH');
service.send({ type: 'SUCCESS', payload: { data: ['a', 'b'] } });

// Read state
service.value; // current state value
service.context; // current public context
service.status; // 'idle' | 'working' | 'stopped'
service.state; // full snapshot
service.config; // current state node config
service.tags; // active tags for the current state
service.mode; // 'strict' | 'normal'

// Pause / resume all timers and activities
service.pause();
service.resume();

// Dispose the service: aborts running promise timers/entries and timers
// without awaiting the source settlement
await service[Symbol.asyncDispose]();
// or synchronously:
service.dispose();
```

### Adding options at runtime

On a machine, `provideOptions` (alias `provide`) returns a **new** machine:

```typescript
const enrichedMachine = machine.provideOptions(({ assign }) => ({
  actions: { storeData: assign('context.items', ({ event }) => event.payload.data) },
}));
```

On an interpreter, `provideOptions` (alias `provide`) **mutates the service in
place** and returns the same instance:

```typescript
service.provideOptions(({ action }) => ({
  actions: { log: action(() => console.log('state changed')) },
}));
```

Options accumulate across `provideOptions` calls: `MergeOptions` concatenates the
keys of every `actions`, `guards`, `delays`, `actors.children`, `actors.emitters` and
`actors.promises` record, and the options provided last win on key collisions.

### Plugin records

Plugins are part of the machine options: pass them through the `plugins` record
carried by `MachineOptions<context>`. A plugin utility is a plain map of helper
implementations:

```typescript
const retry = { retry: (action: () => unknown) => action };

const machine = createMachine(config, { plugins: { retry } });
```

The options package builds the default helpers only; it does not merge plugins or
keep a plugin cache. See the [`@bemedev/app-options`](../options) README for the
utility types.

<br/>

---

## 4. State Subscriptions

### Subscribe to all state changes

The subscriber receives the current state on every transition:

```typescript
const sub = service.subscribe(({ event, value, context }) => {
  console.log(`${event.type} → ${value}`);
  console.log('New context:', context);
});

// Later:
sub.unsubscribe();
```

A subscription is seeded with the current state, so it observes only transitions that
happen **after** registration. Subscribers registered before the first
`service.start()` receive the initial state once at that start; later subscriptions
do not. Read `service.state` whenever you need the current value without waiting for
a transition.

### Rate limit subscriptions

Pass mutually exclusive `throttle` or `debounce` delays (in milliseconds) to limit
how often a subscriber is called. Non-positive values disable the strategy.

```typescript
// At most one call every 100ms, with a trailing delivery of the latest value.
const throttled = service.subscribe(({ value }) => console.log(value), {
  throttle: 100,
});

// Call after 200ms of inactivity.
const debounced = service.subscribe(({ value }) => console.log(value), {
  debounce: 200,
});
```

Every subscription returned by `useState`, `effect`, `useService` and `createState`
accepts the same `throttle` / `debounce` options.

### Subscribe to specific events

React only to named events with an object subscriber:

```typescript
const sub = service.subscribe({
  SUCCESS: ({ payload }) => {
    console.log('Got data:', payload.data);
  },
  ERROR: ({ payload }) => {
    console.error('Failed:', payload.message);
  },
  // Catch-all for any other event
  else: () => console.log('Other transition'),
});

sub.close();
```

<br/>

---

## 5. Actions

Actions are **side-effects** that run during transitions. They are always declared by
name in the config and implemented using options helpers in `createOptions`,
`provideOptions` (or its alias `provide`). The library provides a rich set of
**action helpers** that cover state mutation, side-effects, event sending, and
activity/timer management.

All helpers are injected as parameters of the options helper callback:

```typescript
// Create strongly-typed options for the machine
const options = machine.createOptions(({
  assign, action, batch, filter, erase,
  sendTo, resend, forceSend,
  pauseActivity, resumeActivity, stopActivity,
  isValue, isNotValue, isDefined, isNotDefined,
}) => ({
  actions:  { ... },
  guards:   { ... },
  delays:   { ... },
  actors:   { ... },
}));
```

> A machine can be created directly from a contract: `createMachine(contract)`. The
> same options surface is also available without a machine instance through
> `createOptions` from [`@bemedev/app-options`](../options):
> `createOptions(contract)(helper)`. Attach them with
> `machine.provideOptions(() => options)`.
>
> `@bemedev/app` depends only on `@bemedev/app-options`. Every contract and option
> type is re-exported from `@bemedev/app/contract` (contracts) and
> `@bemedev/app/options` (options), which re-export `@bemedev/app-contract` and
> `@bemedev/app-options` respectively.

### 5.1 assign

Updates context values using decomposed dot-notation paths. Supports single-key
assignments or multi-variable array assignments.

```typescript
actions: {
  // Set a leaf value
  increment: assign(
    'context.count',
    ({ context }) => context.count + 1,
  ),

  // Replace the entire context
  reset: assign('context', () => ({
    items: [],
    error: undefined,
    count: 0,
  })),

  // Assign multiple variables from an array-returning function
  updateCoordinates: assign(
    ['context.x', 'context.y'],
    () => [100, 200],
  ),

  // Scoped to an actor event — runs only when that actor emits
  storeData: assign('context.items', {
    'dataStream::next':  ({ payload }) => [payload],
    'dataStream::error': () => [],
  }),
}
```

The path follows `@bemedev/decompose` conventions: `'context'`, `'context.field'`,
`'context.nested.deep'`.

### 5.2 action

Side-effect only — returns nothing, never modifies context.

```typescript
actions: {
  logTransition: action(({ event }) => {
    console.log('Event received:', event.type);
  }),

  // Scoped to an actor event
  handleStreamError: action({
    'dataStream::error': ({ payload }) => {
      Sentry.captureException(payload);
    },
  }),
}
```

### 5.3 batch & loop helpers

**`batch`** groups multiple actions into a single named action. Useful when a
transition needs to perform several operations atomically.

```typescript
actions: {
  clearForm: batch(
    erase('context.name'),
    erase('context.email'),
    erase('context.age'),
  ),

  // Compose existing actions via _legacy
  doubleIncrement: batch(
    _legacy.actions.increment!,
    _legacy.actions.increment!,
  ),
}
```

**`_for`** repeats a **single** action (which may itself be a `batch`) a given number
of times, with the same merge semantics as `batch`: each iteration sees the context
committed by the previous one.

```typescript
actions: {
  // Static count — increments three times
  thriceIncrement: _for(3, _legacy.actions.increment),

  // Count derived from the extended state (context, pContext, event)
  retryFromContext: _for(({ context }) => context.retries, retryOnce),

  // Event-aware count, with a fallback branch
  logFromEvent: _for({ LOGIN: () => 2, else: () => 1 }, logAttempt),

  // A whole block repeated twice
  loopBlock: _for(
    2,
    batch(erase('context.name'), erase('context.email')),
  ),

  // `undefined` action is a no-op (no `!` needed with _legacy)
  maybeIncrement: _for(1, _legacy.actions.increment),
}
```

Notes:

- The key is `_for` (not `for`) because `for` is a reserved word in JavaScript.
- The count is resolved **once**, before the first iteration: it is a number, a
  function of the extended state, or a function map keyed by event type (with an
  optional `else`).
- Non-finite, zero, or negative counts produce a no-op; fractional counts are
  truncated.
- The count function is synchronous; async work belongs to promise actors.

**`_while`** repeats a **single** action (which may itself be a `batch`) while a
predicate holds. The predicate is evaluated **before** each iteration, so the action
may never run. Same merge semantics as `batch`: each iteration sees the context
committed by the previous one.

```typescript
actions: {
  // Drain a queue stored in context
  drainQueue: _while(
    ({ context }) => context.queue.length > 0,
    processNext,
  ),

  // Event-aware predicate, with a fallback branch
  pollUntilDone: _while(
    { POLL: ({ event }) => !event.payload.done, else: () => false },
    pollOnce,
  ),

  // `undefined` action is a no-op (no `!` needed with _legacy)
  maybeLoop: _while(({ context }) => context.active, _legacy.actions.tick),
}
```

**`_doWhile`** works like `_while`, except the predicate is evaluated **after** each
iteration — the action always runs **at least once**.

```typescript
actions: {
  // Always attempt at least one retry
  retryAtLeastOnce: _doWhile(
    ({ context }) => context.attempts < context.maxAttempts,
    attemptOnce,
  ),
}
```

Notes:

- The keys are `_while` and `_doWhile` because `while` is a reserved word in
  JavaScript.
- The predicate is a function of the extended state, or a function map keyed by event
  type (with an optional `else`).
- The predicate is synchronous; async work belongs to promise actors.

### 5.4 filter & erase

**`filter`** — removes elements from arrays, object arrays, or records stored in
context:

```typescript
actions: {
  // Keep only even numbers (predicate function)
  keepEvens:    filter('context.numbers', (n: number) => n % 2 === 0),

  // Event-specific filtering with fallback (function map)
  filterItems: filter('context.items', {
    FILTER_ACTIVE: item => item.active,
    FILTER_BY_ROLE: (item, index, { payload }) => item.role === payload.role,
    else: item => item.valid,
  }),

  // Keep active users
  keepActive:   filter('context.users', ({ active }) => active === true),

  // Keep high-scoring entries in a record
  keepTopScores: filter('context.scores', score => score >= 90),
}
```

**`erase`** — sets a context property to `undefined` (removing it from context):

```typescript
actions: {
  clearError: erase('context.error'),
  clearToken: erase('context.pContext.token'),

  clearAll: batch(
    erase('context.items'),
    erase('context.error'),
  ),
}
```

### 5.5 sendTo

Sends an event to a child service or actor from within an action.

```typescript
actions: {
  // Send an event to child actor 'childWorker'
  notifyChild: sendTo(({ context }) => ({
    to: 'childWorker',
    event: { type: 'PING', payload: context.id },
  })),
}
```

### 5.6 resend & forceSend

Re-dispatch events from within an action back to the current machine.

- **`resend(event)`** — only dispatches if the machine is not in a blocked state
  (e.g. `'stopped'`).
- **`forceSend(event)`** — always dispatches, regardless of machine state.

```typescript
actions: {
  retryFetch:      resend('FETCH'),
  alwaysIncrement: forceSend('INCREMENT'),
}
```

### 5.7 Activity Lifecycle Actions

Action helpers to manage active activity actors directly:

- **`pauseActivity(name)`**, **`resumeActivity(name)`**, **`stopActivity(name)`**

```typescript
actions: {
  pauseUpload:   pauseActivity('uploadWorker'),
  resumeUpload:  resumeActivity('uploadWorker'),
  stopUpload:    stopActivity('uploadWorker'),
}
```

### 5.8 Promise actors

Asynchronous work is not an action: actions, guards and child factories are
synchronous. A **promise actor** is declared on the state with `then`, `catch` and an
optional `finally` activity, and its source lives in `options.actors.promises`:

```typescript
// config
loading: {
  actors: {
    load: {
      then: { target: '/done', actions: 'onLoaded' },
      catch: { target: '/failed', actions: 'onFailed' },
      finally: ['onSettled'],
    },
  },
}

// options
actors: {
  promises: {
    load: ({ context }) => fetchUser(context.id),
  },
},
actions: {
  onLoaded: action({ 'load::then': ({ payload }) => console.log(payload) }),
  onFailed: action({ 'load::catch': ({ payload }) => console.error(payload) }),
  onSettled: action(() => console.log('Settled')),
},
```

- The source starts when the state is entered, after all `entry` actions run.
- The source receives an optional `AbortSignal` as its second argument:
  `(state, signal) => Promise<R>`. The signal aborts when the state exits or when a
  sibling promise actor in the same state settles first.
- It never blocks the machine: other events continue to transition while pending.
- On settlement the runtime sends the internal `load::then` or `load::catch` event,
  applies the matching transition, and runs `finally` on both paths.
- Settlements after the state has been left are ignored. Leaving a state path and
  entering it again restarts the source; a self-target transition does not re-enter
  and does not restart it.
- `actorsMap: type({ promises: { load: { then: 'string', catch: 'string' } } })`
  types the `load::then` / `load::catch` payloads.
- An action, guard or child factory that returns a promise is ignored and reported as
  a warning (`Async actions are not supported; use a promise actor`) in `'normal'`
  mode, or as an error in `'strict'` mode.
- `AsyncOptions` (`max`, `then`, `catch`) is removed along with async actions.

<br/>

---

## 6. Guards

Guards are **predicates** that gate transitions. They receive the current state
snapshot and return a `boolean`.

### 6.1 Built-in Guard Helpers

All guard helpers evaluate context properties using decomposed path strings:

- **`isValue(key, expectedValue)`** — returns `true` if property at `key` strictly
  equals `expectedValue`.
- **`isNotValue(key, expectedValue)`** — returns `true` if property at `key` does not
  equal `expectedValue`.
- **`isDefined(key)`** — returns `true` if property at `key` is defined (neither
  `undefined` nor `null`).
- **`isNotDefined(key)`** — returns `true` if property at `key` is `undefined` or
  `null`.

```typescript
machine.createOptions(({ isValue, isNotValue, isDefined, isNotDefined }) => ({
  guards: {
    // Check property values
    isEmpty: isValue('context.items', []),
    hasToken: isNotValue('context.pContext.token', undefined),

    // Check presence or absence
    hasUserData: isDefined('context.user'),
    isUnauthenticated: isNotDefined('context.session'),
  },
}));
```

### 6.2 Custom Predicates

```typescript
machine.provideOptions(({ isValue }) => ({
  guards: {
    // Custom predicate
    isAuthenticated: ({ context }) =>
      context.token !== undefined && !isExpired(context.token),

    // Derived predicate written as a plain selector
    isAdult: ({ context }) => context.user.age >= 18,

    // Predicate with event payload
    isValidInput: ({ event }) =>
      event.type === 'SUBMIT' && event.payload.value.length > 0,
  },
}));
```

> **Guards are synchronous.** Predicates are evaluated sequentially and short-circuit
> on the first `false` (fail-fast): later guards are not evaluated. A missing guard
> evaluates to `false` and is reported as an error in `'strict'` mode or a warning in
> `'normal'` mode. A predicate returning a promise is ignored and reported the same
> way. When a check needs a network call, perform it in a promise actor instead.

### 6.3 Guard Batching (`guardBatch`)

`guardBatch` combines multiple guards and predicates into a single composed guard
using logical `and` / `or` tree structures, custom predicates, and registered guard
names:

```typescript
import { guardBatch } from '@bemedev/app';

machine.provideOptions(({ isValue, isDefined }) => ({
  guards: {
    canAccessAdmin: guardBatch({
      and: [
        'isAuthenticated',
        isValue('context.role', 'admin'),
        ({ context }) => !context.isSuspended,
      ],
    }),

    canProceed: guardBatch({
      or: ['isAdmin', { and: ['isEditor', 'hasValidToken'] }],
    }),
  },
}));
```

`guardBatch` evaluates synchronous predicates only; async checks belong to promise
actors.

### Using guards in config

Guards are referenced by name in `on`, `after`, and `always`:

```typescript
states: {
  idle: {
    on: {
      // Single guard
      FETCH: { guards: 'isAuthenticated', target: '/loading' },

      // Multiple candidates — first match wins (OR semantics)
      SUBMIT: [
        { guards: 'isValid',   target: '/success' },
        { guards: 'hasErrors', target: '/error' },
        '/fallback',  // no guard → always matches (catch-all)
      ],
    },
    always: [
      { guards: 'isEmpty', target: '/empty' },
    ],
  },
}
```

### AND/OR guard composition

Guards can be composed with `and` / `or` objects directly in the config:

```typescript
on: {
  SUBMIT: {
    guards: { and: ['isAuthenticated', 'isValid'] },
    target: '/success',
  },
  RECOVER: {
    guards: { or: ['isAdmin', 'hasRetries'] },
    target: '/retry',
  },
}
```

<br/>

---

## 7. Transitions: on, after, always

### `on` — event-driven

```typescript
on: {
  // Simple target
  CANCEL: '/idle',

  // With guard + actions
  SUBMIT: {
    guards:  'canSubmit',
    actions: 'validateForm',
    target:  '/loading',
  },

  // Multiple candidates — evaluated top-to-bottom, first match wins
  RESPOND: [
    { guards: 'isOk',    target: '/success' },
    { guards: 'isRetry', target: '/loading' },
    '/error',   // fallback — no guard
  ],
}
```

### `after` — timed / delayed

The transition fires automatically after the named delay elapses. If multiple delays
are defined, the **shortest one whose guard passes** wins.

```typescript
// Simple: fixed number (ms)
const machine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: { after: { POLL: '/refreshing' } },
      refreshing: { on: { DONE: '/idle' } },
    },
  },
  defaultT,
).provideOptions(() => ({ delays: { POLL: 5000 } }));
// → transitions to 'refreshing' after 5 s
```

```typescript
// Dynamic: function of current state
delays: {
  RETRY_DELAY: ({ context }) => context.retryCount * 1000,
  BACKOFF_DELAY: ({ context }) => context.retryCount * context.baseMs,
}
```

```typescript
// Multiple delays — shortest passing guard wins
states: {
  waiting: {
    after: {
      FAST: { guards: 'networkAvailable', target: '/online' },
      SLOW: '/offline',
    },
  },
}
delays: { FAST: 2000, SLOW: 10000 }
// If 'networkAvailable' is true → FAST fires at 2 s
// Otherwise → SLOW fires at 10 s
```

### `always` — immediate / eventless

Evaluated every time the state is entered, before any event is processed. First
matching guard wins. No match → nothing happens.

```typescript
states: {
  gate: {
    always: [
      { guards: 'isAdmin',    target: '/adminDashboard' },
      { guards: 'isLoggedIn', target: '/dashboard' },
      '/login',   // catch-all fallback
    ],
  },
}
```

> **Order matters.** `always` is evaluated synchronously on entry. Circular chains (A
> always → B always → A) are treated as no-ops.

<br/>

---

## 8. Activities

An **activity** is an action that fires **repeatedly** on a named interval while the
state is active. It supports **pause**, **resume**, and **stop** controls.

```typescript
const machine = createMachine(
  {
    initial: 'polling',
    states: {
      polling: {
        // 'refresh' action fires every POLL ms
        activities: { POLL: 'refresh' },
        on: {
          PAUSE: { actions: 'pausePoll' },
          RESUME: { actions: 'resumePoll' },
          STOP: { actions: 'stopPoll' },
        },
      },
    },
  },
  {
    context: type(({ optional }) => ({ data: optional('string') })),
    eventsMap: type({ PAUSE: 'never', RESUME: 'never', STOP: 'never' }),
  },
).provideOptions(({ assign, pauseActivity, resumeActivity, stopActivity }) => ({
  actions: {
    refresh: assign('context.data', () => 'fresh data'),
    // The path '/polling::POLL' identifies the activity (state::delay)
    pausePoll: pauseActivity('/polling::POLL'),
    resumePoll: resumeActivity('/polling::POLL'),
    stopPoll: stopActivity('/polling::POLL'),
  },
  delays: { POLL: 3000 },
}));
```

The activity `refresh` runs every 3 000 ms. `PAUSE` freezes it (timer stopped,
context preserved), `RESUME` restarts the timer, `STOP` terminates it permanently for
the current state visit.

### Dynamic cadence

Activities run on `@bemedev/interval3`, which recomputes the delay before arming each
pass. A delay declared as a function is therefore re-evaluated on every tick:

```typescript
delays: {
  // Re-read on each pass — the cadence follows the context
  POLL: ({ context }) => context.backoffMs,
}
```

Because the delay is read again before each pass, `context.backoffMs` can grow after
each failure and the next tick honours the new value.

### Delay bounds

A computed activity delay outside the allowed range is rejected: the activity is
paused and a warning is recorded instead of being armed.

- Below `DEFAULT_MIN_ACTIVITY_TIME` (10 ms) → `Delay (<state>::<name>) is too short`
- Above `DEFAULT_MAX_TIME_PROMISE` (600 000 ms) →
  `Delay (<state>::<name>) is too long`

`<state>::<name>` is the activity identifier, the same path used by `pauseActivity` /
`resumeActivity` / `stopActivity`.

<br/>

---

## 9. Actors: Emitters & Promise actors

> **Core principle — emitters are NEVER touched during the flow.**

An emitter is a **pausable stream source** that the machine subscribes to on state
entry and unsubscribes from on state exit. The machine **only reacts** to its
emissions. It never sends events _to_ the emitter.

### 9.1 Lifecycle

```
┌─────────────────────┐   next/error/complete   ┌───────────────┐
│  Pausable<T>        │ ───────────────────────► │  Machine      │
│  (your RxJS obs,   │                           │  handlers     │
│   websocket, etc.) │ ◄── nothing              │               │
└─────────────────────┘                           └───────────────┘
        ▲                                                │
        │  subscribe + start  on state entry             │ stop on exit / re-entry
        └────────────────────────────────────────────────┘
```

1. **Config** — declare the emitter name and its handlers:

   ```typescript
   actors: {
     dataStream: {
       next:     { actions: ['appendData'] },
       error:    { actions: ['handleStreamError'] },
       complete: { actions: ['onStreamDone'] },
     },
   }
   ```

2. **Implementation** — provide a factory `() => Pausable<T>`:

   ```typescript
   .provideOptions(() => ({
     actors: {
       emitters: {
         dataStream: () => createPausable(myObservable$),
       },
     },
   }))
   ```

   > `Pausable<T>` is a framework-agnostic interface exported by this library. Any
   > object satisfying `{ subscribe, start, stop, pause, resume }` qualifies. Use
   > `createPausable` from `@bemedev/rx-pausable` to wrap RxJS observables — it is
   > **not** a required dependency.

3. **Runtime** — the interpreter manages everything automatically:
   - State entry → factory called → `subscribe()` + `start()`
   - Each emission → routed to the matching handler
   - State exit or service stop → `stop()`
   - **Re-entering** the state → **new** `Pausable` from scratch

### 9.2 Simple emitter — accumulating values

```typescript
import { createMachine, interpret, type } from '@bemedev/app';
import { createPausable } from '@bemedev/rx-pausable';
import { interval, map, take } from 'rxjs';

const machine = createMachine(
  {
    initial: 'active',
    actors: {
      ticker: {
        next: { actions: ['accumulate'] },
        complete: { actions: ['onDone'] },
      },
    },
    states: { active: {} },
  },
  {
    context: type('number'),
    actorsMap: type({ emitters: { ticker: { next: 'number', error: 'never' } } }),
  },
).provideOptions(({ assign, action }) => ({
  actions: {
    accumulate: assign('context', {
      'ticker::next': ({ payload, context }) => context + payload,
    }),
    onDone: action(() => console.log('Stream complete')),
  },
  actors: {
    emitters: {
      ticker: () =>
        createPausable(
          interval(200).pipe(
            take(5),
            map(i => (i + 1) * 5),
          ),
        ),
    },
  },
}));

const service = interpret(machine, { context: 0 });
service.start();
// Emissions: 5, 10, 15, 20, 25
// context after all 5 emissions: 75
```

### 9.3 Error handling

When the source emits an error, the `error` handler fires. The machine remains
healthy — it simply routes the error value to the declared actions.

```typescript
actors: {
  live: {
    next:  { actions: ['store'] },
    error: { actions: ['logError'] },
  },
}
// ...
actions: {
  logError: action({
    'live::error': ({ payload }) => console.error('Stream error:', payload),
  }),
}
```

### 9.4 State-scoped emitters

Emitters declared **inside a specific state** only run while that state is active.
Exiting unsubscribes; re-entering creates a fresh subscription.

```typescript
states: {
  idle:      { on: { START: '/streaming' } },
  streaming: {
    actors: {
      feed: { next: { actions: ['buffer'] } },
    },
    on: { STOP: '/idle' },
  },
}
// feed is only active while in 'streaming'.
// Entering 'idle' → unsubscribed.
// Re-entering 'streaming' → new Pausable created from scratch.
```

### 9.5 Emitters vs Children

| Aspect          | Emitters                    | Children                            |
| --------------- | --------------------------- | ----------------------------------- |
| Direction       | Source → Machine only       | Bidirectional (parent ↔ child)      |
| Machine control | **None** — strictly passive | `sendTo` sends events to the child  |
| Lifecycle       | `subscribe` / `stop`        | `interpret(...)` / interpreter stop |
| Pause / Resume  | Via `Pausable` protocol     | Via child interpreter               |
| Re-entry        | New `Pausable` from scratch | Existing or new interpreter         |

<br/>

---

### 9.6 Promise actors

A **promise actor** runs asynchronous work while a state is active. Declare it on the
state and provide its source in `options.actors.promises`:

```typescript
// config
loading: {
  actors: {
    load: {
      then: { target: '/done', actions: 'onLoaded' },
      catch: { target: '/failed', actions: 'onFailed' },
      finally: ['onSettled'],
    },
  },
}

// types
actorsMap: type({ promises: { load: { then: 'string', catch: 'string' } } })

// options
actors: {
  promises: { load: ({ context }) => fetchUser(context.id) },
},
actions: {
  onLoaded: action({ 'load::then': ({ payload }) => console.log(payload) }),
  onFailed: action({ 'load::catch': ({ payload }) => console.error(payload) }),
  onSettled: action(() => console.log('Settled')),
},
```

1. Once the state is active (after all `entry` actions finish and after `always`
   transitions settle), the interpreter invokes the source
   `(state, signal) => Promise<R>`, where the optional `AbortSignal` aborts when the
   state exits or a sibling promise actor settles first. A state left immediately by
   `always` never starts its source.
2. The promise runs non-blocking: other events transition while it is pending.
3. On settlement the runtime sends the internal `load::then` or `load::catch` event,
   applies the matching transition, and then runs `finally`.
4. `actorsMap.promises` types the `load::then` and `load::catch` payloads.
5. A missing source records `Promise (load) is not defined` as a warning in
   `'normal'` mode or an error in `'strict'` mode. A settlement arriving after the
   state was left, or while the service is paused/stopped, is ignored. Leaving a
   state path and entering it again restarts the source; a self-target transition
   does not re-enter and does not restart it. `softReset()` / `reset()` reinitialize
   the machine and restart promises defined on the initial state.
6. A source that exceeds `DEFAULT_MAX_TIME_PROMISE` rejects into `catch` with the
   string `Timed out after <ms> ms.` (aborting rejects with `Aborted.`). Declare
   `__longRuns: true` on the machine to remove `DEFAULT_MAX_TIME_PROMISE`; the
   absolute `MAX_TIMEOUT` cap from `withTimeout` still applies. Leaving the state or
   stopping/disposing aborts the running source's timer and signal. Settlement and
   `finally` failures are reported as errors in `'strict'` mode and warnings in
   `'normal'` mode without leaving unhandled rejections.

<br/>

---

## 10. Actors: Children

A **child actor** is a nested interpreter. The parent can send events to it via
`sendTo`, and the child's events bubble up via declared `on` handlers. Context can be
mapped from child to parent (`pContext`).

### 10.1 Sending events to a child

```typescript
const child = createMachine(
  { initial: 'idle', states: { idle: { on: { PING: '/pong' } }, pong: {} } },
  { eventsMap: type({ PING: 'never' }) },
);

const parent = createMachine(
  {
    actors: {
      worker: {
        // When the child emits PONG, run 'notify' in the parent
        on: { PONG: { actions: ['notify'] } },
      },
    },
    initial: 'idle',
    states: {
      idle: {
        on: {
          // Forward PING to the child when the parent receives it
          PING: { actions: ['forwardPing'] },
        },
      },
    },
  },
  {
    eventsMap: type({ PING: 'never' }),
    actorsMap: type({ children: { worker: { PING: 'never' } } }),
  },
).provideOptions(({ sendTo, action }) => ({
  actions: {
    notify: action(() => console.log('child reached pong')),
    forwardPing: sendTo(child)(() => ({ to: 'worker', event: 'PING' })),
  },
  actors: { children: { worker: () => interpret(child) } },
}));
```

### 10.2 Context mapping (child → parent `pContext`)

```typescript
actors: {
  authService: {
    // Map child's entire context ('.') to parent.pContext.auth
    contexts: { '.': 'auth' },
  },
}
// Whenever authService.context changes, parent.pContext.auth is updated.
// Mapping is one-way — parent reads, never writes.
```

<br/>

---

## 11. Tags

Tags are **metadata labels** on states. They let consumers ask "what category is the
machine in?" without hard-coding state names. A state can carry multiple tags.

```typescript
const machine = createMachine({
  initial: 'idle',
  states: {
    idle: { tags: ['idle', 'ready'] },
    loading: { tags: ['busy'] },
    error: { tags: ['failed'] },
    success: { tags: ['done'] },
  },
});

const service = interpret(machine);
service.start();

service.tags; // ['idle', 'ready']
service.send('FETCH');
service.tags; // ['busy']
```

### Tags in action callbacks

Tag literals are propagated into `provideOptions` callbacks as a **typed union** —
enabling narrowing inside actions:

```typescript
.provideOptions(({ action }) => ({
  actions: {
    renderUI: action(({ tags }) => {
      // tags: 'idle' | 'ready' | 'busy' | 'failed' | 'done' | undefined
      if (tags === 'busy')   showSpinner();
      if (tags === 'failed') showErrorBanner();
    }),
  },
}))
```

<br/>

---

## 12. Registry & Code Generation

`@bemedev/app` ships a **type-level registry** that gives you **full compile-time
types for every machine in your project** — paths, events, options, context — with
zero manual annotation.

The registry entries are generated by the companion package `@bemedev/app-cli`
(`packages/cli`, binary `app-cli`), a complementary library for better typing and
CLI-driven code generation, similar in purpose to TanStack Start.

The pattern is inspired by TanStack Router's `declare module` augmentation.

#### CLI Binary Entry Point

The CLI binary is provided by the companion package `@bemedev/app-cli`. After
installing it, invoke commands directly via `npx`:

```bash
npx @bemedev/app-cli generate
npx @bemedev/app-cli watch
```

Or install it globally to use the `app-cli` binary without `npx`:

```bash
npm install -g @bemedev/app-cli
app-cli generate
app-cli watch
```

### 12.1 Machine file convention

Name your machine files with the `.machine.ts` (or `.fsm.ts`) suffix:

```
src/
  auth/
    auth.machine.ts       ← discovered by the CLI
  checkout/
    checkout.machine.ts   ← discovered by the CLI
  app.gen.ts              ← generated — do not edit manually
```

Inside a machine file, call `registerMachine` to enroll the machine in the global
registry:

```typescript
// src/auth/auth.machine.ts
import { createMachine, registerMachine } from '@bemedev/app';

const machine = createMachine({/* config */}, {/* types */});

registerMachine('./src/auth/auth.machine.ts', machine);

export { machine };
```

### 12.2 CLI: generate

Run once to scan all machine files and produce `app.gen.ts`:

```bash
# Via npx (after npm install -D @bemedev/app-cli)
npx @bemedev/app-cli generate

# Custom working directory
npx @bemedev/app-cli generate --cwd ./src

# Exclude additional directories
npx @bemedev/app-cli generate --excludes temp build coverage

# Preview output without writing to disk
npx @bemedev/app-cli generate --dry-run | less
```

Or use the npm script defined in your project's `package.json`:

```bash
pnpm run generate
```

### 12.3 CLI: watch / dev

Long-running watcher that regenerates `app.gen.ts` automatically on every machine
file change. Ideal during development:

```bash
npx @bemedev/app-cli watch
# or the alias:
npx @bemedev/app-cli dev

# Alongside a dev server (scripts defined in your project's package.json)
pnpm run dev &
pnpm run generate:watch
```

**Behaviour:**

1. Performs a full initial generation on startup.
2. Watches all `*.machine.ts` and `*.fsm.ts` files (excludes `node_modules`, `lib`,
   `dist` by default).
3. Debounces 300 ms of filesystem stability before regenerating (handles editor
   auto-saves and git checkouts gracefully).
4. Logs every detected change to stderr.
5. Responds to Ctrl+C with a clean watcher shutdown.

### 12.4 `app.gen.ts` and the `Register` interface

`app.gen.ts` is a TypeScript module augmentation file. It declares:

```typescript
declare module '@bemedev/app-contract' {
  interface Register {
    './src/auth/auth.machine.ts': {
      paths: { map: { '/idle': ..., '/loading': ... }; all: string };
      events: 'LOGIN' | 'LOGOUT' | 'REFRESH';
      options: {
        actions: 'setUser' | 'clearUser';
        guards:  'isLoggedIn';
        delays:  never;
        // ...
      };
      pContext?: { token: string | undefined };
      tags?: 'authenticated' | 'guest';
    };
    // ... one entry per discovered machine
  }
}
```

**Import `app.gen.ts` once at your app entry point** and every `getMachine`,
`registerMachine`, and state path will be fully typed throughout the codebase:

```typescript
// main.ts
import './app.gen';
```

### 12.5 `registerMachine` & `getMachine`

```typescript
import { registerMachine, getMachine, MACHINES } from '@bemedev/app';

// Register a machine under a path key
registerMachine('./src/auth/auth.machine.ts', machine);

// Retrieve a machine by path key (fully typed via Register)
const authMachine = getMachine('./src/auth/auth.machine.ts');
// authMachine is typed to the exact shape declared in Register

// Access all registered machines (Record<string, AnyMachine>)
console.log(Object.keys(MACHINES));
```

<br/>

---

## 13. Legacy Options (\_legacy)

Both `provideOptions` and its alias `provide` receive a second parameter
`{ _legacy }` containing **all options defined in previous calls**. This enables safe
composition without manual cross-referencing.

### Composing on a Machine

```typescript
const machine = createMachine(config, types)
  .provideOptions(({ assign }) => ({
    actions: {
      increment: assign('context.count', ({ context }) => context.count + 1),
    },
  }))
  .provideOptions(({ batch }, { _legacy }) => ({
    actions: {
      // Reuse 'increment' defined above — no import, no circular reference
      doubleIncrement: batch(_legacy.actions.increment!, _legacy.actions.increment!),
    },
  }));
```

### Composing on an Interpreter

```typescript
const service = interpret(machine, { context: 0 });

service.provideOptions(({ assign }) => ({
  actions: { add5: assign('context', ({ context }) => context + 5) },
}));

service.provideOptions(({ batch }, { _legacy }) => ({
  actions: { add10: batch(_legacy.actions.add5!, _legacy.actions.add5!) },
}));
```

### `_legacy` properties

| Property           | Content                             |
| ------------------ | ----------------------------------- |
| `_legacy.actions`  | All previously defined actions      |
| `_legacy.guards`   | All previously defined guards       |
| `_legacy.delays`   | All previously defined delays       |
| `_legacy.machines` | All previously defined child actors |
| `_legacy.emitters` | All previously defined emitters     |

**Key guarantees:**

- **Frozen** — `_legacy` is immutable; mutations throw at runtime.
- **Cumulative** — each call sees options from _all_ previous calls, not just the
  immediately preceding one.
- **Type-safe** — fully typed; IntelliSense completes option names.

<br/>

---

## 14. Internal Utilities

These lower-level building blocks are used by the library internally. They are
exported for advanced use cases such as building tooling, custom generators, or
extending the framework.

### 14.1 `BetterSet<T>`

An enhanced `Set` with optional custom equality, extra collection operations
(`union`, `intersection`, `difference`, `symmetricDifference`), and a richer API:

```typescript
import { createBetterSet } from '@bemedev/app';

const s = createBetterSet<string>();
s.add('a', 'b', 'c');
s.has('b'); // true
s.isEmpty; // false
s.toArray; // ['a', 'b', 'c']
s.size; // 3

// Set algebra
const other = createBetterSet<string>();
other.add('b', 'd');

const common = (a: string, b: string) => a === b;
s.intersection(other, common).toArray; // ['b']
s.difference(other, common).toArray; // ['a', 'c']

// Custom equality (deduplicate by id)
const byId = createBetterSet<{ id: number }>((a, b) => a.id === b.id);
byId.add({ id: 1 }, { id: 1 }); // deduplicated — size = 1
```

### 14.2 `parseTree`

Traverses a machine's `NodeConfig` and returns a complete structural analysis in a
single pass:

```typescript
import { parseTree } from '@bemedev/app';

const result = parseTree(machine.config);

result.paths.all; // string[] — all state paths ('/idle', '/loading', ...)
result.paths.map; // typed map: path → NodeConfig
result.actions; // BetterSet<string> — all action names
result.guards; // BetterSet<string> — all guard names
result.delays; // BetterSet<string> — all delay names
result.emitters; // BetterSet<string> — all emitter names
result.children; // BetterSet<string> — all child actor names
result.events; // BetterSet<string> — all event names
result.tags; // BetterSet<string> — all tag values
result.pContextKeys; // BetterSet<string> — pContext mapping keys
result.flat; // flat record: path → NodeConfig
```

`parseTree` powers the CLI generator — it extracts everything the type generator
needs from the machine config without executing any runtime code.

### 14.3 `reduceGuards`

Flattens nested AND/OR guard unions into a deduplicated flat array:

```typescript
import { reduceGuards } from '@bemedev/app';

reduceGuards(
  { and: ['isLoggedIn', 'isAdmin'] },
  { or: ['hasRole', 'isOwner'] },
  'isActive',
);
// → ['isLoggedIn', 'isAdmin', 'hasRole', 'isOwner', 'isActive']
```

### 14.4 `betterTimeout`

A callback-based timeout helper designed to prevent long-running or hung async
operations. It executes a callback after a specified delay, but throws a
`MAX_EXCEEDED` error to the `onError` handler if the delay exceeds a specified
`maxTime` threshold limit.

```typescript
import { betterTimeout } from '@bemedev/app/utils';

betterTimeout({
  callback: () => {
    console.log('Task finished successfully');
  },
  onError: err => {
    console.error('Task timed out:', err.message); // "MAX_EXCEEDED"
  },
  ms: 3000,
  maxTime: 2000, // exceeds maxTime -> triggers onError with MAX_EXCEEDED error
});
```

<br/>

---

## 15. API Reference

### Machine creation

#### `createMachine(config, types?)`

| Parameter | Description                                                                      |
| --------- | -------------------------------------------------------------------------------- |
| `config`  | Machine configuration — `initial`, `states`, `actors?`                           |
| `types`   | Type schemas via `type(...)` — `context`, `eventsMap`, `actorsMap?`, `pContext?` |

Returns a `Machine` instance. Chainable via `.provideOptions(...)`.

#### `createConfig(config)`

Returns a typed config object (no `Machine` instance created).

### Machine methods

| Method                | Mutates | Returns       | Description               |
| --------------------- | ------- | ------------- | ------------------------- |
| `.provideOptions(cb)` | No      | New `Machine` | Wire implementations      |
| `.provide(cb)`        | No      | New `Machine` | Alias of `provideOptions` |

### Utility helper exports

The root package now re-exports a small set of generic utility helpers from
`./bemedev`:

| Helper         | Purpose                                             |
| -------------- | --------------------------------------------------- |
| `_any`         | Predicate helper that always returns `true`         |
| `_unknown`     | Predicate helper for unknown checks                 |
| `expandFn`     | Expands value/function inputs into executable forms |
| `identify`     | Identity helper for strong type inference           |
| `partialCall`  | Partial application helper                          |
| `partialCallO` | Object-oriented variant of partial application      |
| `switchV`      | Value-based switching helper                        |
| `switchValue`  | Typed switch helper for branching by value          |
| `toArray`      | Normalizes value(s) into array form                 |
| `trueO`        | Object predicate helper returning `true`            |
| `tupleOf`      | Tuple constructor helper preserving literal typings |

### `interpret(machine, options?)`

| Option     | Default     | Description              |
| ---------- | ----------- | ------------------------ |
| `context`  | —           | Initial public context   |
| `pContext` | `undefined` | Initial private context  |
| `mode`     | `'strict'`  | `'strict'` \| `'normal'` |

> **Deprecated:** `exact` is accepted for backward compatibility but ignored —
> interval timing is always precise.

### Interpreter properties

| Property  | Type                               | Description                       |
| --------- | ---------------------------------- | --------------------------------- |
| `value`   | `StateValue`                       | Current state (string or nested)  |
| `context` | `Tc`                               | Current public context            |
| `status`  | `'idle' \| 'working' \| 'stopped'` | Lifecycle status                  |
| `state`   | `StateExtended`                    | Full state snapshot               |
| `config`  | `NodeConfig`                       | Current state node configuration  |
| `mode`    | `'strict' \| 'normal'`             | Current execution mode            |
| `tags`    | `string[]`                         | Active tags for the current state |

### Interpreter methods

| Method                                 | Description                                      |
| -------------------------------------- | ------------------------------------------------ |
| `start()`                              | Start the service and process entry actions      |
| `send(event)`                          | Send an event (string or `{ type, payload }`)    |
| `subscribe(subscriber)`                | Subscribe to state changes                       |
| `pause()`                              | Pause activities and timers                      |
| `resume()`                             | Resume after pause                               |
| `stop()`                               | Stop the service (terminal)                      |
| `softReset()`                          | Reset state/context and restart initial promises |
| `reset()`                              | `softReset()` then `pause()`                     |
| `provideOptions(cb)` / `provide(cb)`   | Mutate the service options in place              |
| `dispose()`                            | Synchronous disposal                             |
| `await service[Symbol.asyncDispose]()` | Aborts promise timers/entries without awaiting   |

### State configuration shape

```typescript
{
  type?:       'atomic' | 'compound' | 'parallel' | 'final';
  initial?:    string;
  tags?:       string[];
  entry?:      ActionConfig;
  exit?:       ActionConfig;
  on?:         Record<string, TransitionConfig>;
  after?:      Record<string, TransitionConfig>;
  always?:     TransitionConfig | TransitionConfig[];
  activities?: Record<string, ActionConfig>;
  actors?:     Record<string, ActorConfig>;
  states?:     Record<string, StateDefinition>;
}
```

### Transition configuration

```typescript
type TransitionConfig =
  | string // Target path
  | { target?: string; guards?: GuardConfig; actions?: ActionConfig }
  | TransitionConfig[]; // Array — first match wins
```

### `Pausable<T>` interface

```typescript
type Pausable<T> = {
  subscribe: (observer: EmitterObserver<T>) => void;
  start: () => void; // begin consuming source
  stop: () => void; // stop and clean up
  pause: () => void; // buffer incoming values
  resume: () => void; // replay buffer then resume
};

type EmitterObserver<T> = {
  next: (value: T) => void;
  error: (err: any) => void;
  complete: () => void;
};
```

### Typings utilities

`@bemedev/app` re-exports key type utilities from `@bemedev/typings`:

| Utility            | Source             | Purpose                                                 |
| ------------------ | ------------------ | ------------------------------------------------------- |
| `inferT<Schema>`   | `@bemedev/typings` | Extracts TypeScript type from a schema definition       |
| `inferO<Schema>`   | `@bemedev/typings` | Extracts TypeScript type from object schema definitions |
| `inferSh<Schema>`  | `@bemedev/typings` | Extracts schema shape                                   |
| `Fn<Args, Return>` | `@bemedev/typings` | Helper for strongly-typed functions                     |

For schema building, import builders directly from `@bemedev/typings/helpers` (e.g.
`array`, `record`, `partial`, `litterals`, `union`, `optional`).

### Advanced Exported Types

These advanced helper and registry types are exported from `@bemedev/app` for strict
compile-time checks, tooling integration, or typing extension points:

| Type                                | Purpose                                                                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `Action2<E, Pc, Tc, T>`             | Standard function signature for an action callback (takes `StateExtended` and returns an `ActionResult`).                 |
| `ActorsConfigMap`                   | Core type representing the entire actors registry map (consisting of `children`, `emitters`, and `promises` definitions). |
| `ToEventObject<T>`                  | Utility type that converts event configurations into a unified `EventObject` interface.                                   |
| `ToEvents<E, A>`                    | Combines and maps standard events, child actors, emitters, and promises into a unified, flat event map.                   |
| `DelayFunction2<E, Pc, Tc, T>`      | The signature for delayed transition functions (resolves to a `number` or a context-aware function returning a `number`). |
| `EmitterFunction2<E, Pc, Tc, T, R>` | Type for emitter sources (takes `StateExtended` and returns a framework-agnostic `Pausable<R>` instance).                 |
| `PredicateS<E, Tc, T>`              | Type signature for guard predicate functions (takes a reduced state `State<E, Tc, T>` and returns `boolean`).             |
| `MergeOptions<T, U>`                | Merges two option surfaces, concatenating every actions, guards, delays and actors key; used by `provideOptions`.         |
| `SimpleState`                       | Contract-agnostic state received by simple subscribers.                                                                   |

`DelayFunction3` is the delay runner itself — a callback returning a `number` —
`DelayMap` a partial record of named delays, and `PerformDelay_F` the interpreter
hook evaluating a runner. The three are shared by every machine.

### CLI

```bash
npx @bemedev/app-cli generate [--cwd path] [--excludes dirs...] [--dry-run]
npx @bemedev/app-cli watch    [--cwd path] [--excludes dirs...]
npx @bemedev/app-cli dev      [--cwd path] [--excludes dirs...]   # alias for watch

# Or if installed globally:
app-cli generate [--cwd path] [--excludes dirs...] [--dry-run]
app-cli watch    [--cwd path] [--excludes dirs...]
app-cli dev      [--cwd path] [--excludes dirs...]   # alias for watch
```

<br/>

---

## Changelog

[View CHANGELOG.md](https://github.com/chlbri/app/blob/main/packages/app/CHANGELOG.md)

<br/>

## Contributing

Contributions are welcome! Please open an issue or pull request on
[GitHub](https://github.com/chlbri/app).

<br/>

## License

MIT

<br/>

## Author

**chlbri** — [bri_lvi@icloud.com](mailto:bri_lvi@icloud.com)

[GitHub profile](https://github.com/chlbri?tab=repositories) ·
[Website](https://bemedev.vercel.app)
