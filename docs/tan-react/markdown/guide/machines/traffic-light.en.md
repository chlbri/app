---
title: 'Traffic light'
summary:
  'A four-phase intersection where the clock owns the state and the emergency branch
  is just another declared path.'
group: machines
order: 1
machine: traffic-light
tags:
  - after
  - tags
  - emergency
---

## The idea

A traffic light is the cleanest possible demonstration of a timed state machine.
There is no user intent to interpret and no data to accumulate: there are four legal
phases, one right of way, and a clock that advances the cycle. The light is not "red
plus a timer"; it **is** `red`, and the timer belongs to the state.

The page adds an emergency branch. The important part is not the blinking itself — it
is that the branch is declared as states, not as a boolean that the normal cycle has
to remember to ignore.

## The states

| State         | Meaning                    | What can happen next                             |
| ------------- | -------------------------- | ------------------------------------------------ |
| `red`         | Stop.                      | `after CYCLE` → `redAmber`; `NEXT`; `EMERGENCY`  |
| `redAmber`    | Stop, prepare to go.       | `after CYCLE` → `green`; `NEXT`; `EMERGENCY`     |
| `green`       | Go.                        | `after CYCLE` → `amber`; `NEXT`; `EMERGENCY`     |
| `amber`       | Clear the intersection.    | `after CYCLE` → `red`; `NEXT`; `EMERGENCY`       |
| `flashingOn`  | Emergency, amber lamp on.  | `after BLINK` → `flashingOff`; `RECOVER`; `NEXT` |
| `flashingOff` | Emergency, amber lamp off. | `after BLINK` → `flashingOn`; `RECOVER`; `NEXT`  |

`NEXT` and the automatic clock target the same next phase. The difference is who
triggered the move: the demo button or the timer.

## The events

| Event       | Payload | Meaning                                          |
| ----------- | ------- | ------------------------------------------------ |
| `NEXT`      | none    | Force the next phase and count a manual switch.  |
| `EMERGENCY` | none    | Divert any timed phase into the blinking branch. |
| `RECOVER`   | none    | Leave the blinking branch and restart at `red`.  |

## Flow: the automatic cycle

1. The service starts in `red` and arms the `CYCLE` timer (3.2 s).
2. When `CYCLE` fires, the machine enters `redAmber` and arms a fresh `CYCLE`.
3. `green` follows, then `amber`, then `red`.
4. Every timer is owned by the state that declared it. Leaving a state cancels its
   pending timer, so a manual `NEXT` cannot leave a stale cycle behind.

The loop is entirely time-driven. If nobody presses anything, the intersection keeps
working.

## Flow: emergency

1. `EMERGENCY` is declared by all four timed states. It enters `flashingOn` and
   increments `emergencies`.
2. `flashingOn` and `flashingOff` alternate through `after BLINK` (650 ms).
3. The normal `CYCLE` is gone: it belonged to the timed states. The blinking states
   own their own timers.
4. `RECOVER` (or `NEXT`) enters `red`, and the normal cycle starts again.
5. The emergency counter remains in context, so the page can show how many times the
   branch was used.

## Statechart mechanisms

### `after` owns the rhythm

Each timed state declares exactly one delayed transition to the next phase. The delay
is a named value in `options.delays`:

```ts
delays: { CYCLE: 3_200, BLINK: 650 },
```

There is no global interval and no `setInterval` in the page. The timer is armed on
entry and cancelled on exit.

### Tags describe right of way

The states carry `stop`, `go`, `caution`, `timed` and `emergency` tags. A component
can ask "are we in a stop phase?" without listing `red`, `redAmber` and the emergency
states:

```tsx
const stopping = hooks.state({
  selector: snapshot => snapshot.tags.includes('stop'),
});
```

### A branch is not a boolean

The emergency mode is two states, not an `isEmergency` flag guarded by every normal
transition. While the machine is in `flashingOn` or `flashingOff`, the normal `CYCLE`
transition does not exist. There is nothing to ignore and no way to accidentally
advance the normal cycle during an emergency.

### Counters live in context

`switches` and `emergencies` are context fields updated by `assign`. They do not
change which transitions are legal, so they are not states. The page can render them
without giving the machine a second source of truth.

## Try it on the live page

- Watch the first cycle without touching anything: the clock advances it.
- Press **NEXT PHASE** to jump one step; the `switches` counter increments.
- Press **EMERGENCY** from any phase and watch the amber lamp alternate.
- Press **RECOVER** to return to `red` with the automatic cycle restored.

The `Machine config` accordion at the top of the page shows the exact JSON the
interpreter is running.

## Read the code

- [Live page](/machines/traffic-light)
- [Machine source](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/traffic-light/traffic-light.fsm.ts)
- Related concepts: [`after`](/docs/time), [Tags](/docs/tags), [States](/docs/states)
