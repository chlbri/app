---
title: '_while'
summary: 'Repeat one action while a predicate holds, checking before each pass.'
group: action-helpers
order: 5
tags:
  - actions
  - loops
---

## What it does

`_while(predicate, action)` repeats a single action while the predicate returns
`true`. The predicate is evaluated **before** each iteration, so the action may never
run.

```ts
machine.provideOptions(({ _while, assign }) => ({
  actions: {
    drainQueue: _while(
      ({ context }) => context.queue.length > 0,
      assign('queue', ({ context }) => context.queue.slice(1)),
    ),
  },
}));
```

The action may be a [`batch`](/docs/batch), so a whole block can be repeated.

The underscore exists because `while` is reserved in JavaScript.

## The predicate

The predicate is a function of the extended state, or a map keyed by event type with
an optional fallback:

```ts
machine.provideOptions(({ _while }) => ({
  actions: {
    pollUntilDone: _while(
      { POLL: ({ payload }) => !payload.done, else: () => false },
      pollOnce,
    ),
  },
}));
```

Each iteration sees the context committed by the previous one, so an action that
shrinks the queue eventually makes the predicate false.

- Passing `undefined` as the action is a no-op.
- Predicates are synchronous; async work belongs to promise actors.
- The runtime does not impose an iteration cap: make sure the action moves the
  predicate toward `false`.

## See also

- [_doWhile](/docs/do-while) — run at least once.
- [_for](/docs/for) — repeat a fixed or computed number of times.
- [batch](/docs/batch) — compose the repeated block.
