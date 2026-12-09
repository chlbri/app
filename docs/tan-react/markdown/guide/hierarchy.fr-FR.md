---
title: 'Hiérarchie et états imbriqués'
summary:
  "États composés, transitions héritées, chemins complets, ordre d'entrée et de
  sortie et la différence entre les chemins de configuration et les requêtes de
  hiérarchie."
group: concepts
order: 7
tags:
  - hierarchy
  - compound-states
---

## Pourquoi imbriquer

Certains comportements n'existent que tant qu'une condition plus large est vraie. Un
personnage ne peut rester immobile, se déplacer, sauter ou attaquer **que tant qu'il
est en vie**. Une machine à café ne peut moudre, extraire ou verser **que pendant la
préparation**.

L'imbrication l'exprime directement :

```ts
{
  initial: 'alive',
  states: {
    alive: {
      initial: 'idle',
      on: { HIT: /* inherited by every child */ },
      states: {
        idle: { on: { MOVE: '/alive/moving' } },
        moving: { on: { RETURN: '/alive/idle' } },
        jumping: {},
        attacking: {},
      },
    },
    dead: { on: { REVIVE: '/alive/idle' } },
  },
}
```

`alive` est un **état composé**. Son enfant actif est toujours exactement l'un de
`idle`, `moving`, `jumping` ou `attacking`. Le chemin actif de la machine est `alive`
plus cet enfant. Entrer dans `alive` entre automatiquement dans son enfant `initial`.

## Transitions héritées

Une transition déclarée sur un parent est disponible pour ses enfants :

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

Comme `HIT` est déclaré sur `alive`, il fonctionne depuis `idle`, `moving`, `jumping`
et `attacking`. Un coup létal cible `/dead`, ce qui fait sortir de tout le sous-arbre
`alive`. Voilà le [personnage de jeu](/docs/machines/character) en une phrase :
**être en vie est un état parent**.

Un enfant peut remplacer la transition héritée en déclarant le même événement. La
déclaration de l'enfant l'emporte tant que l'enfant est actif.

## Chemins complets

Les cibles à l'intérieur d'une machine composée utilisent des chemins absolus :

```ts
target: '/alive/attacking';
target: '/brewing/extracting';
```

Il n'y a pas de « parent courant » implicite pour une cible. Les chemins absolus
rendent la destination non ambiguë même lorsqu'un même nom d'enfant existe sous
différents parents.

## Cascade d'entrée et de sortie

Entrer dans un état composé entre d'abord dans le parent, puis dans son enfant
`initial`, de façon récursive jusqu'à atteindre une feuille. Sortir d'un état composé
sort d'abord des descendants actifs, puis du parent.

Les minuteurs et les activités suivent la même durée de vie. Si `brewing/extracting`
déclare un `after`, quitter `brewing` l'annule — même si la transition cible un état
en dehors du parent. C'est pourquoi annuler une préparation en pleine extraction ne
laisse pas de minuteur fantôme.

## Actions au niveau du parent

Un parent peut réagir à un événement en quittant tout le sous-arbre :

```ts
brewing: {
  initial: 'grinding',
  on: {
    CANCEL: { target: '/ready', actions: ['discard', 'shakeCup'] },
  },
  states: {
    grinding: { after: { GRIND: '/brewing/extracting' } },
    extracting: { after: { EXTRACT: '/brewing/pouring' } },
    pouring: { after: { POUR: { target: '/ready', actions: 'finish' } } },
  },
}
```

`CANCEL` n'est pas répété sur chaque enfant. C'est une propriété de la préparation.
La [machine à café](/docs/machines/coffee) s'en sert pour faire de l'annulation une
seule sortie déclarée au lieu de trois sorties dupliquées.

## Deux notations, deux usages

| Notation     | Exemple                 | Utilisée pour                                               |
| ------------ | ----------------------- | ----------------------------------------------------------- |
| Chemin slash | `'/brewing/extracting'` | Le `target` d'une transition dans la configuration          |
| Chemin point | `'brewing.extracting'`  | Les requêtes de hiérarchie dans les composants et les tests |

Le chemin slash nomme un nœud de destination. Le chemin point demande si la
configuration active se trouve à l'intérieur d'un nœud.

```tsx
const hooks = useService(service);
const brewing = hooks.isInside('brewing.extracting');
```

`service.value` expose la configuration active ; `isInside` est la requête
ergonomique pour un composant qui n'a besoin que d'une réponse oui/non.

## Hiérarchie et contexte

Tous les états imbriqués partagent le contexte de la machine. L'imbrication ne crée
pas une nouvelle portée de contexte. Si un enfant a besoin de données, il les lit
dans le même contexte typé ; s'il a besoin de données privées pour un acteur, c'est
le canal séparé `pContext`.

Ce contexte partagé est un atout : une action d'entrée du parent peut préparer des
données que chaque enfant utilise, et une transition du parent peut lire ces mêmes
données dans une garde.

## Quand imbriquer

Imbriquez lorsque les enfants partagent une précondition ou une transition :

- tous les enfants de `alive` partagent `HIT` ;
- tous les enfants de `brewing` partagent `CANCEL` et `POWER` ;
- tous les enfants de `transport` partagent le volume.

N'imbriquez pas uniquement pour regrouper des noms. Si les enfants n'ont aucun
comportement partagé, des états frères sont plus simples et produisent des valeurs
plus plates.

## Où aller ensuite

- [États](/docs/states) — la forme du nœud.
- [Tags](/docs/tags) — les tags qui suivent le chemin actif.
- [Machine à café](/docs/machines/coffee) — un parcours de préparation composé.
- [Personnage de jeu](/docs/machines/character) — un `HIT` hérité et une sortie
  létale.
