---
title: 'Time: after and always'
summary:
  'Delayed transitions, named delays, eventless settling, the internal
  self-transition rule and twin states.'
group: concepts
order: 6
tags:
  - time
  - after
  - always
---

## Time can move the machine

Not every transition is triggered by a click. Some are triggered by the clock:

```ts
loading: {
  tags: ['busy'],
  after: {
    TIMEOUT: { target: '/error', actions: 'timeout' },
  },
},
```

`TIMEOUT` is not an event sent by the page. It is a **delay name**. When `loading` is
entered, the runtime arms a timer using the delay registered in `options.delays`:

```ts
delays: {
  TIMEOUT: 2_800,
}
```

When the timer elapses, the transition fires. When the state is exited before the
timer elapses, the timer is cancelled.

## Delays can depend on state

A delay can be a function of the current context:

```ts
delays: {
  RETRY: ({ context }) => Math.min(1_000 * 2 ** context.attempts, 30_000),
}
```

The function is evaluated when the state is entered. This is how a machine models
backoff, a track length, or a phase duration read from context:

```ts
// Media player: each track arms TRACK_END with its own duration.
delays: {
  TRACK_END: ({ context }) => trackAt(context.track).duration * 1_000,
}
```

The delay is not a fixed property of the transition. It is a function of the state at
entry time.

## `always` settles immediately

An `always` transition is evaluated when a state is entered, before any event is
processed:

```ts
gate: {
  always: [
    { guards: 'isAdmin', target: '/admin' },
    { guards: 'isLoggedIn', target: '/dashboard' },
    '/login',
  ],
},
```

`always` is a router: a state that should never remain active once its conditions are
known. The candidates follow the same first-passing-wins rule as `on` and `after`.

`always` is evaluated **on entry**, not continuously. It is not a watcher and does
not poll context. If a value changes later, the machine must enter the state again —
or receive an event — before the gate is reconsidered.

## The internal self-transition rule

This is the most important runtime detail in the whole time model:

> A transition that targets its own state is **internal**. The state is not
> re-entered, its `entry` actions do not run again, its `after` timer is **not
> re-armed**, and its `always` is not re-evaluated.

That behavior is correct for a governor — a transition that updates a value and stays
put. It is wrong for a ticking clock, where every tick must re-arm the next tick.

Consider a naive pomodoro:

```ts
// This fires once, then stalls.
focus: {
  after: { TICK: { target: '/focus', actions: 'decrement' } },
  always: [{ guards: 'timeUp', target: '/shortBreak' }],
}
```

The first `TICK` decrements `remaining` and targets `focus` again. Because that is an
internal self-transition, no new timer is armed and `always` is not evaluated again.
The countdown stops after one second.

## Twin states

The solution is a pair of states: one schedules the tick, the other collects it and
immediately returns. The return re-enters the phase, which re-arms the timer and
re-runs the guards.

```ts
focus: {
  after: { TICK: { target: '/checkFocus', actions: 'decrement' } },
  always: [
    { guards: 'longBreakDue', target: '/longBreak', actions: 'completeForLong' },
    { guards: 'timeUp', target: '/shortBreak', actions: 'completeForShort' },
  ],
},
checkFocus: {
  always: [
    { guards: 'longBreakDue', target: '/longBreak', actions: 'completeForLong' },
    { guards: 'timeUp', target: '/shortBreak', actions: 'completeForShort' },
    '/focus',
  ],
},
```

The public value alternates so briefly between `focus` and `checkFocus` that the page
never needs to care. What matters is that `focus` is **re-entered** on every tick.

The media player uses the same pattern with `playing → advancing → playing`: the
`advancing` state exists only to re-enter `playing`, which arms `TRACK_END` for the
newly selected track.

## Activities: repeating work

An activity is not a delayed transition. It is repeatable work bound to a state's
lifetime:

```ts
countdown: {
  activities: { TICK: 'decrement' },
  after: { LAUNCH: { target: '/launched', actions: 'ignite' } },
},
```

The action runs on every pass of the activity. The interval is driven by the delay of
the same name. Unlike a self-transition, an activity does not re-evaluate `always`,
so it is the right tool for a pure tick (decrement a counter, poll a source) and the
wrong tool for a phase switch that must be re-evaluated every pass.

The [rocket](/docs/machines/rocket) uses an activity for the T-minus counter and a
separate delayed transition for ignition.

## Multiple delayed transitions

When a state declares several `after` transitions, the runtime evaluates them by
delay. The shortest delay whose guard passes wins. This makes it possible to model
"fast path if ready, slow fallback otherwise" in one state:

```ts
waiting: {
  after: {
    FAST: { guards: 'isReady', target: '/done' },
    SLOW: { target: '/timeout' },
  },
},
```

As with `on`, the guard decides whether a timer's transition is eligible when it
fires. A timer whose guard fails does not move the machine.

## Leave, and the timer is gone

Leaving a state cancels every timer and activity it owns. This is why a handshake can
race an event against a timeout:

```ts
connecting: {
  after: { TIMEOUT: { target: '/error', actions: 'timeout' } },
  on: { SUCCESS: { target: '/online', actions: 'online' } },
},
```

If `SUCCESS` arrives first, the machine enters `online`, and the pending `TIMEOUT` is
cancelled. The [network handshake](/docs/machines/network) walkthrough traces both
outcomes.

## Where to go next

- [Hierarchy & nested states](/docs/hierarchy) — how entry/exit cascades through
  parents.
- [The timer loop](/docs/flow-time) — the same rules as a step-by-step flow.
- [Pomodoro](/docs/machines/pomodoro) — twin states and a real countdown.
- [Media player](/docs/machines/media-player) — dynamic delays and `always`.
