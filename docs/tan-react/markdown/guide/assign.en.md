---
title: 'assign'
summary:
  'Write context immutably: one key, several keys, the whole context, or an
  event-aware map.'
group: action-helpers
order: 1
tags:
  - actions
  - assign
  - context
---

## What it does

`assign` is the only sanctioned way to change context. It returns a new value and
never mutates the previous object, so an earlier snapshot stays readable by a
subscriber, a test or a render still in flight.

`assign` is injected by the options callback. It is not imported from `@bemedev/app`:

```ts
machine.provideOptions(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));
```

The key is **relative to the context object**. Use `'count'` or `'user.name'`, not
`'context.count'`.

## The four forms

### One key, a value function

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    louder: assign('volume', ({ context }) => Math.min(10, context.volume + 1)),
  },
}));
```

The function receives the current extended state and returns the next value for that
one key.

### One key, a payload-aware map

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    credit: assign('credit', {
      INSERT: ({ context, payload }) => context.credit + payload,
      else: ({ context }) => context.credit,
    }),
  },
}));
```

The map keys are event types. The matching branch narrows `payload` to that event's
schema. Add an `else` branch when the action can run on other events.

### Several keys, a tuple function

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    move: assign(['x', 'y'], ({ context }) => [context.x + 1, context.y + 1]),
  },
}));
```

An array of keys pairs each key with the value at the same position in the returned
tuple. The function must return an array.

### A keyless function, returning the whole context

```ts
machine.provideOptions(({ assign }) => ({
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

A keyless `assign` replaces the context with the returned object. That is why every
keyless assignment spreads `...context`; forgetting the spread deletes the other
fields.

## Async assign

On an async machine the function may return a promise. The final argument is an
optional `AsyncOptions` object:

```ts
machine.provideOptions(({ action, assign }) => ({
  actions: {
    loadUser: assign(
      'user',
      async ({ payload }) => (await fetch(`/api/users/${payload}`)).json(),
      {
        max: 5_000,
        catch: error => assign('error', () => String(error)),
        then: action(({ context }) => console.log(context.user)),
      },
    ),
  },
}));
```

- `max` aborts the action after the given number of milliseconds.
- `catch` receives the rejection and returns a fallback action.
- `then` runs after a successful assignment, with the next context.

Sync machines ignore `AsyncOptions` and accept synchronous functions only.

## Rules

- Assignments are immutable; never write `context.credit = 0`.
- Several `assign` actions in one array run in order, each seeing the result of the
  previous one.
- When two actions write the same key, the last one wins.
- A keyless assignment replaces the whole context, not a subset.

## See also

- [Context & assign](/docs/context) — the conceptual chapter.
- [action](/docs/action) — side effects without a context update.
- [batch](/docs/batch) — compose several context updates.
