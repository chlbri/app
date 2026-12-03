---
title: 'isDefined'
summary:
  'Check that a context, private-context or event path is neither undefined nor null.'
group: guard-helpers
order: 3
tags:
  - guards
  - helper
---

## What it does

`isDefined(path)` builds a guard that returns `true` when the value at `path` is
neither `undefined` nor `null`.

```ts
machine.provideOptions(({ isDefined }) => ({
  guards: {
    hasToken: isDefined('pContext.token'),
    hasSelection: isDefined('context.selected'),
  },
}));
```

`isDefined` comes from the options callback, like every other implementation.

## Paths are absolute

Guard-helper paths include their branch: `context.count`, `pContext.token`, `events`,
`events.type` or `events.payload`.

## What counts as defined

A value is defined when it is not `undefined` and not `null`. The empty string, `0`,
`false` and an empty array are all **defined**.

```ts
// true: '' is defined
isDefined('context.name');

// false: the key is missing
isDefined('context.missing');
```

`isDefined` is implemented as `isNotValue(path, undefined, null)`.

## See also

- [isNotDefined](/docs/is-not-defined) — the negation.
- [isValue](/docs/is-value) / [isNotValue](/docs/is-not-value) — compare against
  specific values.
- [guardBatch](/docs/guard-batch) — combine several guard helpers.
