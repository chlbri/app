---
title: 'batch'
summary: "Exécute plusieurs actions dans l'ordre comme une seule action nommée."
group: action-helpers
order: 3
tags:
  - actions
  - composition
---

## Ce qu'il fait

`batch` regroupe des actions en une seule action. Les actions s'exécutent
séquentiellement et chacune voit le contexte produit par la précédente, de sorte que
les actions suivantes peuvent lire les écritures antérieures.

```ts
machine.provideOptions(({ assign, batch, erase }) => ({
  actions: {
    resetForm: batch(
      erase('name'),
      erase('email'),
      assign('step', () => 'identify'),
    ),
  },
}));
```

Une transition n'a besoin que de référencer le nom externe :

```ts
on: {
  RESET: { actions: 'resetForm' },
}
```

## Ordre d'exécution

`batch` conserve l'ordre que vous passez :

```ts
machine.provideOptions(({ assign, batch }) => ({
  actions: {
    doubleIncrement: batch(
      assign('count', ({ context }) => context.count + 1),
      assign('count', ({ context }) => context.count + 1),
    ),
  },
}));
```

La seconde affectation lit la valeur écrite par la première ; le résultat est
`count + 2`. Si deux actions écrivent la même clé sans qu'aucune ne la lise, la
dernière écriture l'emporte.

## Actions non définies

Les entrées `undefined` sont ignorées. Cela permet de composer sans risque des
actions qui peuvent ne pas exister, par exemple lorsqu'on lit des implémentations
depuis `_legacy` :

```ts
machine.provideOptions(({ batch }, { _legacy }) => ({
  actions: { twice: batch(_legacy.actions.increment, _legacy.actions.increment) },
}));
```

## Pour continuer

- [_for](/docs/for) — répéter un bloc entier un nombre fixe de fois.
- [_while](/docs/while) — répéter un bloc tant qu'un prédicat est vrai.
- [Ordre](/docs/actions#order) — comment les tableaux d'actions sont séquencés.
