---
title: 'ATM'
summary:
  'A security gate built from ordered PIN candidates, a balance guard, and a delayed
  dispense.'
group: machines
order: 4
machine: atm
tags:
  - payload-guards
  - security
  - after
---

## The idea

An ATM session has three distinct ideas that must not blur:

- **Authentication is a gate.** A card is inserted, a PIN is checked, and three wrong
  attempts lock the session.
- **Money is context.** The balance is a number; it does not create a new state.
- **Dispensing takes time.** The cash does not appear instantly, so it is a state.

The machine is a good study in guard ordering. The same `PIN` event has three
candidates, and their order is the security policy.

## The states

| State            | Meaning                                       | What can happen next                    |
| ---------------- | --------------------------------------------- | --------------------------------------- |
| `idle`           | Waiting for a card.                           | `INSERT_CARD` → `authenticating`        |
| `authenticating` | A card is in the slot; PIN entry is expected. | `PIN` candidates; `CANCEL` → `idle`     |
| `menu`           | Authenticated; operations available.          | `WITHDRAW`; `DEPOSIT`; `EJECT` → `idle` |
| `dispensing`     | Cash is being prepared.                       | `after DISPENSE` → `menu`               |
| `locked`         | Three wrong PINs; the card is retained.       | `EJECT` / `RESET` → `idle`              |

## The events

| Event         | Payload  | Meaning                                  |
| ------------- | -------- | ---------------------------------------- |
| `INSERT_CARD` | none     | Start a session.                         |
| `PIN`         | `number` | Submit a PIN code.                       |
| `WITHDRAW`    | `number` | Request an amount.                       |
| `DEPOSIT`     | `number` | Add an amount to the balance.            |
| `CANCEL`      | none     | Abort authentication and eject the card. |
| `EJECT`       | none     | End the session.                         |
| `RESET`       | none     | Clear a locked terminal.                 |

## The PIN candidates

This is the heart of the machine:

```ts
PIN: [
  { guards: 'pinOk', target: '/menu', actions: 'acceptPin' },
  { guards: 'willLock', target: '/locked', actions: 'lockCard' },
  { target: '/authenticating', actions: 'rejectPin' },
];
```

The order implements the policy:

1. **Correct PIN first.** `pinOk` compares the payload with `1984`. A correct code
   opens the menu even on the third attempt.
2. **Lockout second.** `willLock` checks `context.attempts >= 2`. Since `attempts`
   counts previous failures, the third wrong submission reaches this candidate.
3. **Rejection fallback.** Any other wrong PIN stays in `authenticating` and runs
   `rejectPin`, which increments `attempts` and writes the remaining-attempt message.

If the fallback were placed before `willLock`, the lockout could never happen. If
`pinOk` were placed after `willLock`, a correct third PIN would lock the card. The
array order is the policy.

## Flow: a session

1. `idle` receives `INSERT_CARD` and enters `authenticating` with `attempts: 0`.
2. A correct PIN enters `menu`.
3. `WITHDRAW` checks `payload > 0 && payload <= balance`.
4. On success, `stageWithdrawal` stores the amount and the machine enters
   `dispensing`.
5. After 1.1 seconds, `dispense` subtracts the amount, clears it, writes a message,
   and returns to `menu`.
6. `EJECT` ends the session and resets the attempt counter.

## Flow: a rejected withdrawal

1. `WITHDRAW` fails `canWithdraw`.
2. The unguarded fallback keeps the machine in `menu` and runs `insufficient`.
3. The balance is untouched. The page can show the message and let the visitor try a
   different amount.

A fallback with no target is an internal transition: it updates context without
leaving the menu.

## Flow: deposits

`DEPOSIT` has no target and two actions:

```ts
DEPOSIT: { actions: ['depositBalance', 'depositMessage'] },
```

The first action adds the payload to the balance; the second writes a message using
the same payload. Both run in order. The session stays in `menu`.

## Statechart mechanisms

### Security is structural

The `locked` state has no `PIN` transition. Once the card is retained, submitting
another PIN is not illegal in the sense of throwing — it is simply not declared, so
it is ignored. Only `EJECT` or `RESET` can leave `locked`.

### Payload guards

`pinOk` and `canWithdraw` are keyed by event, so their payloads are typed. The guard
reads the payload, not a flag previously written by another action. There is no
`isPinCorrect` boolean that could be stale.

### A delayed dispense

`dispensing` owns `after: { DISPENSE: ... }`. The amount is staged in context before
the state is entered and cleared by the delayed action. Leaving the state would
cancel the timer; nothing else can leave it.

### Context as the ledger

`attempts`, `balance` and `amount` are context. They do not create states, but they
drive guards and messages. The same `menu` state can represent many balances and many
pending operations.

## Try it on the live page

- Enter the correct PIN (`1984`) and withdraw an amount within the balance.
- Try an amount larger than the balance: the menu stays active and the message
  explains why.
- Enter a wrong PIN three times: the third one locks the card.
- Deposit money and watch the balance update without leaving the menu.

## Read the code

- [Live page](/machines/atm)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/atm/-machine.ts)
- Related concepts: [Guards](/docs/guards), [Context & assign](/docs/context),
  [Services](/docs/services)
