---
title: 'isNotValue'
summary:
  "Vérifie qu'un chemin dans le contexte, le contexte privé ou l'événement n'est égal
  à aucune de plusieurs valeurs."
group: guard-helpers
order: 2
tags:
  - gardes
  - helper
---

## Ce qu'il fait

`isNotValue(path, ...values)` est la négation de [`isValue`](/docs/is-value) : elle
renvoie `true` lorsque la valeur située à `path` n'est égale à **aucune** des valeurs
fournies.

```ts
machine.provideOptions(({ isNotValue }) => ({
  guards: {
    isClosed: isNotValue('context.status', 'open', 'pending'),
    isNotEmpty: isNotValue('context.input', ''),
  },
}));
```

`isNotValue` provient du callback d'options, comme toute autre implémentation.

## Les chemins sont absolus

Les chemins des helpers de garde incluent leur branche : `context.count`,
`pContext.token`, `events`, `events.type` ou `events.payload`. Un chemin sans préfixe
comme `'count'` lirait l'événement, pas le contexte.

## Égalité stricte

La comparaison utilise `===`, donc `isNotValue` est l'outil approprié pour les
primitives. Les objets et les tableaux sont comparés par référence.

## Relation avec les autres helpers

`isNotValue` est aussi à la base des deux helpers de définition :

- [`isDefined(path)`](/docs/is-defined) est `isNotValue(path, undefined, null)`.
- [`isNotDefined(path)`](/docs/is-not-defined) est `isValue(path, undefined, null)`.

## Pour continuer

- [isValue](/docs/is-value) — la forme positive.
- [isDefined](/docs/is-defined) / [isNotDefined](/docs/is-not-defined).
- [guardBatch](/docs/guard-batch) — combiner plusieurs helpers de garde.
