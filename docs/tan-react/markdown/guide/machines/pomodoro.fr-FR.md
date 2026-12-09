---
title: 'Pomodoro'
summary:
  'Un vrai compte à rebours avec des états jumeaux : chaque top rentre à nouveau dans
  la phase, réarme le minuteur et réévalue les gardes de phase.'
group: machines
order: 14
machine: pomodoro
tags:
  - états jumeaux
  - always
  - transitions retardées
  - état de pause
---

## L’idée

Un minuteur pomodoro est une petite horloge avec une grande règle : **le temps est
une donnée en mouvement**. `remaining` relève du contexte, mais la phase —
concentration, pause courte, pause longue, suspension — est un état. La mise en pause
est un état, pas un booléen, car un bloc de concentration suspendu et une pause
suspendue ne se comportent pas de la même façon à la reprise.

La machine est aussi l’exemple le plus clair de la galerie pour une subtilité du
runtime : une transition retardée qui cible son propre état est interne, elle ne
réarme donc pas le minuteur. La solution est une paire d’états jumeaux par phase.

## Les états

| État         | Signification                                   |
| ------------ | ----------------------------------------------- |
| `idle`       | Rien ne décompte.                               |
| `focus`      | Un bloc de concentration décompte (25 tops).    |
| `checkFocus` | Le jumeau qui collecte un top de concentration. |
| `shortBreak` | Une pause courte décompte (5 tops).             |
| `checkShort` | Le jumeau qui collecte un top de pause courte.  |
| `longBreak`  | Une pause longue décompte (15 tops).            |
| `checkLong`  | Le jumeau qui collecte un top de pause longue.  |
| `paused`     | La phase courante est suspendue.                |

## Les événements

| Événement | Signification                                 |
| --------- | --------------------------------------------- |
| `START`   | Démarrer un bloc de concentration.            |
| `PAUSE`   | Suspendre la phase de décompte courante.      |
| `RESUME`  | Reprendre la phase stockée dans le contexte.  |
| `SKIP`    | Sauter la phase courante et revenir au repos. |
| `RESET`   | Réinitialiser tout le minuteur.               |

## Flux : démarrage

1. `idle` reçoit `START` et entre dans `focus` avec `setFocus`.
2. `setFocus` définit `remaining: 25`, `phase: 'focus'` et écrit un message.
3. L’entrée dans `focus` arme `TICK` (1 s) et évalue `always`. Aucune garde ne passe
   encore, la machine reste donc dans `focus`.

## Flux : un top

C’est le cœur de la machine :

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

1. `TICK` se déclenche après une seconde.
2. `decrement` diminue `remaining`.
3. La machine entre dans `checkFocus`.
4. `checkFocus` évalue `always` :
   - si `longBreakDue`, entrer dans `longBreak` ;
   - sinon, si `timeUp`, entrer dans `shortBreak` ;
   - sinon, cibler `/focus`.
5. Cibler `/focus` **rentre à nouveau** dans la phase, ce qui réarme `TICK` et
   réévalue les gardes.

La valeur publique n’affiche `checkFocus` que très brièvement ; la page n’a jamais à
le rendre comme une phase distincte visible par l’utilisateur.

## Flux : les pauses

- `shortBreak` et `longBreak` suivent le même schéma de jumeaux avec `checkShort` et
  `checkLong`.
- Lorsque `timeUp` passe, ils ciblent `/focus` et exécutent à nouveau `setFocus`.
- `longBreakDue` est :

```ts
guards: {
  longBreakDue: ({ context }) =>
    context.remaining <= 0 && (context.sessions + 1) % 4 === 0,
}
```

Après quatre sessions de concentration terminées, la pause est longue. Le compteur de
sessions vit dans le contexte, mais la phase de pause est un état.

## Flux : pause et reprise

1. Toute phase de décompte accepte `PAUSE` et entre dans `paused`. L’action stocke le
   nom de la phase (`focus`, `short` ou `long`) et écrit un message.
2. L’entrée dans `paused` annule le minuteur `TICK` en attente parce que l’état de
   décompte a été quitté.
3. `RESUME` a trois candidats gardés : `phaseFocus`, `phaseShort`, `phaseLong`.
4. Le candidat correspondant rentre à nouveau dans la phase correspondante et exécute
   `resumed`.
5. La réentrée réarme `TICK` et le compte à rebours reprend à partir de `remaining`.

Le temps restant est conservé dans le contexte. Mettre en pause n’est pas
réinitialiser.

## Flux : saut et réinitialisation

`SKIP` et `RESET` sont déclarés à la racine, ils fonctionnent donc depuis n’importe
quel état :

- `SKIP` cible `idle`, définit `remaining: 0`, incrémente `sessions` et écrit un
  message.
- `RESET` cible `idle`, restaure `remaining: 25`, efface `sessions` et `totalFocus`,
  et réinitialise la phase.

Les deux transitions annulent tout `TICK` en attente parce qu’elles quittent l’état
de décompte.

## Mécanismes des statecharts

### Des états jumeaux

L’état jumeau n’existe que pour forcer une sortie et une réentrée de la phase de
décompte. La transition retardée doit quitter l’état ; une cible sur soi-même serait
interne, le minuteur ne serait donc jamais réarmé et `always` ne s’exécuterait plus
jamais. `checkFocus`, `checkShort` et `checkLong` sont ce saut nécessaire.

### `always` comme commutateur de phase

Les tableaux `always` implémentent la décision à zéro. Ils sont évalués à l’entrée,
une fois par top, parce que le jumeau rentre à nouveau dans la phase. L’ordre compte
: `longBreakDue` implique `timeUp`, il doit donc être vérifié en premier.

### La pause est un état

`paused` n’est pas un booléen. Il a ses propres transitions, gardes et actions de
message. Un bloc de concentration suspendu peut reprendre vers `focus` ; une pause
suspendue reprend vers son état de pause. La phase n’est stockée dans le contexte que
pour choisir la cible de reprise.

### Le temps comme contexte

`remaining`, `sessions` et `totalFocus` sont des nombres du contexte. Ils pilotent
les gardes et l’affichage, mais ne créent pas d’états. La phase elle-même est
toujours un état.

## Essayez sur la page interactive

- Appuyez sur `START` et regardez le compteur descendre d’une seconde à la fois.
- Mettez en pause pendant une phase de concentration, attendez, puis reprenez : le
  temps restant est conservé.
- Terminez quatre sessions de concentration pour voir la pause longue.
- Appuyez sur `SKIP` pendant une phase : le minuteur revient au repos et incrémente
  le nombre de sessions.

## Lisez le code

- [Page interactive](/machines/pomodoro)
- [Source de la machine](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/pomodoro/-machine.ts)
- Concepts associés : [La boucle du minuteur](/docs/flow-time),
  [Temps : `after` et `always`](/docs/time), [Gardes](/docs/guards)
