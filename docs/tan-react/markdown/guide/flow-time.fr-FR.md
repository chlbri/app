---
title: 'La boucle du minuteur'
summary:
  'Comment les délais sont armés, déclenchés, annulés et réarmés — y compris le piège
  de l’auto-transition et le motif des états jumeaux.'
group: flows
order: 3
tags:
  - flow
  - time
  - after
---

## Le temps fait partie du modèle de transition

Une transition retardée n’est pas une tâche d’arrière-plan. C’est une transition dont
le déclencheur n’est pas envoyé par la page. Le runtime possède le minuteur, et la
durée de vie de ce minuteur est exactement celle de l’état.

## Entrer dans un état arme ses minuteurs

Lorsqu’un état est activé, le runtime inspecte sa table `after` :

```ts
loading: {
  after: {
    TIMEOUT: { target: '/error', actions: 'timeout' },
  },
},
```

Il résout le délai nommé `TIMEOUT` depuis `options.delays`, crée un minuteur et
poursuit son chemin. L’état est désormais actif **et** chronométré. La page n’a rien
d’autre à démarrer.

Si l’état déclare plusieurs transitions `after`, le runtime les évalue par ordre de
délai. Le délai le plus court dont la garde passe l’emporte.

## Déclencher un minuteur

Lorsque le minuteur arrive à échéance, le runtime le traite comme un événement
interne :

1. sélectionner la transition retardée ;
2. exécuter ses actions ;
3. quitter le chemin courant et entrer dans la cible ;
4. stabiliser `always` ;
5. notifier les abonnés.

La page ne fait aucun polling. Elle se contente de rendre le nouvel instantané
lorsqu’il arrive.

## Quitter un état annule ses minuteurs

C’est la garantie qui rend le temps sûr :

```ts
connecting: {
  after: { TIMEOUT: { target: '/error' } },
  on: { SUCCESS: { target: '/online' } },
},
```

Si `SUCCESS` arrive avant le minuteur, la machine quitte `connecting` et le `TIMEOUT`
en attente est annulé. Il ne peut pas se déclencher plus tard et ramener la machine
vers `error`.

La même règle s’applique aux états composés : quitter un parent annule les minuteurs
de ses enfants actifs. Une infusion annulée ne laisse pas de minuteur d’extraction
fantôme.

## Le piège de l’auto-transition

Il est tentant d’écrire une horloge à tic-tac comme ceci :

```ts
countdown: {
  after: { TICK: { target: '/countdown', actions: 'decrement' } },
},
```

Le premier tick se déclenche, décrémente et cible à nouveau `countdown`. Dans ce
runtime, une transition qui cible son propre état est **interne** : l’état n’est pas
réactivé, donc le `TICK` suivant n’est jamais armé. L’horloge s’arrête après un seul
tick.

Ce n’est pas un bug ; c’est la même règle qui permet à une transition interne de
mettre à jour le contexte sans exécuter les actions d’entrée. Le runtime ne peut pas
savoir si vous vouliez « mettre à jour et rester » ou « redémarrer le minuteur ». Il
choisit la première option, de façon cohérente.

## La boucle des états jumeaux

Pour obtenir un tick répété, la machine doit quitter la phase puis y revenir
immédiatement :

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-ft" role="img" viewBox="0 0 500 210" style="display:block;width:100%;height:auto">
<title>Boucle de minuteur à états jumeaux entre focus et checkFocus</title>
<style>
#diagram-ft text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-ft .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-ft .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-ft .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-ft .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-ft .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-ft .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-ft .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-ft .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-ft .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-ft .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-ft-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="30" y="50" width="120" height="48" rx="10"/><text class="state" x="90.0" y="74.0" text-anchor="middle" dominant-baseline="central">focus</text>
<rect class="box" x="280" y="50" width="160" height="48" rx="10"/><text class="state" x="360.0" y="74.0" text-anchor="middle" dominant-baseline="central">checkFocus</text>
<path class="flow" d="M 150 74 H 276" marker-end="url(#diagram-ft-arrow)"/>
<text class="event" x="213" y="60" text-anchor="middle" dominant-baseline="central">(TICK)</text>
<path class="flow" d="M 360 98 V 160 H 90 V 102" marker-end="url(#diagram-ft-arrow)"/>
<text class="event" x="225" y="150" text-anchor="middle" dominant-baseline="central">(always)</text></svg>
</figure>

```ts
focus: {
  after: { TICK: { target: '/checkFocus', actions: 'decrement' } },
  always: [
    { guards: 'timeUp', target: '/shortBreak', actions: 'complete' },
  ],
},
checkFocus: {
  always: [
    { guards: 'timeUp', target: '/shortBreak', actions: 'complete' },
    '/focus',
  ],
},
```

Chaque passage quitte `focus` puis y revient, ce qui réarme `TICK` et réévalue
`always`. La valeur publique revient à `focus` si vite que la page n’a jamais besoin
de rendre `checkFocus` comme une phase distincte.

Le [pomodoro](/docs/machines/pomodoro) l’utilise pour la concentration, la pause
courte et la pause longue. Le [lecteur multimédia](/docs/machines/media-player)
applique le même motif au passage d’une piste à l’autre :
`playing → advancing → playing`.

## Les activités sont un autre outil

Une activité répète un travail à intervalle régulier sans réactiver l’état :

```ts
countdown: {
  activities: { TICK: 'decrement' },
  after: { LAUNCH: { target: '/launched', actions: 'ignite' } },
},
```

L’action s’exécute à chaque passage, mais `always` n’est **pas** réévalué. Utilisez
une activité pour un tick pur — décrémenter un compteur, interroger une source — et
les états jumeaux lorsque la décision de phase elle-même doit être reconsidérée à
chaque passage.

La [fusée](/docs/machines/rocket) utilise une activité pour le compte à rebours
T-moins et une transition retardée distincte pour l’allumage.

## `always` est évalué à l’entrée

`always` n’est pas un observateur. Il s’exécute :

- après l’entrée dans un état ;
- après la stabilisation d’une transition ;
- mais pas en continu tant que l’état reste actif.

Si une valeur change pendant que l’état est actif, la machine doit recevoir un
événement ou réactiver l’état avant que les gardes `always` soient reconsidérées. Les
états jumeaux sont un moyen de forcer cette réactivation.

## Une trace complète de minuteur

```text
start()
  └─ enter `focus`
       ├─ run entry actions
       ├─ arm TICK (1 s)
       └─ evaluate always (not time up)

1 s later
  └─ TICK fires
       ├─ run decrement
       ├─ exit `focus`
       ├─ enter `checkFocus`
       ├─ evaluate always
       │    ├─ time up → break
       │    └─ not yet → target `/focus`
       └─ enter `focus`
            ├─ arm TICK again
            └─ evaluate always
```

Chaque seconde est une nouvelle entrée, un nouveau minuteur et une nouvelle
évaluation de garde. La boucle continue jusqu’à ce que la garde l’envoie vers une
pause.

## Pour aller plus loin

- [Temps : `after` et `always`](/docs/time) — la référence du concept.
- [Pomodoro](/docs/machines/pomodoro) — le compte à rebours à états jumeaux, au
  complet.
- [Handshake réseau](/docs/machines/network) — une course entre un événement et un
  timeout.
- [Lancement de fusée](/docs/machines/rocket) — les activités aux côtés des
  transitions retardées.
