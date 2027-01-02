---
title: '_for'
summary: 'Répète une action un nombre de fois fixe ou calculé.'
group: action-helpers
order: 4
tags:
  - actions
  - boucles
---

## Ce qu'il fait

`_for(count, action)` répète une seule action. L'action peut elle-même être un
[`batch`](/docs/batch), ce qui permet de répéter un bloc entier.

```ts
machine.provideOptions(({ _for, assign }) => ({
  actions: {
    incrementThrice: _for(
      3,
      assign('count', ({ context }) => context.count + 1),
    ),
  },
}));
```

Chaque itération voit le contexte produit par la précédente ; l'exemple se termine
donc avec `count + 3`.

Le tiret bas est présent parce que `for` est un mot réservé en JavaScript.

## Le nombre d'itérations

Le nombre est résolu une seule fois, avant la première itération. Il peut être :

```ts
// A number
_for(3, action);

// A function of the extended state
_for(({ context }) => context.retries, action);

// An event map with an optional fallback
_for({ LOGIN: () => 2, else: () => 1 }, action);
```

- Un nombre non fini, nul ou négatif ne produit aucun effet.
- Un nombre fractionnaire est tronqué.
- Passer `undefined` comme action ne produit aucun effet.
- Les fonctions de nombre sont synchrones ; le travail asynchrone appartient aux
  acteurs promesse.

## Un bloc entier

```ts
machine.provideOptions(({ _for, batch, erase }) => ({
  actions: { clearTwice: _for(2, batch(erase('name'), erase('email'))) },
}));
```

## Pour continuer

- [_while](/docs/while) — répéter tant qu'un prédicat est vrai.
- [_doWhile](/docs/do-while) — répéter au moins une fois.
- [batch](/docs/batch) — composer le bloc répété.
