---
title: 'Un événement, pas à pas'
summary:
  "Une trace complète de send() : normalisation de l'événement, collecte des
  candidats, gardes, actions, sortie/entrée, stabilisation et notification."
group: flows
order: 2
tags:
  - flux
  - runtime
  - transitions
---

## Un envoi concret

Suivons un événement à travers le distributeur automatique :

```ts
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

Au départ, le service est dans `credited` avec `credit: 2`. Nous suivons le runtime
dans l'ordre.

## Étape 1 — normaliser l'événement

Le service accepte soit un nom d'événement brut, soit un objet :

```ts
service.send('SELECT'); // no payload
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

L'événement normalisé possède un `type` et un `payload` facultatif. Si le service
n'est pas démarré, le traitement s'arrête ici : une machine sans état actif n'a
aucune transition légale.

## Étape 2 — collecter les candidats

L'état actif est `credited`. Le runtime collecte toutes les transitions pour `SELECT`
déclarées par `credited` et par ses ancêtres (il n'y en a aucun dans cette machine
plate).

```ts
SELECT: [
  { guards: 'canAfford', target: '/dispensing', actions: ['choose', 'charge'] },
  { target: '/error', actions: 'insufficient' },
];
```

L'ordre compte. `canAfford` est examinée avant le repli. Si le tableau était inversé,
le repli l'emporterait toujours.

## Étape 3 — évaluer les gardes

La garde du premier candidat s'exécute :

```ts
canAfford: {
  SELECT: ({ context, payload }) => context.credit >= payload.price,
}
```

`2 >= 1.5` passe. Le candidat est sélectionné. Si la garde avait échoué, le second
candidat — qui n'a pas de garde — aurait été sélectionné à la place, et la machine
serait passée à `error`.

Les gardes sont pures. Rien n'a encore changé : le contexte, l'état et les minuteurs
sont exactement comme avant l'étape 3.

## Étape 4 — exécuter les actions

Le candidat sélectionné exécute `choose` et `charge`, dans l'ordre du tableau :

```ts
choose: assign('product', { SELECT: ({ payload }) => payload.name }),
charge: assign('credit', {
  SELECT: ({ context, payload }) => context.credit - payload.price,
}),
```

Après `choose`, `context.product` vaut `'Cola'`. Après `charge`, `context.credit`
vaut `0.5`. Les deux mises à jour sont des valeurs, pas des mutations de l'instantané
précédent.

Si une action levait une exception, la transition ne se terminerait pas proprement.
C'est pourquoi les actions doivent être petites et les effets de bord injectés plutôt
que codés en dur.

## Étape 5 — sortir et entrer

La machine quitte `credited`, exécute les éventuelles actions `exit` de cet état,
entre dans `dispensing` et exécute ses actions `entry` (aucune dans cette machine).

L'entrée dans `dispensing` arme sa transition différée :

```ts
dispensing: {
  after: { DROP: { target: '/credited', actions: 'deliver' } },
}
```

Le délai `DROP` est de 1 300 ms. Un minuteur est désormais en attente. Si la machine
quitte `dispensing` avant son déclenchement, le minuteur sera annulé.

## Étape 6 — stabiliser `always`

L'état dans lequel on vient d'entrer peut déclarer des transitions `always`. Le
runtime les évalue maintenant, avant de rendre la main. Dans cette machine, il n'y en
a aucune, donc la machine reste dans `dispensing`.

Si `always` déplaçait la machine, ses gardes s'exécuteraient et sa cible serait
atteinte immédiatement. C'est ainsi qu'un état de routeur se stabilise sans
événement.

## Étape 7 — notifier les abonnés

Le nouvel instantané — `value: 'dispensing'`, contexte mis à jour, tags — est publié
auprès de chaque abonné. Le binding React compare les tranches sélectionnées et ne
rend à nouveau que les composants dont la sélection a changé.

```tsx
const credit = hooks.state({ snapshot => snapshot.context.credit }); // 0.5
const value = hooks.state({ snapshot => snapshot.value }); // 'dispensing'
```

## La suite du flux

Après 1 300 ms, le minuteur `DROP` se déclenche. C'est le même modèle de traitement
avec un déclencheur différent :

1. La transition différée de `DROP` est sélectionnée.
2. Elle exécute `deliver`, qui incrémente `purchases`, vide `product` et définit un
   message.
3. La machine quitte `dispensing` et entre à nouveau dans `credited`.
4. Les abonnés reçoivent le nouvel instantané.

La machine est de retour dans `credited` avec le crédit restant — pas dans `idle`. Le
parcours d'achat revient à l'état où une autre sélection est légale.

## Ce que la trace démontre

| Question                                                     | Réponse                                                     |
| ------------------------------------------------------------ | ----------------------------------------------------------- |
| L'interface peut-elle contourner la garde ?                  | Non. La garde s'exécute à l'envoi de l'événement.           |
| Une action peut-elle changer le candidat gagnant ?           | Non. Les gardes s'exécutent avant les actions.              |
| Un minuteur périmé peut-il déplacer un état qu'il a quitté ? | Non. Quitter l'état l'annule.                               |
| Un abonné peut-il voir une mise à jour partielle ?           | Non. L'instantané est publié après la stabilisation.        |
| L'événement peut-il être ignoré silencieusement ?            | Seulement si aucun candidat n'est déclaré ou ne correspond. |

Ces garanties sont ce qui rend un service inspectable. Il n'y a pas de seconde mise à
jour cachée, pas de debounce, pas de rendu différé de l'état de la machine.

## Où aller ensuite

- [Événements et transitions](/docs/transitions) — le côté configuration de ce flux.
- [Gardes](/docs/guards) — la sélection des candidats en profondeur.
- [La boucle des minuteurs](/docs/flow-time) — la moitié différée de cette trace.
- [Distributeur automatique](/docs/machines/vending) — la version interactive de ce
  parcours.
