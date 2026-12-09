---
title: 'Ascenseur'
summary:
  'La direction est un état, les appels redéfinissent la cible dans le contexte et
  les arrivées sont des transitions différées avec un maintien portes ouvertes.'
group: machines
order: 5
machine: elevator
tags:
  - direction
  - gardes
  - after
---

## L'idée

Un ascenseur n'a pas de variable de vitesse signée. Il monte, il descend, il attend
portes ouvertes, ou il est à l'arrêt. La direction est l'état : la page n'a jamais à
interpréter `velocity > 0` pour l'interface, et la machine n'a jamais à réconcilier
deux représentations.

Les appels sont des requêtes dans le contexte. Un appel, depuis n'importe quel état,
met à jour l'étage cible ; les gardes décident s'il faut monter, descendre ou
simplement ouvrir les portes.

## Les états

| État          | Signification                              | Ce qui peut suivre                                       |
| ------------- | ------------------------------------------ | -------------------------------------------------------- |
| `idle`        | Cabine à l'arrêt, portes fermées.          | `CALL` → `movingUp`, `movingDown` ou `doorsOpen`         |
| `movingUp`    | La cabine monte vers un étage supérieur.   | `CALL` redéfinit la cible ; `after ARRIVE` → `doorsOpen` |
| `movingDown`  | La cabine descend vers un étage inférieur. | `CALL` redéfinit la cible ; `after ARRIVE` → `doorsOpen` |
| `doorsOpen`   | Cabine arrivée, portes ouvertes.           | `after HOLD` → `idle` ; `CLOSE` → `idle` ; `CALL`        |
| `maintenance` | Arrêt d'urgence.                           | `RESET` → `idle`                                         |

## Les événements

| Événement   | Payload  | Signification                              |
| ----------- | -------- | ------------------------------------------ |
| `CALL`      | `number` | Demander un étage.                         |
| `CLOSE`     | aucun    | Fermer les portes et passer à l'arrêt.     |
| `EMERGENCY` | aucun    | Immobiliser la cabine en maintenance.      |
| `RESET`     | aucun    | Rétablir le service depuis la maintenance. |

## Flux : un appel depuis l'arrêt

1. Le visiteur appelle l'étage 4 alors que la cabine est à l'étage 0.
2. `CALL` est déclaré sous forme de trois candidats : `above`, `below`, puis le repli
   pour le même étage.
3. `above` est validé et cible `movingUp` ; `setTarget` mémorise l'étage 4.
4. L'état `movingUp` arme `ARRIVE` (1,4 s).
5. Quand `ARRIVE` se déclenche, `arrive` affecte la cible à `floor`, incrémente
   `trips`, et la machine entre dans `doorsOpen`.
6. `doorsOpen` arme `HOLD` (2,5 s). À l'expiration, la cabine revient à `idle`.

## Flux : changer de cible en cours de route

`CALL` est aussi déclaré par `movingUp` et `movingDown`, avec une action mais sans
cible :

```ts
movingUp: {
  on: {
    CALL: { actions: 'setTarget' },
    EMERGENCY: { target: '/maintenance', actions: 'stopEmergency' },
  },
},
```

C'est une transition interne. L'étage cible change, mais la cabine ne quitte pas
`movingUp` : le minuteur `ARRIVE` déjà armé continue de tourner. La cabine arrive à
la nouvelle cible après le délai d'origine. Un véritable ascenseur réestimerait
peut-être le temps de trajet ; cette machine garde un minutage simple et rend la mise
à jour du contexte explicite.

## Flux : portes ouvertes

- `CLOSE` quitte `doorsOpen` immédiatement et revient à `idle`.
- `HOLD` fait de même après 2,5 secondes.
- `CALL` depuis `doorsOpen` utilise les mêmes gardes `above` / `below`. Un appel vers
  un étage supérieur entre directement dans `movingUp`, sans passer par `idle`.
- `EMERGENCY` depuis `doorsOpen` entre dans `maintenance`.

## Flux : urgence

1. `EMERGENCY` est déclaré par les états de déplacement et par `doorsOpen`.
2. Il cible `maintenance` et écrit un message.
3. `maintenance` n'a aucune transition de mouvement. Seul `RESET` permet d'en sortir.
4. `reset` ramène la cible à l'étage courant et revient à `idle`.

L'état d'urgence est structurellement sûr : il n'y a aucune transition `CALL` à
ignorer, puisque l'événement n'est pas déclaré.

## Mécanismes de statechart

### La direction n'est pas un signe

`movingUp` et `movingDown` sont des états distincts. Leurs tags (`moving`, `up`,
`moving`, `down`) permettent à la page de styler la cabine sans lire de nombre. Les
gardes ne lisent la cible et l'étage courant que lorsqu'un appel arrive.

### Gardes ordonnées

Les candidats de `CALL` se lisent ainsi :

```ts
guards: {
  above: { CALL: ({ context, payload }) => payload > context.floor },
  below: { CALL: ({ context, payload }) => payload < context.floor },
}
```

Le cas du même étage est le repli sans garde. C'est une expression compacte des trois
directions possibles.

### Redéfinition interne de la cible

Un appel pendant le mouvement met à jour `target` sur place. Comme la transition n'a
pas d'état cible, elle ne réinitialise pas le minuteur d'arrivée. C'est un compromis
délibéré, documenté sur la page ; le changer impliquerait de cibler `movingUp`
explicitement et d'accepter la sémantique de réinitialisation du minuteur.

### Les délais définissent le trajet et l'attente

`ARRIVE` modélise le temps de trajet ; `HOLD` modélise le temps de maintien portes
ouvertes. Les deux sont des délais nommés dans les options, si bien que la page peut
afficher la phase de la cabine sans posséder le moindre minuteur.

## Essayez sur la page interactive

- Appelez un étage supérieur et observez la cabine entrer dans `movingUp`, puis
  `doorsOpen`, puis `idle`.
- Appelez un autre étage pendant le mouvement : la cible change, mais la cabine reste
  dans le même état de direction.
- Appelez l'étage courant et observez l'ouverture des portes sans phase de
  déplacement.
- Déclenchez `EMERGENCY` et vérifiez que seul `RESET` rétablit le service.

## Lisez le code

- [Page interactive](/machines/elevator)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/elevator/-machine.ts)
- Concepts associés : [Gardes](/docs/guards), [`after`](/docs/time),
  [États](/docs/states)
