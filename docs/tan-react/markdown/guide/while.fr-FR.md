---
title: '_while'
summary:
  "Répète une action tant qu'un prédicat est vrai, en vérifiant avant chaque passe."
group: action-helpers
order: 5
tags:
  - actions
  - boucles
---

## Ce qu'il fait

`_while(predicate, action)` répète une seule action tant que le prédicat renvoie
`true`. Le prédicat est évalué **avant** chaque itération, de sorte que l'action peut
ne jamais s'exécuter.

```ts
machine.provideOptions(({ _while, assign }) => ({
  actions: {
    drainQueue: _while(
      ({ context }) => context.queue.length > 0,
      assign('queue', ({ context }) => context.queue.slice(1)),
    ),
  },
}));
```

L'action peut être un [`batch`](/docs/batch), ce qui permet de répéter tout un bloc.

Le tiret bas existe parce que `while` est un mot réservé en JavaScript.

## Le prédicat

Le prédicat est une fonction de l'état étendu, ou une table indexée par type
d'événement avec un repli facultatif :

```ts
machine.provideOptions(({ _while }) => ({
  actions: {
    pollUntilDone: _while(
      { POLL: ({ payload }) => !payload.done, else: () => false },
      pollOnce,
    ),
  },
}));
```

Chaque itération voit le contexte produit par la précédente, de sorte qu'une action
qui réduit la file finit par rendre le prédicat faux.

- Passer `undefined` comme action ne fait rien.
- Les prédicats sont synchrones ; le travail asynchrone appartient aux acteurs
  promesse.
- Le runtime n'impose pas de plafond d'itérations : assurez-vous que l'action fait
  évoluer le prédicat vers `false`.

## Pour continuer

- [_doWhile](/docs/do-while) — exécuter au moins une fois.
- [_for](/docs/for) — répéter un nombre fixe ou calculé de fois.
- [batch](/docs/batch) — composer le bloc répété.
