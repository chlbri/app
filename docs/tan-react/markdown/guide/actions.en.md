---
title: 'Actions'
summary:
  'The effect boundary: named actions, assign, entry/exit hooks, ordering and the
  sync/async split.'
group: concepts
order: 5
tags:
  - actions
  - effects
---

## The only place behavior happens

Configs describe what can happen. Actions are where something actually happens: a
field changes, a log is written, a child receives an event, a request is started.

In the config, actions are **names**:

```ts
on: {
  FETCH: {
    target: '/loading',
    actions: ['begin', 'logRequest'],
  },
}
```

The implementation lives in `provideOptions`:

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    begin: assign(({ context }) => ({
      ...context,
      attempts: context.attempts + 1,
      message: 'Request sent…',
    })),
    logRequest: ({ context }) => console.log('fetch', context.attempts),
  },
}));
```

The split is what keeps the config serializable, diffable and shareable. The
[typing chapter](/docs/typing) shows how the names are checked against the config, so
a missing implementation is a compile-time error rather than a runtime surprise.

## Assign versus plain actions

| Action shape                   | Changes context   | Typical use                      |
| ------------------------------ | ----------------- | -------------------------------- |
| `assign('key', fn)`            | Yes, one key      | Increment, replace a field       |
| `assign('key', { EVENT: fn })` | Yes, one key      | Payload-driven update            |
| keyless `assign(fn)`           | Yes, whole object | Reset, multi-field update        |
| plain function                 | No                | Logging, analytics, side effects |

A plain action is fine for work that does not touch context. If it needs to affect
the machine's future decisions, it should update context through `assign`; a guard
can then read that change.

## The action helper catalogue

Every helper below is injected by the options callback. They are not imported from
`@bemedev/app`; destructure the ones you need from the `provideOptions`, `addOptions`
or `createOptions` parameter. Each has its own reference page.

### Context

| Helper                   | Effect                                                          |
| ------------------------ | --------------------------------------------------------------- |
| [`assign`](/docs/assign) | Writes one key, several keys, or the whole context              |
| [`filter`](/docs/filter) | Keeps the array elements or record entries matching a predicate |
| [`erase`](/docs/erase)   | Sets context keys to `undefined`, or clears the whole context   |

### Composition and repetition

| Helper                       | Effect                                                     |
| ---------------------------- | ---------------------------------------------------------- |
| [`action`](/docs/action)     | Runs a side effect and leaves context untouched            |
| [`batch`](/docs/batch)       | Runs several actions in order as one action                |
| [`_for`](/docs/for)          | Repeats one action a fixed or computed number of times     |
| [`_while`](/docs/while)      | Repeats one action while a predicate holds (checked first) |
| [`_doWhile`](/docs/do-while) | Repeats one action while a predicate holds (checked last)  |

### Events and actors

| Helper                          | Effect                                                         |
| ------------------------------- | -------------------------------------------------------------- |
| [`sendTo`](/docs/send-to)       | Sends an event to a child actor                                |
| [`resend`](/docs/resend)        | Re-dispatches an event to this machine when it is not blocked  |
| [`forceSend`](/docs/force-send) | Re-dispatches an event to this machine regardless of its state |

### Activities and timers

| Helper                                    | Effect                                           |
| ----------------------------------------- | ------------------------------------------------ |
| [`pauseActivity`](/docs/pause-activity)   | Freezes a running activity, preserving its state |
| [`resumeActivity`](/docs/resume-activity) | Re-arms a paused activity                        |
| [`stopActivity`](/docs/stop-activity)     | Disposes an activity for the current state visit |
| [`pauseTimer`](/docs/pause-timer)         | Freezes a named timer                            |
| [`resumeTimer`](/docs/resume-timer)       | Re-arms a paused timer                           |
| [`stopTimer`](/docs/stop-timer)           | Disposes a named timer                           |

## Order

Actions in an array run **in order**, and each receives the result of the previous
one:

```ts
DEPOSIT: {
  actions: ['depositBalance', 'depositMessage'],
},
```

If both actions assign different keys, the order usually does not matter. If both
assign the same key, the last one wins. If the second action reads the key written by
the first, the order is part of the specification.

The transition's actions run before the machine settles into the target. Entry
actions of the target then run. Exit actions of the states being left run during the
exit phase. The exact sequence is in [One event, step by step](/docs/flow-event).

## Entry and exit actions

A state can declare actions for the moments it is entered and exited:

```ts
heating: {
  tags: ['active', 'heating'],
  entry: 'markHeat',
  after: { REACHED: { target: '/idle', actions: 'settle' } },
},
```

Entry actions are useful for deriving context from the fact that a state was entered:
marking a mode, starting a measurement, announcing a phase. Exit actions are useful
for cleanup. Timers and activities declared by the state are cancelled automatically
when it is exited; `exit` actions are for your own resources.

Entry/exit actions also run when a compound parent is entered or exited. The parent
is entered before its initial child, and exited after its active descendants. This is
covered in [Hierarchy & nested states](/docs/hierarchy).

## Actions at the root

An action can live on a root transition and be available everywhere:

```ts
{
  initial: 'stopped',
  on: {
    VOLUME_UP: { actions: 'louder' },
    VOLUME_DOWN: { actions: 'quieter' },
  },
  states: { /* … */ },
}
```

The [media player](/docs/machines/media-player) uses this for volume: the action is
legal in every transport state, and it never changes the transport. The
[checkout](/docs/machines/checkout) uses a root `RESET` to return to the cart from
any step.

## Synchronous runtime and promise actors

There is a single runtime: transitions, actions and guards are synchronous. `send`
updates the state and its subscribers immediately and returns `void`.

Asynchronous work is declared as a **promise actor** on the state. The actor's source
is provided in the options under `actors.promises`:

```ts
// config
loading: {
  actors: {
    fetch: {
      then: { target: '/done', actions: 'onLoaded' },
      catch: { target: '/failed', actions: 'onFailed' },
      finally: ['onFinally'],
    },
  },
}

// types
actorsMap: type({ promises: { fetch: { then: 'number', catch: 'string' } } })

// options
actors: {
  promises: {
    fetch: ({ context }) => fetchUser(context.id),
  },
}
```

The source starts when the state is entered, after all `entry` actions have run, and
never blocks the machine while pending. On settlement the runtime sends the internal
`fetch::then` or `fetch::catch` event, applies the matching transition (its actions,
guards and target) and runs `finally` on both paths. Settlements that arrive after
the state has been left are ignored; re-entering the state restarts the source.

Every machine in the gallery uses this synchronous runtime because the pages are
local simulations. Reach for a promise actor when work must await the network. See
[Typing & contracts](/docs/typing) for the actors map and [Services](/docs/services)
for the interpreter lifecycle.

## Side effects belong at the edge

A good action is small and honest about what it touches:

- assign the result of a computation;
- delegate I/O to an injected client;
- notify a child, log, or emit a metric.

The machine config never imports that client. The page or application supplies the
implementation through options. This is what makes the same machine testable with a
fake client and runnable in a browser with the real one.

## Where to go next

- [Action helpers](/docs/assign) — one reference page per helper.
- [Time: `after` and `always`](/docs/time) — actions driven by time rather than
  events.
- [Services](/docs/services) — the lifecycle that runs these actions.
- [Vending machine](/docs/machines/vending) — payload-driven assignments and a
  delayed dispense.
- [Checkout](/docs/machines/checkout) — multi-action transitions and a receipt.
