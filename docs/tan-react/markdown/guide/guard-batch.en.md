---
title: 'guardBatch'
summary: 'Combine several guards into one, with nested and/or logic.'
group: guard-helpers
order: 5
tags:
  - guards
  - helper
  - composition
---

## What it does

`guardBatch(...guards)` combines guards into a single guard. Guards passed as
arguments are joined with **AND**; `{ and: [...] }` and `{ or: [...] }` objects
express the other shapes, and they nest.

```ts
machine.provideOptions(({ guardBatch, isValue }) => ({
  guards: {
    canPublish: guardBatch(
      isValue('context.role', 'admin'),
      isValue('context.active', true),
    ),
  },
}));
```

`guardBatch` comes from the options callback, like every other implementation.

## AND, OR and nesting

```ts
machine.provideOptions(({ guardBatch, isValue }) => ({
  guards: {
    // Implicit AND: all arguments must pass
    isAdminAndActive: guardBatch(
      isValue('context.role', 'admin'),
      isValue('context.active', true),
    ),

    // OR: any of the listed guards may pass
    isStaff: guardBatch({
      or: [isValue('context.role', 'admin'), isValue('context.role', 'editor')],
    }),

    // Nesting: (admin OR editor) AND active
    canEdit: guardBatch(
      { or: [isValue('context.role', 'admin'), isValue('context.role', 'editor')] },
      isValue('context.active', true),
    ),
  },
}));
```

Plain predicate functions and `undefined` entries are accepted too. An `undefined`
guard is ignored, which makes it safe to compose optional guards.

## Guards are synchronous

Guards, including `guardBatch` arguments, run synchronously and return a boolean.
When a check needs a network call, perform it in a promise actor instead — for
example a `verify` actor whose `then` and `catch` transitions move the state. See
[Actions](/docs/actions) for promise actors.

## See also

- [isValue](/docs/is-value) / [isNotValue](/docs/is-not-value)
- [isDefined](/docs/is-defined) / [isNotDefined](/docs/is-not-defined)
- [Guards](/docs/guards) — candidate order and composition in the config.
