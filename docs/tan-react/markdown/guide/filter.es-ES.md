---
title: 'filter'
summary:
  'Conserva solo los elementos de un array o las entradas de un registro que
  coincidan con un predicado.'
group: action-helpers
order: 7
tags:
  - acciones
  - contexto
---

## Qué hace

`filter(key, predicate)` elimina datos de un array o un registro almacenado en el
contexto. La clave es **relativa al objeto de contexto**:

```ts
machine.provideOptions(({ filter }) => ({
  actions: {
    keepEvens: filter('numbers', number => number % 2 === 0),
    keepActive: filter('users', ({ active }) => active === true),
  },
}));
```

Use `'numbers'` o `'user.tags'`, no `'context.numbers'`.

## Arrays

Para un array, el predicado recibe el elemento, su índice y el estado extendido:

```ts
machine.provideOptions(({ filter }) => ({
  actions: {
    keepHighScores: filter('scores', (score, index, { context }) => {
      return score >= context.threshold || index === 0;
    }),
  },
}));
```

## Registros

Para un objeto simple, el predicado recibe el valor y el estado extendido. El
resultado conserva las claves cuyo valor pasó el filtro:

```ts
machine.provideOptions(({ filter }) => ({
  actions: { keepTopScores: filter('scores', score => score >= 90) },
}));
```

## Predicados indexados por evento

El predicado puede ser un mapa indexado por tipo de evento, con un respaldo opcional:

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

La forma de array recibe `(item, index, state)`; la forma de registro recibe
`(value, state)`.

## Siguientes pasos

- [erase](/docs/erase) — eliminar claves del contexto.
- [assign](/docs/assign) — escribir un valor filtrado a mano.
- [batch](/docs/batch) — combinar varios filtros.
