---
title: 'Événements et transitions'
summary:
  "Les événements typés, les transitions candidates, les gardes, les actions, les
  cibles et l'ordre exact dans lequel un envoi est résolu."
group: concepts
order: 2
tags:
  - événements
  - transitions
---

## Les événements sont la seule entrée

Un événement est un signal nommé envoyé depuis l'extérieur de la machine :

```ts
service.send('FETCH');
```

Les événements sont déclarés par l'état actif. Si l'état ne déclare pas l'événement,
l'événement est ignoré : aucune exception, aucune action partielle, aucun effet de
bord. C'est une fonctionnalité, pas une lacune. Cela signifie qu'un clic hors ordre
ne peut pas corrompre le flux — il n'a simplement aucune transition légale à
déclencher.

Les événements envoyés avec un payload utilisent un objet :

```ts
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

La forme du payload est dérivée de `eventsMap`, de sorte que le compilateur rejette
le mauvais objet au point d'appel.

## Typer la carte d'événements

```ts
import { type } from '@bemedev/app-contract/typings';

eventsMap: type({
  FETCH: 'never',
  SELECT: { name: 'string', price: 'number' },
  INSERT: 'number',
});
```

- `'never'` signifie que l'événement ne porte aucun payload. Envoyez-le comme une
  simple chaîne.
- Une primitive signifie que le payload est cette primitive.
- Un schéma d'objet signifie que le payload est cet objet.

`eventsMap` n'est pas de la documentation. C'est la source de types de
`service.send`.

## Transitions candidates

Une transition relie un événement à une cible, éventuellement avec des gardes et des
actions :

```ts
on: {
  FETCH: {
    guards: 'canFetch',
    target: '/loading',
    actions: 'begin',
  },
}
```

Lorsqu'un événement a plusieurs issues possibles, déclarez un **tableau** de
candidats :

```ts
on: {
  SELECT: [
    {
      guards: 'canAfford',
      target: '/dispensing',
      actions: ['choose', 'charge'],
    },
    { target: '/error', actions: 'insufficient' },
  ],
}
```

Les candidats sont évalués **de haut en bas**, et le premier candidat dont les gardes
passent est sélectionné. Le dernier candidat n'a pas de garde, ce qui en fait le
repli : il correspond toujours, de sorte que l'événement ne peut jamais être ignoré
silencieusement lorsque le tableau est exhaustif.

Cet ordre constitue tout le flux de contrôle. Il n'y a pas de priorité implicite
au-delà de l'ordre du tableau, ni de règle de spécificité cachée.

## Cibles

Une cible est un chemin d'état absolu :

```ts
target: '/loading'; // root child
target: '/brewing/extracting'; // nested child
```

Omettre `target` maintient la machine dans l'état courant et exécute uniquement des
actions. C'est une **transition interne**. C'est ainsi qu'une machine accumule du
crédit, bascule un indicateur de porte ou compte un ping sans quitter son état.

Une transition peut aussi cibler explicitement son propre état. Dans ce runtime, cela
est traité comme interne : l'état n'est pas ré-entré, `entry` ne s'exécute pas de
nouveau et un minuteur `after` en attente n'est pas réarmé. C'est pour cette raison
que les machines pomodoro et lecteur multimédia utilisent des états jumeaux ; ce
point est traité dans [Temps : `after` et `always`](/docs/time).

## L'ordre de traitement

Lorsque vous envoyez un événement, le runtime exécute les mêmes étapes à chaque fois
:

1. **Candidats actifs.** Collectez les transitions de cet événement depuis l'état
   actif et ses ancêtres.
2. **Gardes.** Évaluez les candidats dans l'ordre. Le premier candidat dont toutes
   les gardes passent est sélectionné.
3. **Actions.** Exécutez les actions de la transition dans l'ordre du tableau. Le
   contexte ne change que via `assign`.
4. **Sortie et entrée.** Sortez des états qui ne sont plus sur le chemin actif,
   exécutez leurs actions `exit`, puis entrez dans le chemin cible et exécutez les
   actions `entry`.
5. **Stabilisation.** Réévaluez `always`, armez les minuteurs `after` et démarrez les
   activités des états entrés.
6. **Notification.** Publiez le nouvel état auprès des abonnés et des bindings React.

Comme les étapes 2 à 5 sont déterministes, une configuration et une séquence
d'événements produisent toujours le même résultat. C'est ce qui rend une machine
testable sans navigateur.

## Les gardes ne sont pas des conditions de l'interface

Une garde répond à une question sur l'état courant :

```ts
guards: {
  canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
}
```

L'interface peut poser la même question pour désactiver un bouton, mais la réponse de
l'interface ne fait jamais autorité. La garde s'exécute de nouveau lorsque
l'événement est envoyé. Un bouton obsolète — ou un script appelant directement
`service.send` — ne peut toujours pas la contourner.

`hooks.can('SELECT')` est structurel : il indique si l'état actif déclare
l'événement. Il **n'évalue pas** les gardes. C'est délibéré : l'évaluation des gardes
peut dépendre de données du payload que l'interface ne possède pas encore.

## Transitions racines et héritées

Une transition déclarée à la racine de la configuration est disponible dans chaque
état :

```ts
{
  initial: 'idle',
  on: {
    VOLUME_UP: { actions: 'louder' },
    VOLUME_DOWN: { actions: 'quieter' },
  },
  states: { /* … */ },
}
```

Une transition déclarée sur un état parent est disponible pour chaque enfant. Les
deux cas sont traités dans [Hiérarchie et états imbriqués](/docs/hierarchy) et
utilisés par les parcours du [lecteur multimédia](/docs/machines/media-player) et du
[paiement](/docs/machines/checkout).

## Ce qu'une transition ne fait pas

- Elle ne s'exécute pas d'elle-même parce qu'un booléen a changé. Seul un événement
  déclaré (ou `after` / `always`) peut faire avancer la machine.
- Elle ne s'applique pas partiellement : les gardes sont évaluées avant les actions.
- Elle ne fusionne pas avec une autre transition. Le premier candidat correspondant
  l'emporte.
- Elle ne met pas à jour le contexte, sauf si une action l'assigne.

## Où aller ensuite

- [Contexte et assign](/docs/context) — les données qui accompagnent l'état.
- [Gardes](/docs/guards) — la sélection des candidats en détail.
- [Actions](/docs/actions) — la frontière des effets.
- [Un événement, pas à pas](/docs/flow-event) — le modèle de traitement sous forme de
  flux.
