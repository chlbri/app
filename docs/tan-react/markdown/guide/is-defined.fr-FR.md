---
title: 'isDefined'
summary:
  "Vérifie qu'un chemin dans le contexte, le contexte privé ou l'événement n'est ni
  undefined ni null."
group: guard-helpers
order: 3
tags:
  - gardes
  - helper
---

## Ce qu'il fait

`isDefined(path)` construit une garde qui renvoie `true` lorsque la valeur située à
`path` n'est ni `undefined` ni `null`.

```ts
machine.provideOptions(({ isDefined }) => ({
  guards: {
    hasToken: isDefined('pContext.token'),
    hasSelection: isDefined('context.selected'),
  },
}));
```

`isDefined` provient du callback d'options, comme toute autre implémentation.

## Les chemins sont absolus

Les chemins des helpers de garde incluent leur branche : `context.count`,
`pContext.token`, `events`, `events.type` ou `events.payload`.

## Ce qui compte comme défini

Une valeur est définie lorsqu'elle n'est ni `undefined` ni `null`. La chaîne vide,
`0`, `false` et un tableau vide sont tous **définis**.

```ts
// true: '' is defined
isDefined('context.name');

// false: the key is missing
isDefined('context.missing');
```

`isDefined` est implémenté comme `isNotValue(path, undefined, null)`.

## Pour continuer

- [isNotDefined](/docs/is-not-defined) — la négation.
- [isValue](/docs/is-value) / [isNotValue](/docs/is-not-value) — comparer à des
  valeurs spécifiques.
- [guardBatch](/docs/guard-batch) — combiner plusieurs helpers de garde.
