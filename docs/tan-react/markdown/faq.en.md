---
title: 'FAQ — questions and answers'
summary:
  'Every question a person can reasonably ask about the @bemedev/app* family, grouped
  by theme.'
kind: qa
level: beginner
tags:
  - faq
  - support
date: '2025-11-30'
author: chlbri
order: 0
---

# FAQ — questions and answers

Every question a person can reasonably ask about the `@bemedev/app*` family, grouped
by theme. If your question is about a term, check the [`glossary`](./glossary.md)
first; if it is about the model, check the [statechart concept](./statechart.md).

**Jump to:** [Getting started](#getting-started) · [Concepts](#concepts) ·
[Contracts and types](#contracts-and-types) ·
[Actions, guards and delays](#actions-guards-and-delays) · [Actors](#actors) ·
[Tooling](#tooling) · [Frameworks](#frameworks) · [Migration](#migration) ·
[Troubleshooting](#troubleshooting)

---

## Getting started

### What is `@bemedev/app`?

A TypeScript library family for building **finite state machines** with a fully
type-safe, declarative API. Machines are written as pure data (states, transitions,
guard names, action names), implementations are provided separately, and the typing
surface is derived from a **contract** — the single source of truth for the whole
family.

### What do I need to install?

```bash
pnpm add @bemedev/app
```

Requirements: **Node.js ≥ 24**, **TypeScript ≥ 6.0**, **ESM-only**. For frameworks:
React ≥ 18 for `@bemedev/app-reactjs`.

### Which package should I import day to day?

Usually just `@bemedev/app`. It re-exports the options API (and re-exports the shared
helpers under `/bemedev`), so one dependency covers the runtime. Add
`@bemedev/app-reactjs` or `@bemedev/app-solidjs` for bindings, `@bemedev/app-cli` for
code generation, `@bemedev/app-vitest` for tests and `@bemedev/app-valibot` for
config validation.

### Is it ESM-only?

Yes. The packages are published as ESM modules and the repo targets modern Node
(≥ 24) and TypeScript (≥ 6) — no CommonJS builds are shipped.

### What is the license?

MIT.

### Where can I see it running?

- ReactJS demo: <https://bemedev-app-reactjs.vercel.app>
- SolidJS demo: <https://app-solidjs.vercel.app>
- The documentation site in [`../tan-react`](../tan-react) runs live machines on the
  page.

---

## Concepts

### What is the difference between a machine and an interpreter?

The machine is the **definition** — pure data plus an options surface, inert by
itself. The interpreter (also called **service**) is the **runtime** created by
`interpret(machine, { context })`: it holds the context, processes events, schedules
timers and notifies subscribers. One machine can back any number of independent
services.

### What is a contract, and why is it "the single source of truth"?

A contract is a frozen `{ config, types, descriptions, describe }` produced by
`createContract`. It carries the machine config plus the **whole typing surface** —
context, private context, events map, actors map, tags, paths and the options
surface. Every machine and interpreter class is parameterized by it, so nothing is
ever typed twice. Because it holds no implementations, it is safe to share with API
layers that never import the runtime.

### Why are actions and guards referenced by string names?

Four reasons, straight from the design:

1. The config stays **JSON-serialisable**.
2. Implementations are **replaceable** without touching the config.
3. Tests can verify the **config shape** independently of side-effects.
4. The CLI can **statically extract every name** and generate precise TypeScript
   types from the AST.

### What is the difference between `context` and `pContext`?

`context` is the public extended state — the data your machine owns and mutates with
`assign`. `pContext` is the **private context**: state that flows from child
interpreters into their parent through the child's `contexts` mapping. Both are
declared with schemas in `types`.

### What are tags for?

Tags are string metadata on state nodes (`loading: { tags: ['busy'] }`). They let
actions and components branch on **roles** ("are we in something busy?") instead of
exact paths, and they are readable in every action callback and framework binding.

### What do `on`, `after` and `always` mean?

- `on` — event-driven transitions: `service.send('FETCH')` triggers them.
- `after` — delayed transitions: they fire automatically once a named delay elapses;
  leaving the state cancels the timer.
- `always` — eventless transitions: re-evaluated on every state entry, before any
  event, like a gate that repositions the machine.

### How do I run asynchronous work?

There is a single runtime with a synchronous `send`. Declare a **promise actor** on
the state (`actors: { load: { then, catch, finally } }`) and provide its source in
`actors.promises`. The source starts after the state's entry actions and never blocks
the machine; on settlement the runtime applies `then` or `catch` and always runs
`finally`. See [Actions](/docs/actions).

### What is the difference between emitters and children?

Both are **actors**, but the direction differs:

- An **emitter** is a pausable stream the machine _listens to_ — `() => Pausable<T>`
  with `next` / `error` / `complete` handlers. It never receives events from the
  machine.
- A **child** is a nested interpreter the machine _talks to_, through `sendTo`. It
  can report back through events and map its context into the parent's `pContext`.

### How is this different from XState?

Both are statechart-inspired and hierarchical. The distinctive choices here:

- **Contract-first**: the config plus its whole typing surface live in a
  self-contained, shareable contract package — the API layer can consume the types
  without the runtime.
- **JSON-serialisable configs**: string names everywhere, no inline implementations,
  no behavior hidden in the definition.
- **CLI type generation**: an AST parser registers machines and contracts into
  ambient types, so names resolve everywhere without import chains.
- **A family of small packages** (options, valibot validation, vitest sequences)
  instead of one framework — and a runtime small enough to be bundled where it
  matters.

---

## Contracts and types

### How do events get their payload types?

From the `eventsMap` schema: `type({ LOGIN: 'undefined', TOGGLE: 'string' })`.
`'never'` means the event accepts no payload. The same schema produces the `send`
signature, the event union (`ContractEventsOf`) and the action callback arguments.

### How is context typed?

Through the `context` schema in `types` — primitives, nested objects and
`array(...)`. The initial value is given at `interpret` time and TypeScript checks it
against the derived `ContractContextOf`.

### What is the `Register` interface?

An augmentable interface mapping **registered names** to their typing surfaces. The
CLI fills it by generating `app.gen.ts` (machines) and `app.contract.gen.ts`
(contracts). After that, `createMachine('auth', ...)` and
`createContract('auth', ...)` resolve their types through the matching ambient entry.

### How do I register a machine or contract for the CLI?

- Machines: a default-exported `createMachine(...)` call in a `*.machine.ts` or
  `*.fsm.ts` file — use the **named** form `createMachine('auth', config, types)` so
  the registration has a key.
- Contracts: a default-exported **named**
  `createContract('auth', ...) call in a `*.contract.ts` file. The unnamed form is
  not discoverable, because it carries no name.

Then run `app-cli generate` (machines, default) or `app-cli generate --contract`
(contracts only).

### Do I have to use the CLI?

No. The CLI exists to make names resolve **ambiently** — most useful in large
codebases where import chains would otherwise circle. You can always pass the
contract explicitly (`createMachine(authContract)`) and skip generation.

---

## Actions, guards and delays

### How do I update context?

With the `assign` action helper — the only sanctioned way:

```typescript
assign('count', ({ context }) => context.count + 1);
```

`assign(key, map)` dispatches on the received event with an `else` fallback.

### Can actions read the event and its payload?

Yes — every action callback receives `{ context, event, value, tags }` (and `payload`
when the event carries one). The per-event `assign` maps key on the event name.

### How do I run several actions on one transition?

Pass an array: `actions: ['validate', 'save', 'log']`. They run in order.

### How do guards compose?

Inline arrays mean "all must pass". For richer logic use `guardBatch` with `and` /
`or` groups, evaluated by the runtime's `reduceGuards`. Guards are synchronous; put
async checks in promise actors.

```typescript
SUBMIT: [
  { guards: 'isOk', target: '/success' },
  { guards: 'isRetry', target: '/loading' },
  '/error',
];
```

### How do delayed transitions work?

Declare `after` in the state and provide the delay by name in the options:

```typescript
loading: {
  after: {
    RESOLVE: '/success';
  }
}
// provideOptions(() => ({ delays: { RESOLVE: 1600 } }))
```

With several delays, the **shortest one whose guard passes wins**. A delay can also
be a function of the current state (`({ context }) => context.retryCount * 1000`)
with optional min/max bounds.

### How do I cancel a delayed transition?

Leave the state — `on: { CANCEL: '/idle' }` — the interpreter cancels pending timers
on exit. That is the whole answer; there is no manual timer API.

### When do I use an activity instead of `after`?

`after` is a **one-shot** timer. An activity is **recurring** work bound to a state's
lifetime (polling, progress), with pause/resume/stop actions and a delay that is
**recomputed on every pass** — dynamic cadence by design.

---

## Actors

### How do I connect a stream (WebSocket, observable…)?

As an **emitter**: declare its handlers in the config, implement it in options as
`() => Pausable<T>`. The machine reacts to `next` / `error` / `complete` like any
other event. Emitters can be state-scoped — started on entry, disposed on exit.

```typescript
actors: {
  emitters: { feed: { next: { actions: 'push' }, error: { actions: 'logError' } } },
}
```

### How do I run async work (fetch, requests)?

As a **promise actor**: declare `then` / `catch` / `finally` on the state and provide
the source under `actors.promises`. The promise is non-blocking and starts on state
entry, after entry actions;
`actorsMap: type({ promises: { load: { then: '…', catch: '…' } } })` types the
`load::then` / `load::catch` payloads.

### How do I talk to a child machine?

With `sendTo` in an action:

```typescript
sendTo({ to: 'worker', event: { type: 'PING' } });
```

The child's answers arrive as events declared in its config (`on: { PONG: ... }`),
and its context can be mapped into your `pContext` through `contexts`.

---

## Tooling

### How do I validate a machine config at runtime?

With `@bemedev/app-valibot`: schema collections validating targets, node kinds,
transitions, actions, guards and actors **before instantiation** — useful in tests
and at build time to catch malformed configs early.

### How do I test machines?

Two levels:

1. **Config shape** — because configs are pure data, assert them directly, without
   implementations or timers.
2. **Service behavior** — drive a real interpreter. `@bemedev/app-vitest`'s
   `constructTests` generates the send/tick/assert sequence declaratively, removing
   manual `await` boilerplate.

### What does `app-cli watch` do?

Regenerates the ambient files on every change. It also scaffolds newly created
`*.contract.ts` files with a `createContract` starter. Run `app-cli watch --contract`
for contract-only mode.

---

## Frameworks

### How do I use it with React?

`@bemedev/app-reactjs` binds a service to the tree. `useService(service)` returns
`{ state, can, isInside }`:

```tsx
const hooks = useService(service);
const value = hooks.state({ selector: s => s.value });
const canStart = hooks.can('START');
```

Standalone hooks `useState`, `useCan` and `useIsInside` accept the service directly,
and `useCan`/`useIsInside` expose `.or` / `.and` combinators. Re-renders are guarded
by deep comparison; `selector`, `equals` and `stateEquals` give you full control.

### How do I use it with Solid?

`@bemedev/app-solidjs` mirrors the hooks as signals: `createService`, `createState`,
`createCan`, `createIsInside`.

### How do services fit SSR / TanStack Start?

Create them per request in the router context and read them through `useRouteContext`
— the pattern used by the family's own demo and docs apps. Start them from a client
effect; the initial state renders identically on the server, then the client instance
takes over.

---

## Migration

### What breaks in 4.0.0?

`description` is removed from **every token** — actions included — and the
`{ name, description }` (`Describer`) form is no longer accepted. Reference actions
and guards by their plain string name; states, actors, activities and transitions
lose the field outright. Descriptions move to the `describe` method (available on
both contracts and machines), which keeps configs pure data while tooling and agents
can still read the metadata on demand. The 3.3.1 release changed no runtime
behaviour: it announced the change so migration could start.

### I am upgrading from 3.2.x — anything else?

`@bemedev/app-utils-bemedev` is no longer a peer dependency. Import the shared
helpers from `@bemedev/app-contract/bemedev` (re-exported by `@bemedev/app/bemedev`)
and remove the old package from your install.

---

## Troubleshooting

### `send()` does nothing. Why?

Check, in order:

1. Is the service **started**? `service.start()` must have run.
2. Does a transition for that event exist on the **active state** (or one of its
   ancestors)?
3. Is a **guard** rejecting it? `service.can(event)` only tells you that the active
   state declares a transition for the event — guards are evaluated when the event is
   sent, so a `true` from `can` does not guarantee the transition fires. Inspect the
   guard and the context it reads.

### Events are typed as `any` / wrong. Why?

The CLI output is stale or missing. Run `app-cli generate` (`--contract` for
contracts) or restart `app-cli watch`. Also make sure the named form was used
(`createMachine('auth', ...)`) — unnamed forms are not discoverable by the generator.

### TypeScript rejects my config with extra-key errors.

Configs are strictly typed (`NoExtraKeysConfig`): unknown keys are compile errors,
which is how typos like `tag` instead of `tags` are caught before runtime.

### The machine does not advance after entering a state.

Two usual suspects: an `always` guard never passes (no match is a no-op), or a
delayed transition waits on a delay that was never provided in `options.delays`.
Inspect `service.can(...)` and the armed delays.

### My activity keeps running after leaving the state.

It should not — the interpreter disposes state-scoped actors on exit. If you started
work manually inside an action (instead of declaring an `activities` entry), move it
into a proper activity so the runtime can manage the lifecycle for you.
