---
title: 'Context & assign'
summary:
  'Typed extended state, the assign overloads, purity rules and how to decide what
  belongs in context rather than in a state.'
group: concepts
order: 3
tags:
  - context
  - assign
---

## What context is for

Some data is too open-ended to be a state: a cart total, a PIN attempt counter, the
email typed into a form, a list of logs. This data is the **context** — typed values
that live next to the machine and travel with every state.

```ts
const vendingMachine = createMachine(config, {
  context: type({ credit: 'number', product: 'string', message: 'string' }),
  eventsMap: type({ INSERT: 'number', SELECT: { name: 'string', price: 'number' } }),
  sync: true,
});
```

The schema is not decoration. It types every callback. The implementations are
supplied by the options callback — `provideOptions` here, or `addOptions` /
`createOptions` in other setups:

```ts
vendingMachine.provideOptions(({ assign }) => ({
  guards: {
    canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
  },
  actions: {
    credit: assign('credit', {
      INSERT: ({ context, payload }) => context.credit + payload,
    }),
  },
}));
```

`assign` is not imported from `@bemedev/app`. Like every action helper, it is
injected as a parameter of the options callback.

The compiler knows that `context.credit` is a number, that `payload` is a number for
`INSERT`, and that `payload` has a `name` and a `price` for `SELECT`.

## Initial values

Context is supplied when the service is created, not in the config:

```ts
const service = interpret(vendingMachine, {
  context: { credit: 0, product: '', message: 'Insert a coin.' },
});
```

Every key in the schema must be provided. A fresh `interpret` call creates a fresh
session with fresh values. The machine definition stays immutable and shareable.

## The assign forms

`assign` is the only sanctioned way to change context. It comes in four shapes, and
the shape matters:

### 1. One key, a value function

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    louder: assign('volume', ({ context }) => Math.min(10, context.volume + 1)),
  },
}));
```

The function receives the current context and returns the next value for that key.

### 2. One key, a payload-aware map

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    credit: assign('credit', {
      INSERT: ({ context, payload }) => context.credit + payload,
    }),
  },
}));
```

The outer key narrows which event the update belongs to, so `payload` has the right
type. This is the form to use whenever the next value depends on an event payload.

### 3. A keyless function, returning the whole context

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    reset: assign(({ context }) => ({
      ...context,
      credit: 0,
      product: '',
      message: 'Refunded.',
    })),
  },
}));
```

A keyless `assign` must return the **entire** context object. That is why every
keyless assignment in this guide starts with `...context`. Forgetting the spread
silently deletes the other fields.

### 4. Several keys, a tuple function

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    move: assign(['x', 'y'], ({ context }) => [context.x + 1, context.y + 1]),
  },
}));
```

The array of keys pairs each key with the value at the same position in the returned
array.

## Context never mutates

This is the rule that keeps the model honest:

```ts
// Never do this.
context.credit = 0;
```

`assign` returns a new value; it does not mutate the old object. That guarantees that
a previous state snapshot remains readable — by a subscriber, by a test, by a render
that is still in flight.

Actions that need to read and write several fields should usually be keyless and
spread the current context. Several small `assign` actions can also be composed in an
array; they run in order, each receiving the result of the previous one.

## Context versus state

Use [the rule from the states chapter](/docs/states#states-versus-context): if a
value changes **which transitions are legal**, it is a state. If it is payload, it is
context.

Two examples make it concrete:

- In the [thermostat](/docs/machines/thermostat), `target` and `current` are context:
  they are numbers that ride along. `heating` and `cooling` are states because they
  change which transitions are legal.
- In the [washing machine](/docs/machines/washing), `doorOpen` is context, but it is
  used by a guard on `START`. The transition is still declared by the `idle` state;
  the flag is a precondition, not a state. The alternative — a state for every
  door/washer combination — would multiply the graph.

## Context updates still notify

An internal transition that only assigns context does not leave the state, but it
does produce a new state snapshot. Subscribers and React bindings run again. This is
how a credit counter can update the UI while the machine remains in `credited`.

Selectors keep those renders narrow:

```tsx
const credit = hooks.state({ selector: snapshot => snapshot.context.credit });
```

The binding compares the selected value with deep equality, so a change to `message`
does not re-render a component that only reads `credit`.

## Private context

A second schema, `pContext`, exists for data that should not be exposed to
subscribers. It is used by actors to communicate private state. For ordinary UI
context, use `context`; reach for `pContext` only when a value is genuinely internal
to a child machine.

## Where to go next

- [Guards](/docs/guards) — reading context before a transition fires.
- [Actions](/docs/actions) — plain actions versus `assign`.
- [Vending machine](/docs/machines/vending) — credit, guards and a delayed dispense.
- [Thermostat](/docs/machines/thermostat) — two temperature values, two explicit
  modes.
