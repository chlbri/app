---
title: 'Personnage de jeu'
summary:
  "Être en vie est un état parent : le déplacement, le saut et l'attaque héritent
  d'un HIT létal de leur ancêtre."
group: machines
order: 12
machine: character
tags:
  - hiérarchie
  - transitions-héritées
  - actions-entrée
  - gardes
---

## L'idée

Un personnage de jeu est un cas parfait pour la hiérarchie. L'inactivité, le
déplacement, le saut et l'attaque ne sont pas quatre modes indépendants ; ce sont
quatre façons d'être **en vie**. Un coup peut toucher le personnage dans n'importe
lequel d'entre eux, et un coup létal doit terminer tout l'arbre, pas seulement le
sous-état courant.

La machine modélise cela directement :

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-char" role="img" viewBox="0 0 720 220" style="display:block;width:100%;height:auto">
<title>Hiérarchie du personnage : alive avec quatre enfants, plus dead</title>
<style>
#diagram-char text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-char .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-char .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-char .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-char .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-char .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-char .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-char .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-char .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-char .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-char .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-char-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="200" y="20" width="160" height="48" rx="10"/><text class="state" x="280.0" y="44.0" text-anchor="middle" dominant-baseline="central">alive</text>
<rect class="box" x="560" y="20" width="120" height="48" rx="10"/><text class="state" x="620.0" y="44.0" text-anchor="middle" dominant-baseline="central">dead</text>
<rect class="box" x="30" y="140" width="100" height="48" rx="10"/><text class="state" x="80.0" y="164.0" text-anchor="middle" dominant-baseline="central">idle</text>
<rect class="box" x="150" y="140" width="100" height="48" rx="10"/><text class="state" x="200.0" y="164.0" text-anchor="middle" dominant-baseline="central">moving</text>
<rect class="box" x="270" y="140" width="100" height="48" rx="10"/><text class="state" x="320.0" y="164.0" text-anchor="middle" dominant-baseline="central">jumping</text>
<rect class="box" x="400" y="140" width="100" height="48" rx="10"/><text class="state" x="450.0" y="164.0" text-anchor="middle" dominant-baseline="central">attacking</text>
<path class="flow" d="M 280 68 V 100 H 80"/>
<path class="flow" d="M 280 100 H 450"/>
<path class="flow" d="M 80 100 V 136" marker-end="url(#diagram-char-arrow)"/>
<path class="flow" d="M 200 100 V 136" marker-end="url(#diagram-char-arrow)"/>
<path class="flow" d="M 320 100 V 136" marker-end="url(#diagram-char-arrow)"/>
<path class="flow" d="M 450 100 V 136" marker-end="url(#diagram-char-arrow)"/></svg>
</figure>

`HIT` est déclaré une seule fois sur `alive`, et chaque enfant l'hérite.

## Les états

| État              | Signification                    |
| ----------------- | -------------------------------- |
| `alive.idle`      | Immobile.                        |
| `alive.moving`    | Marche ou course.                |
| `alive.jumping`   | En l'air.                        |
| `alive.attacking` | Engagé dans une frappe (900 ms). |
| `dead`            | Le personnage est à terre.       |

## Les événements

| Événement | Signification                                          |
| --------- | ------------------------------------------------------ |
| `MOVE`    | Commencer à se déplacer.                               |
| `RETURN`  | Arrêter de se déplacer et revenir à idle.              |
| `JUMP`    | Quitter le sol.                                        |
| `LAND`    | Revenir à idle après un saut.                          |
| `ATTACK`  | Frapper si l'endurance est d'au moins 20.              |
| `HIT`     | Subir des dégâts ; létal si les HP sont à 20 ou moins. |
| `HEAL`    | Restaurer 30 HP et revenir à idle.                     |
| `REFILL`  | Restaurer 30 points d'endurance sans changer d'état.   |
| `REVIVE`  | Revenir de la mort avec 60 HP et 60 d'endurance.       |

## Flux : le déplacement

1. `alive.idle` reçoit `MOVE` et entre dans `alive.moving`.
2. `RETURN` depuis `moving` entre dans `alive.idle`.
3. `JUMP` depuis `idle` ou `moving` entre dans `alive.jumping`.
4. `LAND` depuis `jumping` entre dans `alive.idle` et écrit un message
   d'atterrissage.

