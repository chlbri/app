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

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-fa" role="img" viewBox="0 0 760 470" style="display:block;width:100%;height:auto">
<title>Authoring pipeline from a domain sentence to a service</title>
<style>
#diagram-fa text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-fa .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-fa .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-fa .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-fa .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-fa .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-fa .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-fa .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-fa .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-fa .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-fa .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-fa-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="20" y="20" width="720" height="52" rx="10"/><text class="state" x="380.0" y="46.0" text-anchor="middle" dominant-baseline="central">domain sentence</text>
<rect class="box" x="20" y="105" width="720" height="52" rx="10"/>
<text class="code" x="320" y="131" text-anchor="end" dominant-baseline="central">config + schemas</text>
<path class="flow" d="M 340 131 H 416" marker-end="url(#diagram-fa-arrow)"/>
<text class="accent" x="440" y="131" text-anchor="start" dominant-baseline="central">types</text>
<rect class="box" x="20" y="190" width="720" height="52" rx="10"/>
<text class="code" x="320" y="216" text-anchor="end" dominant-baseline="central">provideOptions</text>
<path class="flow" d="M 340 216 H 416" marker-end="url(#diagram-fa-arrow)"/>
<text class="accent" x="440" y="216" text-anchor="start" dominant-baseline="central">actions, guards, delays</text>
<rect class="box" x="20" y="275" width="720" height="52" rx="10"/>
<text class="code" x="320" y="301" text-anchor="end" dominant-baseline="central">interpret</text>
<path class="flow" d="M 340 301 H 416" marker-end="url(#diagram-fa-arrow)"/>
<text class="accent" x="440" y="301" text-anchor="start" dominant-baseline="central">service</text>
<path class="flow" d="M 380 72 V 101" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 380 157 V 186" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 380 242 V 271" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 380 327 V 367 H 200"/>
<path class="flow" d="M 380 367 H 560"/>
<path class="flow" d="M 200 367 V 391" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 560 367 V 391" marker-end="url(#diagram-fa-arrow)"/>
<rect class="box" x="50" y="395" width="300" height="46" rx="10"/><text class="small" x="200.0" y="418.0" text-anchor="middle" dominant-baseline="central">React / Solid bindings</text>
<rect class="box" x="410" y="395" width="300" height="46" rx="10"/><text class="small" x="560.0" y="418.0" text-anchor="middle" dominant-baseline="central">Vitest sequences</text></svg>
</figure>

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
