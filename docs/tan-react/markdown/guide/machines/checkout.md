---
title: 'Checkout'
summary:
  'A funnel with no skippable holes: guarded steps, a processing race, a receipt and
  a global reset.'
group: machines
order: 9
machine: checkout
tags:
  - funnel
  - guards
  - after
  - root-transitions
---

## The idea

A checkout is a sequence where every step depends on the previous one. The cart
cannot ship while empty, payment cannot be skipped, and processing must end in
exactly one of two outcomes. Modeling each step as a state makes the sequence
explicit; a guard makes the empty-cart rule structural.

## The states

| State        | Meaning                          | What can happen next                           |
| ------------ | -------------------------------- | ---------------------------------------------- |
| `cart`       | Editing the basket.              | `ADD`; `NEXT` if `hasItems` → `shipping`       |
| `shipping`   | Entering delivery information.   | `NEXT` → `payment`; `BACK` → `cart`            |
| `payment`    | Entering payment information.    | `PAY` → `processing`; `BACK` → `shipping`      |
| `processing` | Waiting for the payment outcome. | `after APPROVE` → `success`; `FAIL` → `failed` |
| `success`    | The order was accepted.          | `RETRY` → `cart` (new basket)                  |
| `failed`     | The payment was declined.        | `RETRY` → `processing`; `BACK` → `payment`     |

## The events

| Event   | Payload  | Meaning                                 |
| ------- | -------- | --------------------------------------- |
| `ADD`   | `number` | Add an item with a price.               |
| `NEXT`  | none     | Move forward in the funnel.             |
| `BACK`  | none     | Move one step back.                     |
| `PAY`   | none     | Start payment processing.               |
| `FAIL`  | none     | The payment provider declined.          |
| `RETRY` | none     | Retry processing or start a new basket. |
| `RESET` | none     | Return to an empty cart from any state. |

## Flow: filling the cart

1. `cart` accepts `ADD` with a price.
2. Three actions run in order: `addCount` increments `items`, `addTotal` adds the
   payload to `total`, and `addMessage` writes a message using the new count.
3. `NEXT` is guarded by `hasItems`. An empty cart stays in `cart` because the guard
   fails and no candidate matches.
4. A non-empty cart enters `shipping`.

## Flow: the funnel

- `shipping` → `NEXT` → `payment`; `BACK` → `cart`.
- `payment` → `PAY` → `processing`; `BACK` → `shipping`.
- `processing` has no `NEXT`, `BACK` or `PAY`. Its only declared outcomes are the
  delayed `APPROVE` and the external `FAIL`.

The order is enforced by the transition map, not by disabling buttons alone. A
component cannot reach `payment` from `cart` because the state simply does not
declare that move.

## Flow: processing

1. `PAY` enters `processing` and arms `APPROVE` (1.6 s).
2. If the timer fires first, `confirm` writes a receipt built from `total` and
   `items`, and the machine enters `success`.
3. If `FAIL` arrives first, `decline` writes a message and the machine enters
   `failed`. Leaving `processing` cancels the pending `APPROVE`.
4. In `failed`, `RETRY` returns to `processing` and re-arms the timer; `BACK` returns
   to `payment` so the visitor can edit the payment information.

This is the same race pattern as the [network handshake](/docs/machines/network):
whichever outcome arrives first wins, and the loser is cancelled.

## Flow: reset from anywhere

`RESET` is declared at the root of the machine:

```ts
{
  initial: 'cart',
  on: { RESET: { target: '/cart', actions: 'reset' } },
  states: { /* … */ },
}
```

It is available in every state, including `processing`. The `reset` action returns a
fresh context object, so the receipt, count and total are cleared together. Root
transitions are a compact way to express a global escape hatch.

## Statechart mechanisms

### A guard, not a hidden rule

`hasItems` is a named guard:

```ts
guards: {
  hasItems: ({ context }) => context.items > 0;
}
```

The empty-cart rule is visible in the config and testable in isolation. The page does
not need to know it to render the funnel; it may disable `NEXT` as a courtesy, but
the guard is the authority.

### A root transition

`RESET` lives above the states because it applies to all of them. In a machine this
small, it saves repeating the transition six times.

### Delayed outcome

`processing` waits on `after APPROVE`, not on a page timer. The state owns the
deadline, and leaving the state cancels it. A failed payment cannot later receive an
approval from a stale timer.

### Context as a receipt

`receipt` is derived in `confirm` from the current context:

```ts
receipt: `ORDER-${String(context.total).padStart(5, '0')} · ${context.items} item(s) · ${context.total} €`;
```

The receipt is context, not a state. Two successful orders with different totals
share the same `success` state.

## Try it on the live page

- Press `NEXT` with an empty cart: nothing advances.
- Add items, then walk the funnel forward and backward.
- Pay and let the approval timer fire to see the receipt.
- Pay again but press `FAIL` before the timer: the machine enters `failed` and the
  approval is cancelled.
- Press `RESET` from any step and confirm the basket is empty.

## Read the code

- [Live page](/machines/checkout)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/checkout/-machine.ts)
- Related concepts: [Guards](/docs/guards), [`after`](/docs/time),
  [Events & transitions](/docs/transitions)
