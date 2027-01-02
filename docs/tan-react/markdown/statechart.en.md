---
title: 'The statechart concept'
summary:
  'States, transitions, guards, actors — the statechart model explained from zero,
  mapped to the @bemedev/app* tokens.'
kind: guide
level: beginner
tags:
  - concepts
  - statecharts
date: '2025-11-30'
author: chlbri
order: 1
---

# The statechart concept

Statecharts are one of the oldest and most battle-tested ways to model behavior with
data. This document explains the concept from zero, then maps every idea to the token
used by the `@bemedev/app*` family.

---

## 1. Why not booleans?

Most UI and service code tracks behavior with loose flags:

```typescript
let isLoading = false;
let hasError = false;
let isIdle = true;
```

Nothing prevents impossible combinations — `isIdle && isLoading`, a spinner while an
error banner is open, a second request while the first is in flight. Every new flag
multiplies the review surface, and every bug is a combination nobody thought about.

A **finite state machine** replaces the flags with one idea:

> The system is in exactly **one state** at a time, and only declared **events** can
> move it to another state.

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-sc" role="img" viewBox="0 0 700 230" style="display:block;width:100%;height:auto">
<title>One state at a time: idle, loading, success or error</title>
<style>
#diagram-sc text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-sc .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-sc .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-sc .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-sc .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-sc .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-sc .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-sc .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-sc .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-sc .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-sc .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-sc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="40" y="80" width="100" height="48" rx="10"/><text class="state" x="90.0" y="104.0" text-anchor="middle" dominant-baseline="central">idle</text>
<rect class="box" x="250" y="80" width="120" height="48" rx="10"/><text class="state" x="310.0" y="104.0" text-anchor="middle" dominant-baseline="central">loading</text>
<rect class="box" x="530" y="50" width="120" height="44" rx="10"/><text class="state" x="590.0" y="72.0" text-anchor="middle" dominant-baseline="central">success</text>
<rect class="box" x="530" y="130" width="120" height="44" rx="10"/><text class="state" x="590.0" y="152.0" text-anchor="middle" dominant-baseline="central">error</text>
<path class="flow" d="M 140 104 H 246" marker-end="url(#diagram-sc-arrow)"/>
<text class="event" x="193" y="90" text-anchor="middle" dominant-baseline="central">FETCH</text>
<path class="flow" d="M 370 104 H 450"/>
<path class="flow" d="M 450 72 V 152"/>
<path class="flow" d="M 450 72 H 526" marker-end="url(#diagram-sc-arrow)"/>
<path class="flow" d="M 450 152 H 526" marker-end="url(#diagram-sc-arrow)"/>
<text class="event" x="450" y="57" text-anchor="middle" dominant-baseline="central">SUCCESS / ERROR</text>
<path class="flow" d="M 310 128 V 190 H 90 V 132" marker-end="url(#diagram-sc-arrow)"/>
<text class="event" x="200" y="180" text-anchor="middle" dominant-baseline="central">CANCEL</text></svg>
</figure>

`idle && loading` is now **impossible by construction**. The set of legal situations
is written down once, and TypeScript enforces it forever after.

A **statechart** extends this with the things real software needs: nested
(hierarchical) states, guarded transitions, delayed transitions, long-running
activities, external actors, and extended state (context). That is the model
implemented by `@bemedev/app`.

---

## 2. The vocabulary

### 2.1 States

A state is a named node in a tree. The machine is always inside **exactly one path**
through that tree.

```typescript
{
  initial: 'active',
  states: {
    active: {
      initial: 'speed_low',
      states: {
        speed_low: {},
        speed_high: {},
      },
    },
  },
}
```

`active.speed_low` is a legal position. Nesting expresses "these states only exist
while that one is active" — the sub-states inherit every transition declared on their
parent.

### 2.2 Events and transitions

Events are signals sent from outside: `service.send('FETCH')`. A transition connects
an event to a target state, optionally running guards and actions:

```typescript
on: {
  FETCH: { guards: 'canFetch', actions: 'startRequest', target: '/loading' },
}
```

Only the active state's transitions can react. An event with no matching transition
is simply ignored — **no crash, no half-applied side-effect**. Use
`service.can('FETCH')` (or the React `useCan` hook) to test it beforehand.

