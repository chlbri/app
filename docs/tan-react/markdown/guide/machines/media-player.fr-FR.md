---
title: 'Lecteur multimédia'
summary:
  'Le transport est un état, les métadonnées sont du contexte, et un état jumeau
  réarme un minuteur par piste.'
group: machines
order: 10
machine: media-player
tags:
  - délais-dynamiques
  - always
  - transitions-racine
  - contexte
---

## L'idée

Un lecteur multimédia a deux couches :

- **Le transport** — arrêté, en lecture, en pause. Le fait que le son avance est un
  état.
- **Les métadonnées** — index de piste, volume, nombre de lectures. Elles voyagent
  dans le contexte.

L'index de piste n'est pas un état, car le lecteur se comporte de la même manière
pour toutes les pistes. Ce qui change, c'est la durée de la transition différée
`TRACK_END`, calculée à partir du contexte lors de l'entrée dans `playing`.

## Les états

| État        | Signification                                       | Ce qui peut suivre                                                |
| ----------- | --------------------------------------------------- | ----------------------------------------------------------------- |
| `stopped`   | Aucune piste ne joue ; position réinitialisée.      | `PLAY` → `playing` ; précédent/suivant mettent à jour le contexte |
| `playing`   | Le transport tourne.                                | `PAUSE` ; `STOP` ; `NEXT_TRACK` ; `PREV_TRACK` ; `TRACK_END`      |
| `advancing` | Jumeau à passage unique qui réentre dans `playing`. | `always` → `playing`                                              |
| `paused`    | Le transport est en pause.                          | `PLAY` ; `STOP` ; précédent/suivant mettent à jour le contexte    |

## Les événements

| Événement     | Signification                            |
| ------------- | ---------------------------------------- |
| `PLAY`        | Démarrer ou reprendre la lecture.        |
| `PAUSE`       | Mettre en pause sans perdre la position. |
| `STOP`        | Arrêter et rembobiner.                   |
| `NEXT_TRACK`  | Passer à la piste suivante.              |
| `PREV_TRACK`  | Revenir à la piste précédente.           |
| `VOLUME_UP`   | Augmenter le volume (0–10).              |
| `VOLUME_DOWN` | Baisser le volume (0–10).                |

## Flux : lecture, pause, arrêt

1. `stopped` reçoit `PLAY`, entre dans `playing` et incrémente `plays`.
2. `playing` arme `TRACK_END` avec la durée de la piste courante.
3. `PAUSE` fait entrer dans `paused` ; le `TRACK_END` en attente est annulé, car
   `playing` a été quitté.
4. `PLAY` depuis `paused` réentre dans `playing`, ce qui réarme le minuteur pour la
   piste courante.
5. `STOP` fait entrer dans `stopped` depuis l'un ou l'autre état.

Le comportement de la pause mérite l'attention : la pause est un état, pas un booléen
que la page doit coordonner avec le minuteur.

## Flux : changer de piste pendant la lecture

`NEXT_TRACK` dans `playing` ne reste pas dans `playing` ; il cible le jumeau
`advancing` :

```ts
playing: {
  after: { TRACK_END: { target: '/advancing', actions: 'autoNext' } },
  on: {
    NEXT_TRACK: { target: '/advancing', actions: 'next' },
    PREV_TRACK: { target: '/advancing', actions: 'previous' },
  },
},
advancing: { always: '/playing' },
```

L'action met à jour `context.track` ; puis `advancing` cible immédiatement
`/playing`. Cette réentrée arme `TRACK_END` avec la durée de la **nouvelle** piste.
Si `NEXT_TRACK` était simplement resté dans `playing` (sans cible), l'ancien minuteur
serait toujours armé pour l'ancienne piste.

## Flux : la fin de piste automatique

1. `TRACK_END` se déclenche après la durée de la piste courante.
2. `autoNext` avance l'index et écrit un message.
3. La machine entre dans `advancing`, puis de nouveau dans `playing` via `always`.
4. `playing` est réentré, donc `TRACK_END` est armé pour la piste suivante.

La file de lecture avance sans que la page envoie quoi que ce soit. La machine
possède la fin de la piste, car le minuteur appartient à l'état de transport.

## Flux : le volume depuis n'importe où

`VOLUME_UP` et `VOLUME_DOWN` sont déclarés à la racine de la machine :

```ts
on: {
  VOLUME_UP: { actions: 'louder' },
  VOLUME_DOWN: { actions: 'quieter' },
},
```

Ils mettent à jour le contexte dans tous les états sans déplacer le transport. Une
transition racine est le bon outil pour un contrôle global. `louder` et `quieter`
bornent la valeur entre 0 et 10.

## Mécanismes de statechart

### Délais dynamiques

Le délai est une fonction du contexte :

```ts
delays: {
  TRACK_END: ({ context }) => trackAt(context.track).duration * 1_000,
},
```

Il est évalué lors de l'entrée dans `playing`, donc chaque piste obtient son propre
minuteur. Il n'y a ni variable de durée dans la page ni `setTimeout` dans le
composant.

### Le motif de l'état jumeau

Une transition de `playing` vers `playing` serait interne et ne réarmerait pas le
minuteur. L'état `advancing` existe pour forcer une sortie et une réentrée. C'est le
même motif que le `focus → checkFocus → focus` du pomodoro, appliqué à l'avancement
des pistes.

### Des transitions racine pour les contrôles globaux

Le volume est orthogonal au transport. Le déclarer à la racine garde l'action
disponible dans tous les états et laisse les transitions de transport centrées sur la
lecture.

### Mises à jour internes dans `paused` et `stopped`

`NEXT_TRACK` et `PREV_TRACK` dans `paused` ou `stopped` n'ont pas de cible. Ils
changent la piste sélectionnée sans déplacer le transport. C'est correct : vous
pouvez choisir la piste suivante en pause, et le lecteur la démarrera lorsque vous
appuierez sur lecture.

## Essayez sur la page interactive

- Lancez la lecture et laissez la piste se terminer d'elle-même ; la file avance sans
  aucune entrée.
- Appuyez sur `PAUSE`, puis sur `PLAY` : le minuteur est réarmé pour la piste
  courante.
- Changez de piste pendant la lecture et constatez l'effet de la nouvelle durée.
- Changez le volume dans chaque état de transport ; le transport ne change jamais.

## Lisez le code

- [Page interactive](/machines/media-player)
- [Source de la machine](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/media-player/media-player.fsm.ts)
- Concepts associés : [`after`](/docs/time), [Contexte et assign](/docs/context),
  [La boucle du minuteur](/docs/flow-time)
