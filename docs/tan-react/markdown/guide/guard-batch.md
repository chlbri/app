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

## Async machines

On an async machine the arguments may be asynchronous predicates, and the combined
guard returns a promise:

```ts
machine.provideOptions(({ guardBatch }) => ({
  guards: {
    canEnter: guardBatch(
      async ({ context }) => (await checkAccess(context.user)).allowed,
      ({ context }) => context.verified,
    ),
  },
}));
```

## See also

- [isValue](/docs/is-value) / [isNotValue](/docs/is-not-value)
- [isDefined](/docs/is-defined) / [isNotDefined](/docs/is-not-defined)
- [Guards](/docs/guards) — candidate order and composition in the config.
