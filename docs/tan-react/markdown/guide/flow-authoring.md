---
title: 'From config to app'
summary:
  'The authoring flow: from a domain sentence to a running service, with a clear
  handoff at every step.'
group: flows
order: 1
tags:
  - flow
  - authoring
---

## The pipeline

Every machine in this family follows the same path:

```text
 domain sentence

      │
      │
      ▼
 config + schemas ──▶ types

      │
      │
      ▼
 provideOptions ──▶ actions, guards, delays

      │
      │
      ▼
 interpret ──▶ service

      │
      |
      ├──▶ React / Solid bindings
      |
      └──▶ Vitest sequences
```

Each arrow is a separate, replaceable step. The config never imports the runtime
implementations; the options never hard-code the machine; the bindings never touch
the config. This chapter follows a small machine through all of them.

## Step 1 — say the behavior in one sentence

Before writing code, state the invariant:

> A vending machine accepts coins, dispenses only when the credit covers the price,
> and returns to the same credit state after the drop.

That sentence already names the states (`idle`, `credited`, `dispensing`), the events
(`INSERT`, `SELECT`, `CANCEL`, `ACK`) and the context (`credit`, `product`). If the
sentence is hard to write, the machine is not understood yet.

## Step 2 — write the config

The config is the skeleton:

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const vendingMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: { on: { INSERT: { target: '/credited', actions: 'credit' } } },
      credited: {
        on: {
          INSERT: { actions: 'credit' },
          SELECT: [
            {
              guards: 'canAfford',
              target: '/dispensing',
              actions: ['choose', 'charge'],
            },
            { target: '/error', actions: 'insufficient' },
          ],
          CANCEL: { target: '/idle', actions: 'refund' },
        },
      },
      dispensing: { after: { DROP: { target: '/credited', actions: 'deliver' } } },
      error: {
        on: {
          ACK: { target: '/credited' },
          CANCEL: { target: '/idle', actions: 'refund' },
        },
      },
    },
  },
  {
    context: type({
      credit: 'number',
      product: 'string',
      purchases: 'number',
      message: 'string',
    }),
    eventsMap: type({
      INSERT: 'number',
      SELECT: { name: 'string', price: 'number' },
      CANCEL: 'never',
      ACK: 'never',
    }),
    sync: true,
  },
);
```

At this point the machine is inert but already meaningful: every legal move is
declared.

## Step 3 — let the types follow

The schemas in step 2 are the only type declarations. `eventsMap` types `send`,
`context` types every assignment and guard, and `sync: true` makes `send`
synchronous. Do not add a parallel `interface Context` or a hand-written event union;
that would create a second source of truth.

## Step 4 — implement the names

`provideOptions` is the only place where behavior meets the outside world:

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    credit: assign('credit', {
      INSERT: ({ context, payload }) => context.credit + payload,
    }),
    choose: assign('product', { SELECT: ({ payload }) => payload.name }),
    charge: assign('credit', {
      SELECT: ({ context, payload }) => context.credit - payload.price,
    }),
    insufficient: assign('message', () => 'Not enough credit.'),
    refund: assign(({ context }) => ({
      ...context,
      credit: 0,
      product: '',
      message: 'Refunded.',
    })),
    deliver: assign(({ context }) => ({
      ...context,
      purchases: context.purchases + 1,
      product: '',
      message: `${context.product} dispensed.`,
    })),
  },
  guards: {
    canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
  },
  delays: { DROP: 1_300 },
}));
```

Notice what is **not** here: no state names are repeated, no event union is listed,
no React import. The options only implement names the config already introduced.

## Step 5 — create a service

```ts
const service = interpret(vendingMachine, {
  context: { credit: 0, product: '', purchases: 0, message: 'Insert a coin.' },
});

service.start();
service.send({ type: 'INSERT', payload: 2 });

console.log(service.value); // 'credited'
console.log(service.context.credit); // 2
```

This is the first moment the machine has a current value. Everything before this step
was data and functions.

## Step 6 — bind it to the UI

The UI reads selectors and sends events. It does not own rules:

```tsx
const hooks = useService(service);
const credit = hooks.state({ selector: snapshot => snapshot.context.credit });
const canSelect = hooks.can('SELECT');

<button disabled={!canSelect} onClick={() => service.send('SELECT')}>
  Select
</button>;
```

`can` is structural. The guard is evaluated when `SELECT` is actually sent, with the
chosen product payload. The machine stays the authority.

## Step 7 — test the sequence

The same service, unmodified, becomes the test subject:

```ts
const { start, send, useStateValue, stop } = constructTests(service);

test(...start());
test(...useStateValue('idle'));
test(...send({ type: 'INSERT', payload: 2 }));
test(...useStateValue('credited'));
test(...send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } }));
test(...useStateValue('dispensing'));
test(...stop());
```

No browser, no component, no fake timer unless the machine has delays. The sequence
is the same event list the UI produces.

## The handoffs to protect

| Handoff           | What must not leak                              |
| ----------------- | ----------------------------------------------- |
| Config → types    | Hand-written event unions or context interfaces |
| Config → options  | Implementation details inside the config        |
| Options → service | Global clients or module-level state            |
| Service → UI      | Derived machine state stored in `useState`      |
| Service → tests   | Test-only code paths inside the machine         |

Every leak creates a second source of truth. The family is designed so that there is
exactly one.

## Where to go next

- [One event, step by step](/docs/flow-event) — what the service does with a send.
- [The timer loop](/docs/flow-time) — what happens when time drives the machine.
- [From service to screen](/docs/flow-react) — the rendering flow.
- [Testing a flow](/docs/flow-testing) — the test flow in detail.
