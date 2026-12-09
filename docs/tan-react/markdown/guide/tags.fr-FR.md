---
title: 'Tags'
summary:
  "Des tags qui décrivent l'état actif, comment ils parviennent aux callbacks et
  comment les utiliser sans en faire un état caché."
group: concepts
order: 8
tags:
  - tags
  - metadata
---

## Des tags, pas des états

Un tag est une chaîne attachée à un nœud d'état. Tant que l'état est actif, ses tags
font partie de la configuration active.

```ts
loading: {
  tags: ['busy', 'network'],
  after: { TIMEOUT: '/error' },
},
success: {
  tags: ['done'],
},
```

Les tags répondent à une question différente de `value` :

- `value === 'loading'` demande **quel état exact** est actif.
- `tags.includes('busy')` demande **quel type d'état** est actif.

Un composant qui doit afficher un indicateur de chargement pour chaque phase occupée
peut poser la seconde question sans énumérer `loading`, `processing`, `pouring` et
`spinning`.

## Où les tags sont utiles

### Projection de l'interface

Les tags constituent un vocabulaire stable pour le style et la mise en page :

```tsx
const busy = hooks.state({ selector: snapshot => snapshot.tags.includes('busy') });
```

La page n'a pas besoin de connaître chaque nom d'état occupé. Ajoutez le tag à un
nouvel état, et l'indicateur suit.

### Comportement transversal

Les actions et les gardes reçoivent les tags actifs dans leurs callbacks. Cela rend
les tags utiles pour la journalisation, l'analytique ou une vérification générique du
type « est-ce un état de maintenance ? » :

```ts
actions: {
  announce: ({ tags }) => {
    if (tags.includes('maintenance')) console.info('Service mode');
  },
},
```

### Documentation

Les tags décrivent le rôle d'un état dans un langage métier : `stop` et `go` pour un
feu de circulation, `door` pour les états de la machine à laver qui autorisent
l'interaction avec la porte, `counting` pour les phases du pomodoro qui consomment du
temps.

## Les tags ne sont pas un état

Les tags ne créent pas de configurations de machine distinctes. Deux états peuvent
partager un tag et rester distincts ; un même état peut porter plusieurs tags.

Cela signifie que les tags sont une **aide à la projection**, pas un second système
d'états. Si un tag commence à décider des transitions, il devrait probablement plutôt
être un état ou une garde de contexte. Utilisez les tags pour la présentation, la
journalisation et les requêtes grossières ; utilisez les états et les gardes pour les
décisions comportementales.

## Tags et hiérarchie

Les tags déclarés sur un parent font partie de la configuration active tant que le
parent est actif, tout comme ses transitions. Le
[personnage de jeu](/docs/machines/character) applique les tags `alive` et `dead` ;
la [machine à café](/docs/machines/coffee) applique les tags `busy` et `maintenance`
au niveau où ces rôles ont du sens.

Cela permet à un composant de demander :

```tsx
const inMaintenance = hooks.state({
  selector: snapshot =>
    snapshot.tags.includes('maintenance') || snapshot.tags.includes('failed'),
});
```

sans lister les états de maintenance exacts.

## Une note sur le nommage

Les tags sont des chaînes, donc un même nom peut signifier des choses différentes
selon la machine. Gardez un vocabulaire restreint par machine et documentez-le dans
son parcours. La galerie utilise les tags de manière cohérente :

| Tag           | Signification dans la galerie                     |
| ------------- | ------------------------------------------------- |
| `busy`        | Une phase avec un minuteur ou un résultat externe |
| `done`        | Un état terminal réussi                           |
| `failed`      | Un état rejeté ou en erreur                       |
| `maintenance` | Un état qui nécessite une action d'un opérateur   |
| `timed`       | Un état qui possède une transition `after`        |
| `secure`      | Un état dans un flux sensible à la sécurité       |

## Où aller ensuite

- [États](/docs/states) — le nœud qui possède les tags.
- [Liaisons React](/docs/react) — des sélecteurs sur `snapshot.tags`.
- [Feu de circulation](/docs/machines/traffic-light) — les tags `stop` et `go`.
- [Pomodoro](/docs/machines/pomodoro) — les tags `focus`, `break` et `counting`.
