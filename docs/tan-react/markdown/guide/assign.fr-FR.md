---
title: 'assign'
summary:
  'Écrire le contexte de façon immuable : une clé, plusieurs clés, tout le contexte
  ou une carte indexée par événement.'
group: action-helpers
order: 1
tags:
  - actions
  - assign
  - contexte
---

## Ce qu'il fait

`assign` est le seul moyen autorisé de modifier le contexte. Il renvoie une nouvelle
valeur et ne mute jamais l'objet précédent, de sorte qu'un instantané antérieur reste
lisible par un abonné, un test ou un rendu encore en cours.

`assign` est injecté par le callback d'options. Il ne s'importe pas depuis
`@bemedev/app` :

```ts
machine.provideOptions(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));
```

La clé est **relative à l'objet de contexte**. Utilisez `'count'` ou `'user.name'`,
pas `'context.count'`.

## Les quatre formes

### Une clé, une fonction de valeur

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    louder: assign('volume', ({ context }) => Math.min(10, context.volume + 1)),
  },
}));
```

La fonction reçoit l'état étendu courant et renvoie la valeur suivante pour cette
clé.

### Une clé, une carte sensible au payload

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    credit: assign('credit', {
      INSERT: ({ context, payload }) => context.credit + payload,
      else: ({ context }) => context.credit,
    }),
  },
}));
```

Les clés de la carte sont des types d'événement. La branche correspondante restreint
`payload` au schéma de cet événement. Ajoutez une branche `else` lorsque l'action
peut s'exécuter sur d'autres événements.

### Plusieurs clés, une fonction de tuple

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    move: assign(['x', 'y'], ({ context }) => [context.x + 1, context.y + 1]),
  },
}));
```

Un tableau de clés associe chaque clé à la valeur située à la même position dans le
tuple renvoyé. La fonction doit renvoyer un tableau.

### Une fonction sans clé, qui renvoie tout le contexte

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    reset: assign(({ context }) => ({
      ...context,
      credit: 0,
      product: '',
      message: 'Refunded.',
    })),
  },
}));
```

Un `assign` sans clé remplace le contexte par l'objet renvoyé. C'est pourquoi chaque
affectation sans clé étale `...context` ; oublier l'étalement supprime les autres
champs.

## assign asynchrone

Sur une machine asynchrone, la fonction peut renvoyer une promesse. Le dernier
argument est un objet `AsyncOptions` facultatif :

```ts
machine.provideOptions(({ action, assign }) => ({
  actions: {
    loadUser: assign(
      'user',
      async ({ payload }) => (await fetch(`/api/users/${payload}`)).json(),
      {
        max: 5_000,
        catch: error => assign('error', () => String(error)),
        then: action(({ context }) => console.log(context.user)),
      },
    ),
  },
}));
```

- `max` interrompt l'action après le nombre de millisecondes indiqué.
- `catch` reçoit le rejet et renvoie une action de repli.
- `then` s'exécute après une affectation réussie, avec le contexte suivant.

Les machines synchrones ignorent `AsyncOptions` et n'acceptent que des fonctions
synchrones.

## Règles

- Les affectations sont immuables ; n'écrivez jamais `context.credit = 0`.
- Plusieurs actions `assign` dans un même tableau s'exécutent dans l'ordre, chacune
  voyant le résultat de la précédente.
- Lorsque deux actions écrivent la même clé, la dernière l'emporte.
- Une affectation sans clé remplace tout le contexte, pas un sous-ensemble.

## Pour continuer

- [Contexte et assign](/docs/context) — le chapitre conceptuel.
- [action](/docs/action) — des effets de bord sans mise à jour du contexte.
- [batch](/docs/batch) — composer plusieurs mises à jour du contexte.
