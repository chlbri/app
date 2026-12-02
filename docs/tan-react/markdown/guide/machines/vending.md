---
title: 'Vending machine'
summary:
  'Credit accumulates in context, a guard decides the purchase, and the dispense is a
  real delayed transition.'
group: machines
order: 2
machine: vending
tags:
  - payloads
  - guards
  - assign
  - after
---

## The idea

A vending machine is a small economy. Money enters, a product is chosen, a price is
checked, and something physical happens after a delay. The design rule is simple:

> Money is context. Purchase is a path.

`credit` is a number in context because it does not change which transitions are
legal. The fact that a selection is allowed is decided by a guard. The dispensing
phase is a state because it is a real period of time during which the machine is
busy.

## The states

| State        | Meaning                                     | What can happen next                         |
| ------------ | ------------------------------------------- | -------------------------------------------- |
| `idle`       | No credit yet.                              | `INSERT` → `credited`                        |
| `credited`   | Credit available; another coin or a choice. | `INSERT` (stay); `SELECT`; `CANCEL` → `idle` |
| `dispensing` | The drop is in progress.                    | `after DROP` → `credited`                    |
| `error`      | The selection did not pass the price guard. | `ACK` → `credited`; `CANCEL` → `idle`        |

`dispensing` returns to `credited`, not to `idle`: after a purchase the remaining
credit is still available for another selection.

## The events

| Event    | Payload                           | Meaning                                   |
| -------- | --------------------------------- | ----------------------------------------- |
| `INSERT` | `number`                          | Add coins to the current credit.          |
| `SELECT` | `{ name: string; price: number }` | Try to buy a product at a price.          |
| `CANCEL` | none                              | Refund and return to `idle`.              |
| `ACK`    | none                              | Acknowledge an error and keep the credit. |

## Flow: adding credit

1. From `idle`, `INSERT` targets `credited` and runs `credit`.
2. In `credited`, `INSERT` has no target. It is an internal transition: the machine
   stays in `credited` and adds the new coins.
3. The `credited` state is tagged `waiting` and `paid`, so the page can style it
   without reading the exact state name.

## Flow: a successful purchase

1. The page sends `SELECT` with a product name and price.
2. The first candidate checks `canAfford`: `context.credit >= payload.price`.
3. If it passes, `choose` stores the product name and `charge` subtracts the price.
4. The machine enters `dispensing` and arms `DROP` (1.3 s).
5. When `DROP` fires, `deliver` increments `purchases`, clears `product`, writes a
   message, and returns to `credited`.

The page can render the drop as a real phase because the machine really is in
`dispensing` for 1.3 seconds.

## Flow: a rejected purchase

1. `SELECT` with an insufficient price fails `canAfford`.
2. The unguarded fallback is selected: the machine enters `error` and runs
   `insufficient`.
3. The credit is **not** changed. `ACK` returns to `credited`, so the visitor can
   pick a cheaper item or add coins.
4. `CANCEL` from `error` refunds and returns to `idle`.

## Statechart mechanisms

### Payload events

`INSERT` and `SELECT` both carry payloads. The `eventsMap` schema types them:

```ts
eventsMap: type({ INSERT: 'number', SELECT: { name: 'string', price: 'number' } });
```

The action map narrows the payload for the matching event:

```ts
charge: assign('credit', {
  SELECT: ({ context, payload }) => context.credit - payload.price,
}),
```

### Guards decide, actions record

`canAfford` is pure: it reads `credit` and the payload and returns a boolean. The
actual subtraction happens in `charge`, after the guard has selected the candidate.
The error path cannot half-charge, because `charge` is not part of the fallback.

### Internal transitions accumulate

`INSERT` inside `credited` has no `target`. It updates context without leaving the
state. That is exactly what "add another coin" means: the credit phase continues,
only the amount changes.

### A delayed return

`dispensing` waits on `after: { DROP: ... }`. Leaving the state early would cancel
the timer; here nothing can leave it except the timer itself, so the drop always
completes.

## Try it on the live page

- Insert several coins and watch `credit` accumulate.
- Select an item you can afford: the page enters the dispensing phase for 1.3 s.
- Select an item that costs more than the credit: the error state appears and the
  credit is preserved.
- Cancel to see the refund path.

## Read the code

- [Live page](/machines/vending)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/vending/-machine.ts)
- Related concepts: [Context & assign](/docs/context), [Guards](/docs/guards),
  [`after`](/docs/time)
