---
title: 'The timer loop'
summary:
  'How delays are armed, fired, cancelled and re-armed — including the
  self-transition pitfall and the twin-state pattern.'
group: flows
order: 3
tags:
  - flow
  - time
  - after
---

## Time is part of the transition model

A delayed transition is not a background job. It is a transition with a trigger the
page does not send. The runtime owns the timer, and the timer's lifetime is exactly
the state's lifetime.

## Entering a state arms its timers

When a state is entered, the runtime inspects its `after` map:

```ts
loading: {
  after: {
    TIMEOUT: { target: '/error', actions: 'timeout' },
  },
},
```

It resolves the delay named `TIMEOUT` from `options.delays`, creates a timer, and
moves on. The state is now active **and** timed. Nothing else needs to be started by
the page.

If the state declares several `after` transitions, the runtime evaluates them by
delay. The shortest delay whose guard passes wins.

## Firing a timer

When the timer elapses, the runtime treats it like an internal event:

1. select the delayed transition;
2. run its actions;
3. exit the current path and enter the target;
4. settle `always`;
5. notify subscribers.

The page does not poll. It only renders the new snapshot when it arrives.

## Leaving a state cancels its timers

This is the guarantee that makes time safe:

```ts
connecting: {
  after: { TIMEOUT: { target: '/error' } },
  on: { SUCCESS: { target: '/online' } },
},
```

If `SUCCESS` arrives before the timer, the machine exits `connecting`, and the
pending `TIMEOUT` is cancelled. It cannot fire later and move the machine back to
`error`.

The same rule applies to compound states: leaving a parent cancels the timers of its
active children. A cancelled brew does not leave a ghost extraction timer.

## The self-transition pitfall

A ticking clock is tempting to write like this:

```ts
countdown: {
  after: { TICK: { target: '/countdown', actions: 'decrement' } },
},
```

The first tick fires, decrements, and targets `countdown` again. In this runtime, a
transition that targets its own state is **internal**: the state is not re-entered,
so the next `TICK` is never armed. The clock stops after one tick.

This is not a bug; it is the same rule that lets an internal transition update
context without running entry actions. The runtime cannot know whether you meant
"update and stay" or "restart the timer". It chooses the first, consistently.

## The twin-state loop

To get a repeating tick, move the machine out of the phase and immediately back:

```text
focus ──(TICK)──▶ checkFocus ──(always)──▶ focus
  ▲                                            │
  └────────────────────────────────────────────┘
```

```ts
focus: {
  after: { TICK: { target: '/checkFocus', actions: 'decrement' } },
  always: [
    { guards: 'timeUp', target: '/shortBreak', actions: 'complete' },
  ],
},
checkFocus: {
  always: [
    { guards: 'timeUp', target: '/shortBreak', actions: 'complete' },
    '/focus',
  ],
},
```

Each pass exits `focus` and re-enters it, which re-arms `TICK` and re-evaluates
`always`. The public value returns to `focus` so quickly that the page never needs to
render `checkFocus` as a separate phase.

The [pomodoro](/docs/machines/pomodoro) uses this for focus, short break and long
break. The [media player](/docs/machines/media-player) uses the same pattern for
track advancement: `playing → advancing → playing`.

## Activities are a different tool

An activity repeats work on an interval without re-entering the state:

```ts
countdown: {
  activities: { TICK: 'decrement' },
  after: { LAUNCH: { target: '/launched', actions: 'ignite' } },
},
```

The action runs on every pass, but `always` is **not** re-evaluated. Use an activity
for a pure tick — decrementing a counter, polling a source — and twin states when the
phase decision itself must be reconsidered on every pass.

The [rocket](/docs/machines/rocket) uses an activity for the T-minus counter and a
separate delayed transition for ignition.

## `always` is evaluated on entry

`always` is not a watcher. It runs:

- after entering a state;
- after a transition settles;
- but not continuously while the state remains active.

If a value changes while the state is active, the machine must receive an event or
re-enter the state before the `always` guards are reconsidered. Twin states are one
way to force that re-entry.

## A complete timer trace

```text
start()
  └─ enter `focus`
       ├─ run entry actions
       ├─ arm TICK (1 s)
       └─ evaluate always (not time up)

1 s later
  └─ TICK fires
       ├─ run decrement
       ├─ exit `focus`
       ├─ enter `checkFocus`
       ├─ evaluate always
       │    ├─ time up → break
       │    └─ not yet → target `/focus`
       └─ enter `focus`
            ├─ arm TICK again
            └─ evaluate always
```

Every second is a fresh entry, a fresh timer and a fresh guard evaluation. The loop
continues until the guard sends it to a break.

## Where to go next

- [Time: `after` and `always`](/docs/time) — the concept reference.
- [Pomodoro](/docs/machines/pomodoro) — the twin-state countdown in full.
- [Network handshake](/docs/machines/network) — a race between an event and a
  timeout.
- [Rocket launch](/docs/machines/rocket) — activities alongside delayed transitions.
