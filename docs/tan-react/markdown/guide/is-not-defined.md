---
title: 'isNotDefined'
summary: 'Check that a context, private-context or event path is undefined or null.'
group: guard-helpers
order: 4
tags:
  - guards
  - helper
---

## What it does

`isNotDefined(path)` builds a guard that returns `true` when the value at `path` is
`undefined` or `null`.

```ts
machine.provideOptions(({ isNotDefined }) => ({
  guards: {
    tokenMissing: isNotDefined('pContext.token'),
    noSelection: isNotDefined('context.selected'),
  },
}));
```

`isNotDefined` comes from the options callback, like every other implementation.

## Paths are absolute

Guard-helper paths include their branch: `context.count`, `pContext.token`, `events`,
`events.type` or `events.payload`.

## What counts as missing

Only `undefined` and `null` count. The empty string, `0`, `false` and an empty array
are **defined**, so `isNotDefined` returns `false` for them.

```ts
// false: '' is defined
isNotDefined('context.name');

// true: the key is missing
isNotDefined('context.missing');
```

`isNotDefined` is implemented as `isValue(path, undefined, null)`.

## See also

- [isDefined](/docs/is-defined) — the negation.
- [isValue](/docs/is-value) / [isNotValue](/docs/is-not-value) — compare against
  specific values.
- [guardBatch](/docs/guard-batch) — combine several guard helpers.
