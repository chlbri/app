---
title: 'Garage door'
summary:
  'Opening and closing are distinct states; an opposite command mid-travel reverses
  the door instead of toggling a boolean.'
group: machines
order: 7
machine: garage-door
tags:
  - direction
  - reversal
  - after
  - tags
---

## The idea

A garage door has four physical situations: closed, opening, open, closing. It does
not have an `isOpen` boolean and a `isMoving` boolean. It is in exactly one of those
four states, and the buttons mean different things depending on which one is active.

The interesting case is reversal: pressing **close** while the door is opening should
send it back down, not ignore the press and not finish opening first.

## The states

| State     | Meaning                 | What can happen next                           |
| --------- | ----------------------- | ---------------------------------------------- |
| `closed`  | Door fully down.        | `OPEN` → `opening`; `CLOSE` stays and messages |
| `opening` | Motor running upward.   | `after ARRIVE` → `opened`; `CLOSE` reverses    |
| `opened`  | Door fully up.          | `CLOSE` → `closing`; `OPEN` stays              |
| `closing` | Motor running downward. | `after ARRIVE` → `closed`; `OPEN` reverses     |

## The events

| Event   | Meaning                                |
| ------- | -------------------------------------- |
| `OPEN`  | Move up, or reverse a closing door.    |
| `CLOSE` | Move down, or reverse an opening door. |

## Flow: opening and closing

1. `closed` receives `OPEN`, enters `opening`, and writes a message.
2. `opening` arms `ARRIVE` (1.5 s).
3. When `ARRIVE` fires, `arrivedOpen` increments `opens` and enters `opened`.
4. `opened` receives `CLOSE`, enters `closing`, and arms `ARRIVE`.
5. When `ARRIVE` fires, `arrivedClosed` enters `closed`.

The door spends real time in the moving states, so the page can animate the travel
from the machine value rather than from a separate timer.

## Flow: reversal

- `CLOSE` while `opening` targets `closing` and runs `reverseDown`.
- `OPEN` while `closing` targets `opening` and runs `reverseUp`.

Because the target state changes, the old `ARRIVE` timer is cancelled and the new
state arms its own. The reversal is complete: direction, timer and message all change
together.

## Flow: idempotent commands

The machine treats a command in the same direction as a message, not a transition:

```ts
opening: {
  on: {
    OPEN: { actions: 'alreadyOpening' },
    CLOSE: { target: '/closing', actions: 'reverseDown' },
  },
},
```

`OPEN` while opening has no target, so it stays in `opening` and only updates the
message. The arrival timer is not restarted. This is the correct behavior for a user
who holds the button or double-clicks.

## Statechart mechanisms

### Direction is a state

`opening` and `closing` are not a `direction` string in context. They are states with
their own timers and their own reverse transitions. The page can render a distinct
animation for each without interpreting a sign.

### Reversal is a transition

A reversal is just a transition to the opposite moving state. The runtime cancels the
old timer and arms the new one automatically. There is no `clearTimeout` in the page
and no `wasOpening` flag to reset.

### Delayed arrival

`ARRIVE` is declared by both moving states with the same delay (1.5 s). The `actions`
differ: `arrivedOpen` increments the `opens` counter, `arrivedClosed` only writes a
message. The transition target decides which action runs.

### Tags describe motion

The moving states carry the `moving` tag and a direction tag (`up`, `down`); the
resting states carry `idle`. A component can show a motion indicator without
enumerating all four states.

## Try it on the live page

- Open the door and press close before it arrives: the door reverses mid-travel.
- Press open twice: the second press only updates the message; the arrival timer
  keeps its original deadline.
- Watch the `opens` counter: it increments only when the door actually reaches the
  open position.

## Read the code

- [Live page](/machines/garage-door)
- [Machine source](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/garage-door/garage-door.fsm.ts)
- Related concepts: [States](/docs/states), [`after`](/docs/time), [Tags](/docs/tags)
