---
title: 'One event, step by step'
summary:
  'A complete trace of send(): event normalization, candidate collection, guards,
  actions, exit/entry, settling and notification.'
group: flows
order: 2
tags:
  - flow
  - runtime
  - transitions
---

## A concrete send

We will trace one event through the vending machine:

```ts
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

At the start, the service is in `credited` with `credit: 2`. We follow the runtime in
order.

## Step 1 — normalize the event

The service accepts either a bare event name or an object:

```ts
service.send('SELECT'); // no payload
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

The normalized event has a `type` and an optional `payload`. If the service is not
started, processing stops here: a machine without an active state has no legal
transitions.

## Step 2 — collect candidates

The active state is `credited`. The runtime collects every transition for `SELECT`
declared by `credited` and by its ancestors (there are none in this flat machine).

```ts
SELECT: [
  { guards: 'canAfford', target: '/dispensing', actions: ['choose', 'charge'] },
  { target: '/error', actions: 'insufficient' },
];
```

The order matters. `canAfford` is considered before the fallback. If the array were
reversed, the fallback would always win.

## Step 3 — evaluate guards

The first candidate's guard runs:

```ts
canAfford: {
  SELECT: ({ context, payload }) => context.credit >= payload.price,
}
```

`2 >= 1.5` passes. The candidate is selected. If the guard had failed, the second
candidate — which has no guard — would be selected instead, and the machine would
move to `error`.

Guards are pure. Nothing has changed yet: context, state and timers are exactly as
they were before step 3.

## Step 4 — run actions

The selected candidate runs `choose` and `charge`, in array order:

```ts
choose: assign('product', { SELECT: ({ payload }) => payload.name }),
charge: assign('credit', {
  SELECT: ({ context, payload }) => context.credit - payload.price,
}),
```

After `choose`, `context.product` is `'Cola'`. After `charge`, `context.credit` is
`0.5`. Both updates are values, not mutations of the previous snapshot.

If an action threw, the transition would not complete cleanly. That is why actions
should be small and side effects should be injected rather than hard-coded.

## Step 5 — exit and enter

The machine exits `credited`, runs any `exit` actions on that state, enters
`dispensing`, and runs its `entry` actions (none in this machine).

Entering `dispensing` arms its delayed transition:

```ts
dispensing: {
  after: { DROP: { target: '/credited', actions: 'deliver' } },
}
```

The delay `DROP` is 1,300 ms. A timer is now pending. If the machine leaves
`dispensing` before it fires, the timer will be cancelled.

## Step 6 — settle `always`

The entered state may declare `always` transitions. The runtime evaluates them now,
before returning control. In this machine there are none, so the machine remains in
`dispensing`.

If `always` did move the machine, its guards would run and its target would be
entered immediately. This is how a router state settles without an event.

## Step 7 — notify subscribers

The new snapshot — `value: 'dispensing'`, updated context, tags — is published to
every subscriber. The React binding compares the selected slices and re-renders only
the components whose selection changed.

```tsx
const credit = hooks.state({ snapshot => snapshot.context.credit }); // 0.5
const value = hooks.state({ snapshot => snapshot.value }); // 'dispensing'
```

## The rest of the flow

After 1,300 ms, the `DROP` timer fires. This is the same processing model with a
different trigger:

1. The delayed transition for `DROP` is selected.
2. It runs `deliver`, which increments `purchases`, clears `product` and sets a
   message.
3. The machine exits `dispensing` and re-enters `credited`.
4. Subscribers receive the new snapshot.

The machine is back in `credited` with the remaining credit — not in `idle`. The
purchase path returns to the state where another selection is legal.

## What the trace proves

| Question                                    | Answer                                        |
| ------------------------------------------- | --------------------------------------------- |
| Can the UI skip the guard?                  | No. The guard runs when the event is sent.    |
| Can an action change which candidate wins?  | No. Guards run before actions.                |
| Can a stale timer move a state it left?     | No. Leaving the state cancels it.             |
| Can a subscriber see a half-applied update? | No. The snapshot is published after settling. |
| Can the event be ignored silently?          | Only if no candidate is declared or matches.  |

These guarantees are what make a service inspectable. There is no hidden second
update, no debounce, no deferred render of the machine state.

## Where to go next

- [Events & transitions](/docs/transitions) — the config side of this flow.
- [Guards](/docs/guards) — candidate selection in depth.
- [The timer loop](/docs/flow-time) — the delayed half of this trace.
- [Vending machine](/docs/machines/vending) — the live version of this walkthrough.
