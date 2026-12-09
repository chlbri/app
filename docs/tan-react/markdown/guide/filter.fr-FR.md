---
title: 'filter'
summary:
  "Conserve uniquement les éléments de tableau ou les entrées d'enregistrement qui
  correspondent à un prédicat."
group: action-helpers
order: 7
tags:
  - actions
  - contexte
---

## Ce qu'il fait

`filter(key, predicate)` retire des données d'un tableau ou d'un enregistrement
stocké dans le contexte. La clé est **relative à l'objet de contexte** :

```ts
machine.provideOptions(({ filter }) => ({
  actions: {
    keepEvens: filter('numbers', number => number % 2 === 0),
    keepActive: filter('users', ({ active }) => active === true),
  },
}));
```

Utilisez `'numbers'` ou `'user.tags'`, pas `'context.numbers'`.

## Tableaux

Pour un tableau, le prédicat reçoit l'élément, son index et l'état étendu :

```ts
machine.provideOptions(({ filter }) => ({
  actions: {
    keepHighScores: filter('scores', (score, index, { context }) => {
      return score >= context.threshold || index === 0;
    }),
  },
}));
```

## Enregistrements

Pour un objet simple, le prédicat reçoit la valeur et l'état étendu. Le résultat
conserve les clés dont la valeur a passé le filtre :

```ts
machine.provideOptions(({ filter }) => ({
  actions: { keepTopScores: filter('scores', score => score >= 90) },
}));
```

## Prédicats indexés par événement

Le prédicat peut être une carte indexée par type d'événement, avec un repli
facultatif :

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

La forme tableau reçoit `(item, index, state)` ; la forme enregistrement reçoit
`(value, state)`.

## Pour continuer

- [erase](/docs/erase) — supprimer des clés du contexte.
- [assign](/docs/assign) — écrire une valeur filtrée à la main.
- [batch](/docs/batch) — combiner plusieurs filtres.
