---
title: 'États'
summary:
  "L'anatomie d'un nœud d'état, les chemins actifs, les valeurs d'état et la règle
  qui sépare les états du contexte."
group: concepts
order: 1
tags:
  - états
  - configuration
---

## Un nœud, pas une variable

Un état est un nœud nommé dans un arbre. La machine se trouve toujours dans
**exactement un chemin** à travers cet arbre. Ce chemin est la réponse complète à la
question « que se passe-t-il en ce moment ? »

```ts
{
  initial: 'idle',
  states: {
    idle: {
      tags: ['ready'],
      on: { FETCH: { target: '/loading', actions: 'begin' } },
    },
    loading: {
      tags: ['busy'],
      after: { TIMEOUT: { target: '/error' } },
    },
    success: { tags: ['done'] },
    error: { tags: ['failed'] },
  },
}
```

La configuration racine déclare `initial: 'idle'`. Au démarrage du service, il entre
dans `idle`. Il y reste jusqu'à ce qu'une transition cible un autre état **déclaré**.
`success` ne peut pas être atteint en définissant une propriété ; il est atteint par
une transition.

## Ce qu'un nœud d'état peut déclarer

| Clé          | Rôle                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------- |
| `initial`    | L'enfant entré automatiquement lorsque cet état est un état composé.                     |
| `states`     | Les états enfants. Leur présence rend le nœud composé.                                   |
| `on`         | Les transitions déclenchées par des événements, disponibles tant que cet état est actif. |
| `after`      | Les transitions différées, armées à l'entrée et annulées à la sortie.                    |
| `always`     | Les transitions sans événement, évaluées à l'entrée avant tout événement.                |
| `entry`      | Les actions exécutées lorsque l'état est entré.                                          |
| `exit`       | Les actions exécutées lorsque l'état est quitté.                                         |
| `tags`       | Les libellés portés par l'état actif, utilisés par l'interface et les callbacks.         |
| `activities` | Un travail répétable lié à la durée de vie de l'état.                                    |

Seuls `states` et `initial` décrivent la structure. Le reste décrit le comportement
attaché à cette structure.

## Un seul chemin actif

Dans une machine plate, l'état actif est un seul nom : `idle`, `loading`, `success`.
Dans une machine composée, la configuration active est le chemin de la racine vers
une feuille :

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-states" role="img" viewBox="0 0 620 200" style="display:block;width:100%;height:auto">
<title>Chemin actif d'un état composé : alive et attacking</title>
<style>
#diagram-states text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-states .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-states .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-states .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-states .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-states .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-states .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-states .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-states .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-states .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-states .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-states-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="40" y="20" width="300" height="160" rx="16"/>
<text class="state" x="60" y="48" text-anchor="start" dominant-baseline="central">alive</text>
<rect class="inner" x="80" y="90" width="220" height="48" rx="10"/><text class="state" x="190.0" y="114.0" text-anchor="middle" dominant-baseline="central">attacking</text>
<path class="flow" d="M 340 44 H 362"/>
<path class="flow" d="M 300 114 H 362"/>
<text class="note" x="370" y="44" text-anchor="start" dominant-baseline="central">le parent est actif</text>
<text class="note" x="370" y="114" text-anchor="start" dominant-baseline="central">l'enfant est actif</text></svg>
</figure>

`alive` et `alive.attacking` sont vrais en même temps. Les transitions du parent
restent disponibles pour l'enfant, sauf si l'enfant déclare le même événement en
premier. Ce point est traité en profondeur dans
[Hiérarchie et états imbriqués](/docs/hierarchy).

## Valeurs d'état et chemins

Le runtime expose la valeur active via `service.value`. Les états atomiques se lisent
comme leur nom ; les états composés se lisent comme une valeur structurée.

Deux notations apparaissent dans l'API, et elles ne sont pas interchangeables :

- **Les cibles de configuration** utilisent des chemins avec des barres obliques :
  `'/loading'`, `'/brewing/extracting'`.
- **Les requêtes de hiérarchie** utilisent des chemins avec des points :
  `hooks.isInside('alive.attacking')`.

La configuration cible un nœud. La requête demande si le chemin actif courant
contient ce nœud. Garder les deux notations séparées évite toute une classe
d'erreurs.

## États finaux

Un état terminal est un nœud normal. Par convention, la famille le nomme `final`,
mais le runtime n'impose pas ce nom. Un état final peut porter des tags et des
transitions — un `RESET` vers l'état initial est un schéma courant dans la galerie :

```ts
done: {
  tags: ['done'],
  on: { RESET: { target: '/idle', actions: 'reset' } },
}
```

« Final » signifie « le flux a atteint sa fin prévue », pas « la machine est morte ».
Le service reste lisible et peut toujours recevoir des événements.

## États versus contexte

C'est la décision de modélisation la plus importante de la bibliothèque :

> Si une valeur change **quelles transitions sont légales**, c'est un état. Si c'est
> un payload qui accompagne, c'est du contexte.

La phase actuelle d'un feu tricolore est un état : elle détermine quelles transitions
sont légales. Le nombre de changements effectués est du contexte : aucune transition
n'en dépend. L'étape actuelle d'un assistant est un état ; l'adresse e-mail saisie
est du contexte.

Modéliser trop de choses comme du contexte produit des drapeaux que les gardes
doivent démêler. Modéliser trop de choses comme des états produit une explosion de
nœuds quasi identiques. Utilisez la règle ci-dessus.

## Mises à jour internes

Une transition sans `target` met à jour le contexte sans quitter l'état :

```ts
idle: {
  on: {
    INSERT: { target: '/credited', actions: 'credit' },
  },
},
credited: {
  on: {
    INSERT: { actions: 'credit' }, // stay in credited, add more money
  },
},
```

Le second `INSERT` est une **transition interne** : il exécute l'action et reste dans
`credited`. Cette distinction compte pour les minuteurs et `always`, et est traitée
dans [Temps : `after` et `always`](/docs/time).

## Un état n'est pas un booléen

La tentation est de garder un booléen à côté de la machine :

```ts
// Don't do this.
const [isLoading, setIsLoading] = useState(false);
service.subscribe(state => setIsLoading(state.value === 'loading'));
```

Il y a maintenant deux sources de vérité, et elles peuvent diverger pendant un rendu.
Sélectionnez plutôt l'état :

```tsx
const hooks = useService(service);
const value = hooks.state({ selector: state => state.value });
const isLoading = value === 'loading';
```

Le booléen dérivé est acceptable — il est calculé à partir de la machine à chaque
rendu. La copie stockée ne l'est pas.

## Où aller ensuite

- [Événements et transitions](/docs/transitions) — comment l'état actif se déplace.
- [Hiérarchie et états imbriqués](/docs/hierarchy) — les nœuds composés en
  profondeur.
- [Tags](/docs/tags) — les métadonnées attachées aux états.
- [Machine à café](/docs/machines/coffee) — un état composé avec un parcours ordonné.
