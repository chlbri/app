---
title: 'Pomodoro'
summary:
  'A real countdown with twin states: every tick re-enters the phase, re-arms the
  timer and re-evaluates the phase guards.'
group: machines
order: 14
machine: pomodoro
tags:
  - twin-states
  - always
  - delayed-transitions
  - pause-state
---

## The idea

A pomodoro timer is a small clock with a large rule: **time is data in motion**.
`remaining` is context, but the phase — focus, short break, long break, paused — is a
state. Pausing is a state, not a boolean, because a paused focus block and a paused
break behave differently when resumed.

The machine is also the gallery's clearest example of a runtime subtlety: a delayed
transition that targets its own state is internal, so it does not re-arm the timer.
The fix is a pair of twin states per phase.

## The states

| State        | Meaning                                    |
| ------------ | ------------------------------------------ |
| `idle`       | Nothing is counting.                       |
| `focus`      | A focus block is counting down (25 ticks). |
| `checkFocus` | The twin that collects a focus tick.       |
| `shortBreak` | A short break is counting down (5 ticks).  |
| `checkShort` | The twin that collects a short-break tick. |
| `longBreak`  | A long break is counting down (15 ticks).  |
| `checkLong`  | The twin that collects a long-break tick.  |
| `paused`     | The current phase is held.                 |

## The events

| Event    | Meaning                                    |
| -------- | ------------------------------------------ |
| `START`  | Start a focus block.                       |
| `PAUSE`  | Hold the current counting phase.           |
| `RESUME` | Resume the phase stored in context.        |
| `SKIP`   | Skip the current phase and return to idle. |
| `RESET`  | Reset the whole timer.                     |

## Flow: start

1. `idle` receives `START` and enters `focus` with `setFocus`.
2. `setFocus` sets `remaining: 25`, `phase: 'focus'`, and writes a message.
3. Entering `focus` arms `TICK` (1 s) and evaluates `always`. No guard passes yet, so
   the machine stays in `focus`.

## Flow: one tick

This is the heart of the machine:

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

1. `TICK` fires after one second.
2. `decrement` lowers `remaining`.
3. The machine enters `checkFocus`.
4. `checkFocus` evaluates `always`:
   - if `longBreakDue`, enter `longBreak`;
   - else if `timeUp`, enter `shortBreak`;
   - otherwise target `/focus`.
5. Targeting `/focus` **re-enters** the phase, which re-arms `TICK` and re-evaluates
   the guards.

The public value only briefly reads `checkFocus`; the page never has to render it as
a separate user-facing phase.

## Flow: breaks

- `shortBreak` and `longBreak` follow the same twin pattern with `checkShort` and
  `checkLong`.
- When `timeUp` passes, they target `/focus` and run `setFocus` again.
- `longBreakDue` is:

```ts
guards: {
  longBreakDue: ({ context }) =>
    context.remaining <= 0 && (context.sessions + 1) % 4 === 0,
}
```

After four completed focus sessions, the break is long. The session counter lives in
context, but the break phase is a state.

## Flow: pause and resume

1. Any counting phase accepts `PAUSE` and enters `paused`. The action stores the
   phase name (`focus`, `short`, or `long`) and writes a message.
2. Entering `paused` cancels the pending `TICK` timer because the counting state was
   left.
3. `RESUME` has three guarded candidates: `phaseFocus`, `phaseShort`, `phaseLong`.
4. The matching candidate re-enters the corresponding phase and runs `resumed`.
5. Re-entry re-arms `TICK` and the countdown continues from `remaining`.

The remaining time is preserved in context. Pausing is not a reset.

## Flow: skip and reset

`SKIP` and `RESET` are declared at the root, so they work from any state:

- `SKIP` targets `idle`, sets `remaining: 0`, increments `sessions`, and writes a
  message.
- `RESET` targets `idle`, restores `remaining: 25`, clears `sessions` and
  `totalFocus`, and resets the phase.

Both transitions cancel any pending `TICK` because they leave the counting state.

## Statechart mechanisms

### Twin states

The twin state exists only to force an exit and re-entry of the counting phase. The
delayed transition must leave the state; a self-target would be internal, so the
timer would never be re-armed and `always` would never run again. `checkFocus`,
`checkShort` and `checkLong` are that necessary hop.

### `always` as a phase switch

The `always` arrays implement the decision at zero. They are evaluated on entry, once
per tick, because the twin re-enters the phase. The order matters: `longBreakDue`
implies `timeUp`, so it must be checked first.

### Pause is a state

`paused` is not a boolean. It has its own transitions, guards and message actions. A
paused focus block can be resumed to `focus`; a paused break resumes to its break
state. The phase is stored in context only to choose the resume target.

### Time as context

`remaining`, `sessions` and `totalFocus` are numbers in context. They drive guards
and display, but they do not create states. The phase itself is always a state.

## Try it on the live page

- Press `START` and watch the counter tick down one second at a time.
- Pause during focus, wait, and resume: the remaining time is preserved.
- Complete four focus sessions to see the long break.
- Press `SKIP` during a phase: the timer returns to idle and increments the session
  count.

## Read the code

- [Live page](/machines/pomodoro)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/pomodoro/-machine.ts)
- Related concepts: [The timer loop](/docs/flow-time),
  [Time: `after` and `always`](/docs/time), [Guards](/docs/guards)
