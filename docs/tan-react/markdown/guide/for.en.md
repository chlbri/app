---
title: '_for'
summary: 'Repeat one action a fixed or computed number of times.'
group: action-helpers
order: 4
tags:
  - actions
  - loops
---

## What it does

`_for(count, action)` repeats a single action. The action may itself be a
[`batch`](/docs/batch), which is how a whole block is repeated.

```ts
machine.provideOptions(({ _for, assign }) => ({
  actions: {
    incrementThrice: _for(
      3,
      assign('count', ({ context }) => context.count + 1),
    ),
  },
}));
```

Each iteration sees the context committed by the previous one, so the example ends
with `count + 3`.

The underscore exists because `for` is reserved in JavaScript.

## The count

The count is resolved once, before the first iteration. It can be:

```ts
// A number
_for(3, action);

// A function of the extended state
_for(({ context }) => context.retries, action);

// An event map with an optional fallback
_for({ LOGIN: () => 2, else: () => 1 }, action);
```

- A non-finite, zero or negative count produces a no-op.
- A fractional count is truncated.
- Passing `undefined` as the action is a no-op.
- Count functions are synchronous; async work belongs to promise actors.

## A whole block

```ts
machine.provideOptions(({ _for, batch, erase }) => ({
  actions: { clearTwice: _for(2, batch(erase('name'), erase('email'))) },
}));
```

## See also

- [_while](/docs/while) — repeat while a predicate holds.
- [_doWhile](/docs/do-while) — repeat at least once.
- [batch](/docs/batch) — compose the repeated block.
