---
title: 'isNotDefined'
summary:
  "Vérifie qu'un chemin dans le contexte, le contexte privé ou l'événement est
  undefined ou null."
group: guard-helpers
order: 4
tags:
  - gardes
  - helper
---

## Ce qu'il fait

`isNotDefined(path)` construit une garde qui renvoie `true` lorsque la valeur située
à `path` est `undefined` ou `null`.

```ts
machine.provideOptions(({ isNotDefined }) => ({
  guards: {
    tokenMissing: isNotDefined('pContext.token'),
    noSelection: isNotDefined('context.selected'),
  },
}));
```

`isNotDefined` provient du callback d'options, comme toute autre implémentation.

## Les chemins sont absolus

Les chemins des helpers de garde incluent leur branche : `context.count`,
`pContext.token`, `events`, `events.type` ou `events.payload`.

## Ce qui compte comme absent

Seuls `undefined` et `null` comptent. La chaîne vide, `0`, `false` et un tableau vide
sont **définis**, donc `isNotDefined` renvoie `false` pour eux.

```ts
// false: '' is defined
isNotDefined('context.name');

// true: the key is missing
isNotDefined('context.missing');
```

`isNotDefined` est implémenté comme `isValue(path, undefined, null)`.

## Pour continuer

- [isDefined](/docs/is-defined) — la négation.
- [isValue](/docs/is-value) / [isNotValue](/docs/is-not-value) — comparer à des
  valeurs spécifiques.
- [guardBatch](/docs/guard-batch) — combiner plusieurs helpers de garde.
