---
title: 'Order fulfilment'
summary:
  'Progress is a chain of states: each warehouse step exists only after the previous
  one, and time can advance it too.'
group: machines
order: 13
machine: order
tags:
  - pipeline
  - after
  - context
---

## The idea

Order fulfilment is a pipeline, and a pipeline is a chain of states. A parcel cannot
be shipped before it is packed, and it cannot be packed before it is picked. The
machine makes each step a state with exactly two ways forward: a manual `ADVANCE` and
an automatic delayed transition.

There is no `progress: number` that can disagree with the packing line. The state is
the progress.

## The states

| State       | Meaning                                 | What can happen next                             |
| ----------- | --------------------------------------- | ------------------------------------------------ |
| `placed`    | The order exists; waiting for a picker. | `after PICK` → `picking`; `ADVANCE` → `picking`  |
| `picking`   | A picker is collecting the item.        | `after PACK` → `packed`; `ADVANCE`; `BACK`       |
| `packed`    | The item is packed and labelled.        | `after SHIP` → `shipped`; `ADVANCE`; `BACK`      |
| `shipped`   | Handed to the carrier.                  | `after DELIVER` → `delivered`; `ADVANCE`; `BACK` |
| `delivered` | Terminal state.                         | `RETURN` → `placed`                              |

## The events

| Event     | Meaning                                 |
| --------- | --------------------------------------- |
| `ADVANCE` | Move to the next step immediately.      |
| `BACK`    | Move one step back for a quality check. |
| `RETURN`  | Start a new order after delivery.       |
| `RESET`   | Return to `placed` from any state.      |

## Flow: the automatic pipeline

1. `placed` arms `PICK` (1.2 s). When it fires, `pick` increments `moves` and enters
   `picking`.
2. `picking` arms `PACK` (1.7 s) → `packed`.
3. `packed` arms `SHIP` (2 s) → `shipped`.
4. `shipped` arms `DELIVER` (2.4 s) → `delivered`.

If nobody presses anything, the order still moves through the warehouse. The timers
belong to the states, and each is cancelled when its state is left.

## Flow: manual progression

`ADVANCE` targets the same next state as the delayed transition and runs the same
action. It is a demo shortcut, not a second path with different semantics. Because
the target is the same, the old timer is cancelled and the next state arms its own.

`BACK` is declared from `picking`, `packed` and `shipped`, and moves exactly one step
back. `placed` and `delivered` do not declare it; the chain has a clear start and
end.

## Flow: delivery and a new order

1. `delivered` is tagged `done`. It has no outgoing automatic transition.
2. `RETURN` targets `placed`, runs `returned`, and resets `moves` to 0.
3. `RESET` is declared at the root, so it can return to `placed` from any state and
   clear the move counter.

The two transitions are different intents: `RETURN` closes a completed order, `RESET`
cancels the current one.

## Statechart mechanisms

### Pipeline states

Each warehouse phase is a state with its own timer, action and tags (`warehouse`,
`transit`, `waiting`, `busy`, `done`). The sequence is visible in the config without
a flowchart.

### Time and intent share targets

The automatic transition and the manual `ADVANCE` both target the next state. This is
a useful pattern: the machine defines the next step once, and two triggers can reach
it. The target state's entry/timer behavior is identical either way.

### Context for metrics

`moves` counts every transition (including back-steps) and `orderId` identifies the
order. Neither changes which states are legal, so both are context.

### A root reset

`RESET` is declared at the root because it applies to the whole pipeline. It is the
escape hatch for a cancelled or test order.

## Try it on the live page

- Let the order run automatically and watch each phase advance after its delay.
- Press `ADVANCE` to skip a delay; the next phase arms its own timer.
- Press `BACK` to move one step back, then advance again.
- After delivery, press `RETURN` to start a fresh order with `moves` reset.

## Read the code

- [Live page](/machines/order)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/order/-machine.ts)
- Related concepts: [`after`](/docs/time), [States](/docs/states),
  [The timer flow](/docs/flow-time)
