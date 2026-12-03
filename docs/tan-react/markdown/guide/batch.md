---
title: 'batch'
summary: 'Run several actions in order as a single named action.'
group: action-helpers
order: 3
tags:
  - actions
  - composition
---

## What it does

`batch` groups actions into one action. The actions run sequentially, and each one
sees the context committed by the previous one, so later actions can read earlier
writes.

```ts
machine.provideOptions(({ assign, batch, erase }) => ({
  actions: {
    resetForm: batch(
      erase('name'),
      erase('email'),
      assign('step', () => 'identify'),
    ),
  },
}));
```

A transition only needs to reference the outer name:

```ts
on: {
  RESET: { actions: 'resetForm' },
}
```

## Ordering

`batch` keeps the order you pass:

```ts
machine.provideOptions(({ assign, batch }) => ({
  actions: {
    doubleIncrement: batch(
      assign('count', ({ context }) => context.count + 1),
      assign('count', ({ context }) => context.count + 1),
    ),
  },
}));
```

The second assignment reads the value written by the first; the result is
`count + 2`. If two actions write the same key and neither reads it, the last write
wins.

## Undefined actions

`undefined` entries are skipped. This makes it safe to compose actions that may not
exist, for example when reading implementations from `_legacy`:

```ts
machine.provideOptions(({ batch }, { _legacy }) => ({
  actions: { twice: batch(_legacy.actions.increment, _legacy.actions.increment) },
}));
```

## See also

- [_for](/docs/for) — repeat a whole block a fixed number of times.
- [_while](/docs/while) — repeat a block while a predicate holds.
- [Order](/docs/actions#order) — how arrays of actions are sequenced.