Chaque cible est un chemin complet. Les états enfants ne comptent pas sur un parent
courant implicite.

## Flux : l'attaque

`ATTACK` est déclaré par `idle`, `moving` et `jumping`, toujours avec la même garde :

```ts
ATTACK: { guards: 'canAttack', target: '/alive/attacking' },
```

1. `canAttack` exige `stamina >= 20`.
2. Entrer dans `alive.attacking` exécute l'action d'entrée `spendStamina`, qui
   soustrait 20.
3. L'état arme `RECOVER` (900 ms).
4. Lorsque le minuteur se déclenche, `strike` ajoute 25 XP et revient à `alive.idle`.

Le coût en endurance est une action d'entrée, pas une action de transition, car c'est
une propriété du fait d'**être dans** l'état d'attaque. La garde lit l'endurance
avant que le coût ne soit payé, si bien que la transition est refusée quand le
personnage ne peut pas se la permettre.

## Flux : le coup hérité

`HIT` est déclaré sur `alive`, il est donc disponible depuis chaque enfant :

```ts
alive: {
  on: {
    HIT: [
      { guards: 'lethal', target: '/dead', actions: 'kill' },
      { target: '/alive/idle', actions: 'wound' },
    ],
  },
  states: { /* … */ },
}
```

- Si `hp <= 20`, `lethal` passe et la machine cible `/dead`. Cela sort de tout le
  sous-arbre `alive`, annule le minuteur d'attaque et exécute `kill` (HP mis à 0).
- Sinon, le repli cible `/alive/idle` et exécute `wound`, en soustrayant 20 HP.

Une transition couvre quatre sous-états. Sans hiérarchie, il faudrait la répéter sur
chaque enfant, et un nouvel enfant en serait silencieusement dépourvu.

## Flux : soins et réapparition

- `HEAL` est déclaré sur `alive` ; il revient à `idle` et restaure 30 HP, dans la
  limite de 100.
- `REFILL` est déclaré sur `alive` sans cible ; il ne fait qu'ajouter de l'endurance,
  donc le personnage reste dans le sous-état courant.
- `REVIVE` est déclaré uniquement par `dead` ; il entre dans `alive.idle` et restaure
  60 HP et 60 d'endurance.

La transition de réapparition est le seul chemin de retour dans l'arbre. `dead` n'a
pas de `HIT` hérité, car il n'est pas un enfant de `alive` ; c'est un frère.

## Mécanismes de statechart

### Une transition héritée

Le `HIT` déclaré au niveau du parent est disponible dans les quatre enfants. C'est
l'usage pratique le plus clair des états composés : un danger partagé qui peut
interrompre n'importe quelle activité.

### Des actions d'entrée pour les coûts

`spendStamina` est une action d'entrée sur `attacking`. Toute transition qui entre
dans l'état paie le coût, et une transition qui sort avant que le minuteur ne se
déclenche annule simplement la récupération. La page n'a pas à se rappeler de
soustraire de l'endurance avant d'envoyer `ATTACK`.

### Des cibles imbriquées

Les cibles telles que `/alive/attacking` et `/alive/idle` sont absolues. Elles
rendent impossible toute référence accidentelle à un `dead.idle` ou à un `idle` à la
racine.

### Des gardes pour survivre

`canAttack` et `lethal` sont de purs prédicats sur le contexte. La machine ne peut
pas attaquer sans endurance et ne peut pas survivre à un coup létal, quel que soit ce
que l'interface affiche.

## Essayez sur la page interactive

- Déplacez-vous, sautez et attaquez ; chaque état enfant a son propre visuel.
- Attaquez jusqu'à ce que l'endurance soit basse : `ATTACK` devient indisponible
  quand la garde échoue.
- Encaissez des coups jusqu'à ce que les HP soient à 20 ou moins, puis encaissez-en
  un de plus : le `HIT` du parent envoie tout l'arbre dans `dead`.
- Soignez-vous et rechargez pour continuer ; réapparaissez après la mort pour
  relancer le combat.

## Lisez le code

- [Page interactive](/machines/character)
- [Source de la machine](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/character/character.fsm.ts)
- Concepts associés : [Hiérarchie et états imbriqués](/docs/hierarchy),
  [Actions](/docs/actions), [Gardes](/docs/guards)
