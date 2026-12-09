---
title: 'erase'
summary: 'Supprime des clés du contexte, ou efface tout le contexte.'
group: action-helpers
order: 8
tags:
  - actions
  - contexte
---

## Ce qu'il fait

`erase(...keys)` met les clés de contexte nommées à `undefined`, ce qui les supprime
du contexte. Les clés sont **relatives à l'objet de contexte** :

```ts
machine.provideOptions(({ erase }) => ({
  actions: { clearError: erase('error'), clearUserEmail: erase('user.email') },
}));
```

Utilisez `'error'` ou `'user.email'`, pas `'context.error'`.

## Plusieurs clés

`erase` accepte un nombre quelconque de clés en un seul appel :

```ts
machine.provideOptions(({ erase }) => ({
  actions: { clearForm: erase('name', 'email', 'age') },
}));
```

Le même résultat peut s'exprimer avec [`batch`](/docs/batch) :

```ts
machine.provideOptions(({ batch, erase }) => ({
  actions: { clearForm: batch(erase('name'), erase('email'), erase('age')) },
}));
```

## Tout effacer

Appeler `erase()` sans clé remplace tout le contexte par `undefined` :

```ts
machine.provideOptions(({ erase }) => ({ actions: { wipe: erase() } }));
```

Préférez un [`assign`](/docs/assign) sans clé explicite lorsque le contexte suivant a
une forme connue ; c'est plus clair que d'effacer l'objet puis de le reconstruire.

## Pour continuer

- [filter](/docs/filter) — supprimer des éléments de tableau ou des entrées
  d'enregistrement.
- [assign](/docs/assign) — écrire de nouvelles valeurs.
- [batch](/docs/batch) — combiner plusieurs suppressions.