### 2.3 Extended state — context

Some data is too open-ended for states (a count, a list of logs, a token). That is
the **context**: typed data living next to the machine, updated **only** through
`assign` actions, readable from every callback and binding.

```typescript
context: type({ count: 'number' });
actions: {
  increment: assign('count', ({ context }) => context.count + 1);
}
```

Rule of thumb: if it changes **which** transitions are legal, model it as a state; if
it is payload that rides along, keep it in context.

### 2.4 Guards

A guard is a named predicate that decides whether a transition may fire. Candidates
are evaluated **top-to-bottom and the first one that passes wins**:

```typescript
RESPOND: [
  { guards: 'isOk', target: '/success' },
  { guards: 'isRetry', target: '/loading' },
  '/error', // fallback — no guard
];
```

Guards are pure questions about `{ context, event, value, tags }` — they never mutate
anything. Composition (`and`, `or`) is available through `guardBatch`.

### 2.5 Actions

Actions are the only place where effects happen: they assign context, talk to
children with `sendTo`, re-send events, or call the outside world synchronously.
Asynchronous work is declared on the state as a **promise actor**, not inside an
action. States also declare `entry` and `exit` actions. In configs, actions appear as
**names**; implementations are attached separately. This is what keeps a config
serialisable and testable.

### 2.6 Delayed transitions — `after`

Some transitions are not triggered by events but by **time**. `after` fires a
transition once a named delay elapses; leaving the state cancels the timer.

```typescript
loading: {
  after: {
    TIMEOUT: '/error';
  }
}
// options: delays: { TIMEOUT: 8000 }
```

When several delays are declared, the **shortest one whose guard passes wins**.
Delays can be functions of the current state (`RETRY_DELAY` growing with
`context.retryCount`), and support min/max bounds.

### 2.7 Eventless transitions — `always`

`always` is re-evaluated every time a state is entered, **before** any event: a
router-like gate that immediately repositions the machine.

```typescript
gate: {
  always: [
    { guards: 'isAdmin', target: '/adminDashboard' },
    { guards: 'isLoggedIn', target: '/dashboard' },
    '/login',
  ],
}
```

### 2.8 Activities

An activity is long-running, repeatable work bound to a state's lifetime: polling,
upload progress, animations. It starts on entry, can be paused/resumed/stopped, and
its interval **recomputes its delay on every pass** (dynamic cadence). It is
destroyed when the state exits — no leaked timers.

### 2.9 Actors — emitters and children

The unified actors model covers everything external:

- **Emitters** — pausable streams the machine _listens to_ (WebSockets, event
  sources, observables). The machine handles their `next`, `error` and `complete`
  events like any other event. Emitters can be state-scoped: alive only while their
  state is.
- **Children** — nested interpreters the machine _talks to_, through `sendTo`. A
  child maps its public context into the parent's `pContext`, giving hierarchical
  systems a typed communication channel.

### 2.10 Tags

Tags are string metadata on states ("roles"). Instead of asking "are we exactly in
`active.speed_low`?", components ask "are we in something tagged `busy`?". Tags flow
into every action callback and framework binding.

### 2.11 Final states

A terminal state — by convention named `final` — marks the end of a flow. It is a
regular node: it can carry tags and even transitions (a `RESET` back to `idle` is a
common pattern in this family's demos).

---

## 3. How the library maps the concept

| Statechart idea    | Token in `@bemedev/app*`                                                |
| ------------------ | ----------------------------------------------------------------------- |
| State              | `states.<name>` node, with nested `states` and `initial`                |
| Event              | key of `on`, typed by `eventsMap`                                       |
| Transition         | `{ target, guards, actions }` under `on`, `after` or `always`           |
| Extended state     | `types.context` schema + `assign` actions, initial value at `interpret` |
| Private state      | `types.pContext`, mapped from children's `contexts`                     |
| Guard              | string name in config, function in `options.guards`                     |
| Action             | string name in config, function in `options.actions`                    |
| Delayed transition | `after` + `options.delays`                                              |
| Activity           | `activities` on a state, backed by `@bemedev/interval3`                 |
| Listening actor    | `actors.emitters`, handlers in config, `() => Pausable<T>` in options   |
| Talking actor      | `actors.children`, driven by `sendTo`, reporting through `pContext`     |
| Metadata           | `tags` on state nodes                                                   |
| Contract (types)   | `createContract(config, types)` — the single source of truth            |
| Runtime            | `interpret(machine)` → service: `start`, `send`, `stop`, `subscribe`    |

---

## 4. What happens on `send` — the processing model

1. If the service is not started, nothing happens.
2. The **active state's** transitions are considered (plus those inherited from
   ancestors).
