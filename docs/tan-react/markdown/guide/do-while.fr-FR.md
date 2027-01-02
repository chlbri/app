---
title: '_doWhile'
summary:
  'Répète une action au moins une fois, en vérifiant le prédicat après chaque
  passage.'
group: action-helpers
order: 6
tags:
  - actions
  - boucles
---

## Ce qu'il fait

`_doWhile(predicate, action)` fonctionne comme [`_while`](/docs/while), sauf que le
prédicat est évalué **après** chaque itération. L'action s'exécute toujours au moins
une fois.

```ts
machine.provideOptions(({ _doWhile, assign }) => ({
  actions: {
    retryAtLeastOnce: _doWhile(
      ({ context }) => context.attempts < context.maxAttempts,
      assign('attempts', ({ context }) => context.attempts + 1),
    ),
  },
}));
```

C'est la forme adaptée à « essayez une fois, puis continuez tant qu'il reste du
budget ».

## Le prédicat

Le prédicat est une fonction de l'état étendu, ou une carte d'événements avec un
repli facultatif :

```ts
machine.provideOptions(({ _doWhile }) => ({
  actions: {
    keepPolling: _doWhile(
      { POLL: ({ payload }) => !payload.done, else: () => false },
      pollOnce,
    ),
  },
}));
```

Chaque itération voit le contexte produit par la précédente.

- Passer `undefined` comme action ne produit aucun effet.
- Les prédicats sont synchrones ; le travail asynchrone appartient aux acteurs
  promesse.
- Le runtime n'impose aucun plafond d'itérations : assurez-vous que l'action fait
  évoluer le prédicat vers `false`.

## Pour continuer

- [_while](/docs/while) — vérifier le prédicat avant chaque passage.
- [_for](/docs/for) — répéter un nombre de fois fixe ou calculé.
- [batch](/docs/batch) — composer le bloc répété.
