---
title: 'Rocket launch'
summary:
  'A countdown activity decrements context, a guarded preflight and a delayed
  ignition make time part of the launch sequence.'
group: machines
order: 11
machine: rocket
tags:
  - activities
  - after
  - guards
  - countdown
---

## The idea

A launch sequence is a countdown that owns the machine. The T-minus number is
context, but the fact that the vehicle is counting down is a state. The sequence has
a clear order: grounded, preflight, countdown, launched, orbit — or aborted.

The machine uses two different time tools:

- an **activity** ticks the countdown, decrementing context every 850 ms;
- a **delayed transition** fires ignition after the countdown duration.

## The states

| State       | Meaning                                   | What can happen next                             |
| ----------- | ----------------------------------------- | ------------------------------------------------ |
| `grounded`  | On the pad, inert.                        | `PREFLIGHT` if ready; `RESET` stays grounded     |
| `preflight` | Checklist running.                        | `after READY` → `countdown`; `LAUNCH`; `ABORT`   |
| `countdown` | T-minus sequence running.                 | `after LAUNCH` → `launched`; `ABORT` → `aborted` |
| `launched`  | Ignition; the vehicle is leaving the pad. | `after SEPARATE` → `orbit`; `SEPARATE` → `orbit` |
| `orbit`     | Stage separation complete.                | `after READY` → `grounded`; `RESET` → `grounded` |
| `aborted`   | Launch aborted before ignition.           | `RESET` → `grounded`                             |

## The events

| Event       | Meaning                                           |
| ----------- | ------------------------------------------------- |
| `PREFLIGHT` | Start the checklist if the vehicle is ready.      |
| `LAUNCH`    | Skip the preflight delay and start the countdown. |
| `ABORT`     | Abort before ignition.                            |
| `SEPARATE`  | Separate the stage manually.                      |
| `RESET`     | Return to the pad and reset context.              |

## Flow: preflight

1. `grounded` receives `PREFLIGHT`.
2. The `readyToLaunch` guard requires `countdown <= 0` and `fuel >= 30`.
3. On success, `prepare` writes a message and the machine enters `preflight`.
4. `preflight` arms `READY` (1.5 s). When it fires, `arm` sets `countdown` to 10 and
   enters `countdown`.
5. `LAUNCH` can also enter `countdown` immediately and run `arm`; it is an explicit
   shortcut for the demo.

If the guard fails, `PREFLIGHT` is not declared by another candidate, so the event is
ignored. The vehicle does not leave the pad.

## Flow: countdown

`countdown` declares an activity:

```ts
countdown: {
  activities: { TICK: 'decrement' },
  after: { LAUNCH: { target: '/launched', actions: 'ignite' } },
  on: { ABORT: { target: '/aborted', actions: 'abort' } },
},
```

- The activity runs `decrement` every 850 ms, lowering `context.countdown`.
- The delayed transition `LAUNCH` is armed for `TICK * 11` (9.35 s), which is enough
  for ten ticks plus one.
- `ignite` subtracts the fuel consumption and enters `launched`.
- `ABORT` exits the state, which cancels the activity and the pending `LAUNCH`.

The activity is the right tool here because the countdown is a pure repeated tick. It
does not need to re-evaluate an `always` guard on every pass.

## Flow: launch and orbit

1. When `LAUNCH` fires, `ignite` consumes 30 fuel points and writes a message.
2. `launched` arms `SEPARATE` (3.4 s). The page can also send `SEPARATE` manually.
3. `stage` writes the orbit message and the machine enters `orbit`.
4. `orbit` is tagged `done` and `flying`; it automatically returns to `grounded`
   after 1.5 s through `after READY`. `RESET` is also available for an immediate
   return.

The automatic return makes the page a loop: the whole sequence can be replayed
without a manual reset.

## Flow: abort

`ABORT` is declared by `preflight` and `countdown`. In both cases it targets
`aborted` and writes a message. Leaving `countdown` cancels the activity and the
ignition timer. `RESET` returns to `grounded` and restores `fuel: 100` and
`countdown: 0`.

After ignition, `ABORT` is no longer declared. The transition map expresses the
policy: abort is only possible before launch.

## Statechart mechanisms

### Activities versus delayed transitions

The activity repeats a tick; the delayed transition ends the phase. Neither is a page
timer. The activity is driven by the `TICK` delay in options, and the ignition delay
is computed from the same base.

### A guard on the entry event

`readyToLaunch` runs before the machine enters `preflight`. It reads `countdown` and
`fuel` from context. A vehicle with insufficient fuel cannot start the sequence, and
the rule is visible in the config.

### Delays composed from other delays

The machine derives `LAUNCH` and `SEPARATE` from `_legacy.delays.TICK`:

```ts
.provideOptions((_, { _legacy }) => ({
  delays: {
    LAUNCH: _legacy.delays.TICK * 11,
    SEPARATE: _legacy.delays.TICK * 4,
  },
}));
```

This keeps the sequence timing in one place. If the tick changes, the derived delays
follow.

### Tags across phases

`ground`, `busy`, `countdown`, `flying` and `done` describe the phase without listing
every state. The page can color the console from the tags.

## Try it on the live page

- Press `PREFLIGHT` and watch the T-minus counter decrement every 850 ms.
- Press `ABORT` during the countdown: the activity stops and the vehicle returns to
  the pad after `RESET`.
- Press `LAUNCH` directly from `preflight` to skip the checklist delay.
- After orbit, wait 1.5 s or press `RESET` to run the sequence again.

## Read the code

- [Live page](/machines/rocket)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/rocket/-machine.ts)
- Related concepts: [Time: `after` and `always`](/docs/time),
  [The timer loop](/docs/flow-time), [Guards](/docs/guards)
