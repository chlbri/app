---
title: 'isValue'
summary:
  'Check that a context, private-context or event path equals one of several values.'
group: guard-helpers
order: 1
tags:
  - guards
  - helper
---

## What it does

`isValue(path, ...values)` builds a guard that returns `true` when the value at
`path` strictly equals one of the supplied values.

```ts
machine.provideOptions(({ isValue }) => ({
  guards: {
    isAdmin: isValue('context.role', 'admin'),
    isEditorOrAdmin: isValue('context.role', 'editor', 'admin'),
  },
}));
```

`isValue` comes from the options callback, like every other implementation.

## Paths are absolute

Unlike action helpers such as `assign`, guard-helper paths include their branch:

| Path             | Reads                            |
| ---------------- | -------------------------------- |
| `context.count`  | A public context property        |
| `pContext.token` | A private context property       |
| `context`        | The whole public context object  |
| `pContext`       | The whole private context object |
| `events`         | The current event                |
| `events.type`    | The current event type           |
| `events.payload` | The current event payload        |

A guard such as `isValue('count', 1)` would read `event.count`, not `context.count`.
Always use the prefix.

## Strict equality

The comparison is `===`. It is the right tool for strings, numbers, booleans and
`null` / `undefined`. Objects and arrays are compared by reference, so comparing a
record to a freshly built literal will not match.

## Event payloads

```ts
machine.provideOptions(({ isValue }) => ({
  guards: {
    isConfirm: isValue('events.type', 'CONFIRM'),
    isSuccess: isValue('events.payload.status', 'success'),
  },
}));
```

## See also

- [isNotValue](/docs/is-not-value) — the negation.
- [isDefined](/docs/is-defined) / [isNotDefined](/docs/is-not-defined) — the
  `undefined` / `null` shortcuts.
- [guardBatch](/docs/guard-batch) — combine several guard helpers.
