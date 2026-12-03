---
title: 'erase'
summary: 'Remove context keys, or clear the whole context.'
group: action-helpers
order: 8
tags:
  - actions
  - context
---

## What it does

`erase(...keys)` sets the named context keys to `undefined`, which removes them from
the context. The keys are **relative to the context object**:

```ts
machine.provideOptions(({ erase }) => ({
  actions: { clearError: erase('error'), clearUserEmail: erase('user.email') },
}));
```

Use `'error'` or `'user.email'`, not `'context.error'`.

## Several keys

`erase` accepts any number of keys in one call:

```ts
machine.provideOptions(({ erase }) => ({
  actions: { clearForm: erase('name', 'email', 'age') },
}));
```

The same result can be expressed with [`batch`](/docs/batch):

```ts
machine.provideOptions(({ batch, erase }) => ({
  actions: { clearForm: batch(erase('name'), erase('email'), erase('age')) },
}));
```

## Clear everything

Calling `erase()` with no keys replaces the whole context with `undefined`:

```ts
machine.provideOptions(({ erase }) => ({ actions: { wipe: erase() } }));
```

Prefer an explicit keyless [`assign`](/docs/assign) when the next context has a known
shape; it is clearer than wiping the object and rebuilding it.

## See also

- [filter](/docs/filter) — remove array elements or record entries.
- [assign](/docs/assign) — write new values.
- [batch](/docs/batch) — combine several erasures.
