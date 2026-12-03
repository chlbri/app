---
title: 'isNotValue'
summary:
  'Check that a context, private-context or event path equals none of several values.'
group: guard-helpers
order: 2
tags:
  - guards
  - helper
---

## What it does

`isNotValue(path, ...values)` is the negation of [`isValue`](/docs/is-value): it
returns `true` when the value at `path` equals **none** of the supplied values.

```ts
machine.provideOptions(({ isNotValue }) => ({
  guards: {
    isClosed: isNotValue('context.status', 'open', 'pending'),
    isNotEmpty: isNotValue('context.input', ''),
  },
}));
```

`isNotValue` comes from the options callback, like every other implementation.

## Paths are absolute

Guard-helper paths include their branch: `context.count`, `pContext.token`, `events`,
`events.type` or `events.payload`. A bare path such as `'count'` would read the
event, not the context.

## Strict equality

The comparison is `===`, so `isNotValue` is the right tool for primitives. Objects
and arrays are compared by reference.

## Relationship to the other helpers

`isNotValue` is also how the two definedness helpers are defined:

- [`isDefined(path)`](/docs/is-defined) is `isNotValue(path, undefined, null)`.
- [`isNotDefined(path)`](/docs/is-not-defined) is `isValue(path, undefined, null)`.

## See also

- [isValue](/docs/is-value) — the positive form.
- [isDefined](/docs/is-defined) / [isNotDefined](/docs/is-not-defined).
- [guardBatch](/docs/guard-batch) — combine several guard helpers.
