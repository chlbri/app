---
title: 'Elevator'
summary:
  'Direction is a state, calls retarget context, and arrivals are delayed transitions
  with a doors-open hold.'
group: machines
order: 5
machine: elevator
tags:
  - direction
  - guards
  - after
---

## The idea

An elevator does not have a speed variable with a sign. It is either moving up,
moving down, waiting with open doors, or idle. The direction is the state, so the
page never has to interpret `velocity > 0` into a UI and the machine never has to
reconcile two representations.

Calls are requests in context. A call from any state updates the target floor; the
guards decide whether that means going up, going down, or simply opening the doors.

## The states

| State         | Meaning                             | What can happen next                             |
| ------------- | ----------------------------------- | ------------------------------------------------ |
| `idle`        | Cabin parked, doors closed.         | `CALL` → `movingUp`, `movingDown` or `doorsOpen` |
| `movingUp`    | Cabin travelling to a higher floor. | `CALL` retargets; `after ARRIVE` → `doorsOpen`   |
| `movingDown`  | Cabin travelling to a lower floor.  | `CALL` retargets; `after ARRIVE` → `doorsOpen`   |
| `doorsOpen`   | Cabin arrived, doors open.          | `after HOLD` → `idle`; `CLOSE` → `idle`; `CALL`  |
| `maintenance` | Emergency stop.                     | `RESET` → `idle`                                 |

## The events

| Event       | Payload  | Meaning                           |
| ----------- | -------- | --------------------------------- |
| `CALL`      | `number` | Request a floor.                  |
| `CLOSE`     | none     | Close the doors and go idle.      |
| `EMERGENCY` | none     | Stop the cabin in maintenance.    |
| `RESET`     | none     | Restore service from maintenance. |

## Flow: a call from idle

1. The visitor calls floor 4 while the cabin is at floor 0.
2. `CALL` is declared as three candidates: `above`, `below`, then the same-floor
   fallback.
3. `above` passes and targets `movingUp`; `setTarget` stores floor 4.
4. The `movingUp` state arms `ARRIVE` (1.4 s).
5. When `ARRIVE` fires, `arrive` sets `floor` to the target, increments `trips`, and
   the machine enters `doorsOpen`.
6. `doorsOpen` arms `HOLD` (2.5 s). When it expires, the cabin returns to `idle`.

## Flow: retargeting mid-flight

`CALL` is also declared by `movingUp` and `movingDown`, with an action but no target:

```ts
movingUp: {
  on: {
    CALL: { actions: 'setTarget' },
    EMERGENCY: { target: '/maintenance', actions: 'stopEmergency' },
  },
},
```

That is an internal transition. The target floor changes, but the cabin does not exit
`movingUp`, so the already-armed `ARRIVE` timer keeps running. The cabin arrives at
the new target after the original delay. A real elevator might re-estimate the travel
time; this machine keeps the timing simple and makes the context update explicit.

## Flow: doors open

- `CLOSE` exits `doorsOpen` immediately and returns to `idle`.
- `HOLD` does the same after 2.5 seconds.
- `CALL` from `doorsOpen` uses the same `above` / `below` guards. A call to a higher
  floor enters `movingUp` directly, without passing through `idle`.
- `EMERGENCY` from `doorsOpen` enters `maintenance`.

## Flow: emergency

1. `EMERGENCY` is declared by the moving states and by `doorsOpen`.
2. It targets `maintenance` and writes a message.
3. `maintenance` has no movement transitions. Only `RESET` can leave it.
4. `reset` sets the target back to the current floor and returns to `idle`.

The emergency state is structurally safe: there is no `CALL` transition to ignore,
because the event is not declared.

## Statechart mechanisms

### Direction is not a sign

`movingUp` and `movingDown` are distinct states. Their tags (`moving`, `up`,
`moving`, `down`) let the page style the cabin without reading a number. Guards read
the target and current floor only when a call arrives.

### Ordered guards

The `CALL` candidates read:

```ts
guards: {
  above: { CALL: ({ context, payload }) => payload > context.floor },
  below: { CALL: ({ context, payload }) => payload < context.floor },
}
```

The same-floor case is the unguarded fallback. This is a compact expression of the
three possible directions.

### Internal retargeting

A call while moving updates `target` in place. Because the transition has no target
state, it does not reset the arrival timer. This is a deliberate trade-off documented
on the page; changing it would mean targeting `movingUp` explicitly and accepting the
timer reset semantics.

### Delays define travel and dwell

`ARRIVE` models travel time; `HOLD` models the door dwell. Both are named delays in
options, so the page can show the cabin phase without owning a single timer.

## Try it on the live page

- Call a higher floor and watch the cabin enter `movingUp`, then `doorsOpen`, then
  `idle`.
- Call another floor while moving: the target changes but the cabin stays in the same
  direction state.
- Call the current floor and watch the doors open without a movement phase.
- Trigger `EMERGENCY` and confirm only `RESET` restores service.

## Read the code

- [Live page](/machines/elevator)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/elevator/-machine.ts)
- Related concepts: [Guards](/docs/guards), [`after`](/docs/time),
  [States](/docs/states)
