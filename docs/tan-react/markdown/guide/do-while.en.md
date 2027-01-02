---
title: '_doWhile'
summary: 'Repeat one action at least once, checking the predicate after each pass.'
group: action-helpers
order: 6
tags:
  - actions
  - loops
---

## What it does

`_doWhile(predicate, action)` works like [`_while`](/docs/while), except the
predicate is evaluated **after** each iteration. The action always runs at least
once.

```ts
machine.provideOptions(({ _doWhile, assign }) => ({
  actions: {
    retryAtLeastOnce: _doWhile(
      ({ context }) => context.attempts < context.maxAttempts,
      assign('attempts', ({ context }) => context.attempts + 1),
    ),
  },
}));
```

This is the shape for "try once, then keep trying while there is budget left".

## The predicate

The predicate is a function of the extended state, or an event map with an optional
fallback:

```ts
machine.provideOptions(({ _doWhile }) => ({
  actions: {
    keepPolling: _doWhile(
      { POLL: ({ payload }) => !payload.done, else: () => false },
      pollOnce,
    ),
  },
}));
```

Each iteration sees the context committed by the previous one.

- Passing `undefined` as the action is a no-op.
- Predicates are synchronous; async work belongs to promise actors.
- The runtime does not impose an iteration cap: make sure the action moves the
  predicate toward `false`.

## See also

- [_while](/docs/while) — check the predicate before each pass.
- [_for](/docs/for) — repeat a fixed or computed number of times.
- [batch](/docs/batch) — compose the repeated block.
