---
title: 'guardBatch'
summary: 'Combine plusieurs gardes en une seule, avec une logique et/ou imbriquée.'
group: guard-helpers
order: 5
tags:
  - gardes
  - helper
  - composition
---

## Ce qu'il fait

`guardBatch(...guards)` combine des gardes en une garde unique. Les gardes passées en
arguments sont reliées par un **ET** ; les objets `{ and: [...] }` et `{ or: [...] }`
expriment les autres formes, et ils s'imbriquent.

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

`guardBatch` provient du callback d'options, comme toute autre implémentation.

## ET, OU et imbrication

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

Les fonctions de prédicat simples et les entrées `undefined` sont également
acceptées. Une garde `undefined` est ignorée, ce qui permet de composer sans risque
des gardes facultatives.

## Les gardes sont synchrones

Les gardes, y compris les arguments de `guardBatch`, s'exécutent de manière synchrone
et renvoient un booléen. Lorsqu'une vérification nécessite un appel réseau,
effectuez-la plutôt dans un acteur promesse — par exemple un acteur `verify` dont les
transitions `then` et `catch` font évoluer l'état. Voir [Actions](/docs/actions) pour
les acteurs promesse.

## Pour continuer

- [isValue](/docs/is-value) / [isNotValue](/docs/is-not-value)
- [isDefined](/docs/is-defined) / [isNotDefined](/docs/is-not-defined)
- [Gardes](/docs/guards) — l'ordre des candidats et la composition dans la
  configuration.
