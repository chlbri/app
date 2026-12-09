---
title: 'Temps : after et always'
summary:
  'Transitions retardées, délais nommés, stabilisation sans événement, règle des
  auto-transitions internes et états jumeaux.'
group: concepts
order: 6
tags:
  - time
  - after
  - always
---

## Le temps peut faire avancer la machine

Toutes les transitions ne sont pas déclenchées par un clic. Certaines le sont par
l’horloge :

```ts
loading: {
  tags: ['busy'],
  after: {
    TIMEOUT: { target: '/error', actions: 'timeout' },
  },
},
```

`TIMEOUT` n’est pas un événement envoyé par la page. C’est un **nom de délai**.
Lorsque l’on entre dans `loading`, le runtime arme un minuteur à partir du délai
enregistré dans `options.delays` :

```ts
delays: {
  TIMEOUT: 2_800,
}
```

Lorsque le minuteur arrive à échéance, la transition se déclenche. Si l’état est
quitté avant l’échéance, le minuteur est annulé.

## Les délais peuvent dépendre de l’état

Un délai peut être une fonction du contexte courant :

```ts
delays: {
  RETRY: ({ context }) => Math.min(1_000 * 2 ** context.attempts, 30_000),
}
```

La fonction est évaluée au moment de l’entrée dans l’état. C’est ainsi qu’une machine
modélise un backoff, la durée d’une piste ou la durée d’une phase lue depuis le
contexte :

```ts
// Media player: each track arms TRACK_END with its own duration.
delays: {
  TRACK_END: ({ context }) => trackAt(context.track).duration * 1_000,
}
```

Le délai n’est pas une propriété fixe de la transition. C’est une fonction de l’état
au moment de l’entrée.

## `always` se stabilise immédiatement

Une transition `always` est évaluée à l’entrée dans un état, avant tout traitement
d’événement :

```ts
gate: {
  always: [
    { guards: 'isAdmin', target: '/admin' },
    { guards: 'isLoggedIn', target: '/dashboard' },
    '/login',
  ],
},
```

`always` est un routeur : un état qui ne devrait jamais rester actif une fois ses
conditions connues. Les candidats suivent la même règle du premier qui passe que `on`
et `after`.

`always` est évalué **à l’entrée**, pas en continu. Ce n’est pas un observateur et il
ne sonde pas le contexte. Si une valeur change ensuite, la machine doit entrer à
nouveau dans l’état — ou recevoir un événement — avant que la porte ne soit
reconsidérée.

## La règle des auto-transitions internes

C’est le détail de runtime le plus important de tout le modèle temporel :

> Une transition qui cible son propre état est **interne**. L’état n’est pas
> réactivé, ses actions `entry` ne s’exécutent pas de nouveau, son minuteur `after`
> n’est **pas réarmé** et son `always` n’est pas réévalué.

Ce comportement est correct pour un régulateur — une transition qui met à jour une
valeur et reste sur place. Il est erroné pour une horloge à tic-tac, où chaque tick
doit armer le suivant.

Prenons un pomodoro naïf :

```ts
// This fires once, then stalls.
focus: {
  after: { TICK: { target: '/focus', actions: 'decrement' } },
  always: [{ guards: 'timeUp', target: '/shortBreak' }],
}
```

Le premier `TICK` décrémente `remaining` et cible à nouveau `focus`. Comme il s’agit
d’une auto-transition interne, aucun nouveau minuteur n’est armé et `always` n’est
pas réévalué. Le compte à rebours s’arrête après une seconde.

## Les états jumeaux

La solution consiste en une paire d’états : l’un planifie le tick, l’autre le
recueille et revient immédiatement. Ce retour réactive la phase, ce qui réarme le
minuteur et réexécute les gardes.

```ts
focus: {
  after: { TICK: { target: '/checkFocus', actions: 'decrement' } },
  always: [
    { guards: 'longBreakDue', target: '/longBreak', actions: 'completeForLong' },
    { guards: 'timeUp', target: '/shortBreak', actions: 'completeForShort' },
  ],
},
checkFocus: {
  always: [
    { guards: 'longBreakDue', target: '/longBreak', actions: 'completeForLong' },
    { guards: 'timeUp', target: '/shortBreak', actions: 'completeForShort' },
    '/focus',
  ],
},
```

La valeur publique alterne si brièvement entre `focus` et `checkFocus` que la page
n’a jamais à s’en soucier. L’essentiel est que `focus` soit **réactivé** à chaque
tick.

Le lecteur multimédia utilise le même motif avec `playing → advancing → playing` :
l’état `advancing` n’existe que pour réactiver `playing`, qui arme `TRACK_END` pour
la piste nouvellement sélectionnée.

## Les activités : un travail répété

Une activité n’est pas une transition retardée. C’est un travail répétable lié à la
durée de vie d’un état :

```ts
countdown: {
  activities: { TICK: 'decrement' },
  after: { LAUNCH: { target: '/launched', actions: 'ignite' } },
},
```

L’action s’exécute à chaque passage de l’activité. L’intervalle est piloté par le
délai de même nom. Contrairement à une auto-transition, une activité ne réévalue pas
`always` : c’est donc le bon outil pour un tick pur (décrémenter un compteur,
interroger une source) et le mauvais outil pour un changement de phase qui doit être
réévalué à chaque passage.

La [fusée](/docs/machines/rocket) utilise une activité pour le compte à rebours
T-moins et une transition retardée distincte pour l’allumage.

## Plusieurs transitions retardées

Lorsqu’un état déclare plusieurs transitions `after`, le runtime les évalue par ordre
de délai. Le délai le plus court dont la garde passe l’emporte. Cela permet de
modéliser « chemin rapide si prêt, repli lent sinon » dans un seul état :

```ts
waiting: {
  after: {
    FAST: { guards: 'isReady', target: '/done' },
    SLOW: { target: '/timeout' },
  },
},
```

Comme avec `on`, la garde décide si la transition d’un minuteur est éligible au
moment du déclenchement. Un minuteur dont la garde échoue ne fait pas avancer la
machine.

## Quitter l’état, et le minuteur disparaît

Quitter un état annule chaque minuteur et chaque activité qu’il possède. C’est
pourquoi un handshake peut opposer un événement à un timeout :

```ts
connecting: {
  after: { TIMEOUT: { target: '/error', actions: 'timeout' } },
  on: { SUCCESS: { target: '/online', actions: 'online' } },
},
```

Si `SUCCESS` arrive en premier, la machine entre dans `online` et le `TIMEOUT` en
attente est annulé. Le parcours du [handshake réseau](/docs/machines/network) retrace
les deux issues.

## Pour aller plus loin

- [Hiérarchie et états imbriqués](/docs/hierarchy) — comment l’entrée et la sortie se
  propagent en cascade dans les parents.
- [La boucle du minuteur](/docs/flow-time) — les mêmes règles sous forme de flux pas
  à pas.
- [Pomodoro](/docs/machines/pomodoro) — des états jumeaux et un vrai compte à
  rebours.
- [Lecteur multimédia](/docs/machines/media-player) — délais dynamiques et `always`.
