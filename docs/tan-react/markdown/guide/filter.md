---
title: 'filter'
summary: 'Keep only the array elements or record entries that match a predicate.'
group: action-helpers
order: 7
tags:
  - actions
  - context
---

## What it does

`filter(key, predicate)` removes data from an array or a record stored in context.
The key is **relative to the context object**:

```ts
machine.provideOptions(({ filter }) => ({
  actions: {
    keepEvens: filter('numbers', number => number % 2 === 0),
    keepActive: filter('users', ({ active }) => active === true),
  },
}));
```

Use `'numbers'` or `'user.tags'`, not `'context.numbers'`.

## Arrays

For an array, the predicate receives the item, its index and the extended state:

```ts
machine.provideOptions(({ filter }) => ({
  actions: {
    keepHighScores: filter('scores', (score, index, { context }) => {
      return score >= context.threshold || index === 0;
    }),
  },
}));
```

## Records

For a plain object, the predicate receives the value and the extended state. The
result keeps the keys whose value passed:

```ts
machine.provideOptions(({ filter }) => ({
  actions: { keepTopScores: filter('scores', score => score >= 90) },
}));
```

## Event-aware predicates

The predicate can be a map keyed by event type, with an optional fallback:

```ts
machine.provideOptions(({ filter }) => ({
  actions: {
    filterItems: filter('items', {
      FILTER_ACTIVE: item => item.active,
      FILTER_BY_ROLE: (item, _index, { payload }) => item.role === payload.role,
      else: item => item.valid,
    }),
  },
}));
```

The array form receives `(item, index, state)`; the record form receives
`(value, state)`.

## See also

- [erase](/docs/erase) — remove context keys.
- [assign](/docs/assign) — write a filtered value by hand.
- [batch](/docs/batch) — combine several filters.