3. Candidates for the event are evaluated **top-to-bottom**: guards run first; the
   first candidate whose guards all pass is selected. `can(event)` answers the
   structural half of this question — whether the active state declares the event —
   without firing anything; guards are evaluated only when the event is actually
   sent.
4. Transition **actions** run, then the machine settles in the `target` path —
   exiting states run their pending cleanup (timers, activities) and the entered
   states run their `entry` actions.
5. Entered states re-evaluate `always` (eventless repositioning) and arm their
   `after` timers and activities.
6. Subscribers and framework bindings are notified with the new state (`value`,
   `context`, `tags`, `status`).

Because steps 2–5 are the same for every event, the whole behavior is **inspectable,
replayable and testable**: the same config with the same options and the same event
sequence always produces the same result.

---

## 5. Synchronous runtime and promise actors

There is one runtime: `send` is synchronous and actions and guards are synchronous.

| `send`               | Actions / guards | Actors                                 | Dispose                                  |
| -------------------- | ---------------- | -------------------------------------- | ---------------------------------------- |
| synchronous (`void`) | synchronous only | emitters, children, **promise actors** | `Symbol.dispose` / `Symbol.asyncDispose` |

Asynchronous work is declared as a **promise actor** on the state. Its source lives
in `options.actors.promises` and returns a promise; on settlement the runtime sends
the internal `${id}::then` / `${id}::catch` event, applies the matching `then` or
`catch` transition, and runs `finally` on both paths. The promise never blocks the
machine while pending. See [Actions](/docs/actions).

---

## 6. A complete, tiny example

This is the machine running in the documentation website's playground:

```typescript
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const docsMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['ready'],
        on: { FETCH: { guards: 'canFetch', target: '/loading', actions: 'tick' } },
      },
      loading: {
        tags: ['busy'],
        after: { RESOLVE: { target: '/success', actions: 'setResult' } },
        on: {
          CANCEL: { target: '/idle' },
          FAIL: { target: '/error', actions: 'markError' },
        },
      },
      success: { tags: ['done'], on: { RESET: { target: '/idle' } } },
      error: {
        tags: ['failed'],
        on: { RETRY: { target: '/loading' }, RESET: { target: '/idle' } },
      },
    },
  },
  {
    context: type({ attempts: 'number' }),
    eventsMap: type({
      FETCH: 'never',
      CANCEL: 'never',
      FAIL: 'never',
      RETRY: 'never',
      RESET: 'never',
    }),
  },
).provideOptions(({ assign }) => ({
  actions: {
    tick: assign('attempts', ({ context }) => context.attempts + 1),
    setResult: assign(/* ... */),
    markError: assign(/* ... */),
  },
  guards: { canFetch: ({ context }) => context.attempts < 3 },
  delays: { RESOLVE: 1600 },
}));
```

Everything from the concept list is visible: states and tags, an event-driven guarded
transition, a delayed success, manual error and cancel paths, and a context counter
proving `assign` runs on every fetch.

---

## 7. What you gain

- **Impossible states eliminated** — the flag-combination class of bugs disappears at
  design time.
- **One artifact, many consumers** — the contract (config + types) is pure data: it
  feeds the runtime, the CLI type generator, the Valibot config validator, the Vitest
  sequences, and the React/Solid bindings, and it is shareable with API layers that
  never import the runtime.
- **Type-safety by derivation** — events, context, tags, paths and the options
  surface are all **derived** from the contract; nothing is declared twice.
- **Testability** — configs are JSON, so shape can be asserted without
  implementations; services are deterministic, so `constructTests` sequences replace
  manual await/assert boilerplate.
- **AI-agent friendly** — machines as pure data (with `describe` metadata in 4.0) are
  readable and generable by agents, which is the focus of the upcoming major release.
