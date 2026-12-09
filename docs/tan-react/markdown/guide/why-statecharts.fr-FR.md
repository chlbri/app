---
title: 'Pourquoi les statecharts'
summary:
  'Pourquoi des booléens dispersés créent des interfaces impossibles, et comment une
  modélisation à un seul état à la fois élimine des classes entières de bugs dès la
  conception.'
group: start
order: 2
tags:
  - concepts
  - statecharts
---

## Le piège des drapeaux

La plupart des interfaces commencent par quelques booléens innocents :

```ts
let isLoading = false;
let hasError = false;
let isIdle = true;
let isAuthenticated = false;
```

Chaque drapeau est facile à écrire et facile à lire isolément. Ensemble, ils
décrivent un monde bien plus vaste — et majoritairement illégal. Rien n'empêche
`isLoading && isIdle`, un spinner affiché par-dessus une bannière d'erreur, ou une
seconde requête alors que la première est encore en cours. Chaque nouveau drapeau
multiplie les combinaisons, et chaque combinaison est un endroit où l'interface peut
se contredire elle-même.

La correction habituelle consiste à ajouter encore des drapeaux : `hasLoadedOnce`,
`isRetrying`, `wasCancelled`. L'espace d'états croît plus vite que le code. Les
relecteurs ne peuvent pas énumérer les combinaisons, si bien que les bugs sont
découverts par les utilisateurs en production.

## Un seul état à la fois

Une machine à états finis remplace les drapeaux par un fait unique :

> Le système se trouve dans exactement **un état** à la fois, et seuls les
> **événements** déclarés peuvent le faire passer à un autre état.

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-why" role="img" viewBox="0 0 700 230" style="display:block;width:100%;height:auto">
<title>Un seul état à la fois : idle, loading, success ou error</title>
<style>
#diagram-why text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-why .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-why .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-why .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-why .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-why .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-why .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-why .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-why .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-why .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-why .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-why-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="40" y="80" width="100" height="48" rx="10"/><text class="state" x="90.0" y="104.0" text-anchor="middle" dominant-baseline="central">idle</text>
<rect class="box" x="250" y="80" width="120" height="48" rx="10"/><text class="state" x="310.0" y="104.0" text-anchor="middle" dominant-baseline="central">loading</text>
<rect class="box" x="530" y="50" width="120" height="44" rx="10"/><text class="state" x="590.0" y="72.0" text-anchor="middle" dominant-baseline="central">success</text>
<rect class="box" x="530" y="130" width="120" height="44" rx="10"/><text class="state" x="590.0" y="152.0" text-anchor="middle" dominant-baseline="central">error</text>
<path class="flow" d="M 140 104 H 246" marker-end="url(#diagram-why-arrow)"/>
<text class="event" x="193" y="90" text-anchor="middle" dominant-baseline="central">FETCH</text>
<path class="flow" d="M 370 104 H 450"/>
<path class="flow" d="M 450 72 V 152"/>
<path class="flow" d="M 450 72 H 526" marker-end="url(#diagram-why-arrow)"/>
<path class="flow" d="M 450 152 H 526" marker-end="url(#diagram-why-arrow)"/>
<text class="event" x="450" y="57" text-anchor="middle" dominant-baseline="central">SUCCESS / FAILURE</text>
<path class="flow" d="M 310 128 V 190 H 90 V 132" marker-end="url(#diagram-why-arrow)"/>
<text class="event" x="200" y="180" text-anchor="middle" dominant-baseline="central">CANCEL</text></svg>
</figure>

`idle && loading` est désormais impossible **par construction**. Les situations
légales sont écrites une fois pour toutes, et le runtime refuse toutes les autres. La
question « que fait l'interface ? » a une seule réponse, et non une combinaison de
booléens.

## Un exemple concret

Prenons un bouton de téléchargement. Avec des drapeaux, la logique de rendu devient
une liste de vérifications :

```tsx
if (isLoading && !hasError && !isComplete) {
  return <Spinner />;
}
if (hasError && !isLoading) {
  return <RetryButton />;
}
if (isComplete && !isLoading) {
  return <OpenFileButton />;
}
// ...and what if two flags are true?
```

Avec une machine, le même bouton lit une seule valeur :

```tsx
const state = service.value; // 'idle' | 'downloading' | 'complete' | 'failed'
```

Les branches impossibles disparaissent. Le bouton ne pose pas quatre questions ; il
demande dans quel état se trouve la machine.

## Ce qu'apporte un statechart

Une simple machine à états finis est déjà utile. Un **statechart** l'enrichit avec
les fonctionnalités dont le logiciel réel a besoin :

- **Hiérarchie** — un état peut contenir des états enfants, et les enfants héritent
  des transitions déclarées sur le parent.
- **Gardes** — une transition peut être conditionnelle, et les premiers candidats
  l'emportent.
- **État étendu (contexte)** — des données typées qui accompagnent la machine sans
  devenir un état, mises à jour uniquement via `assign`.
- **Transitions différées** — le temps peut faire avancer la machine (`after`), et
  quitter l'état annule le minuteur.
- **Transitions sans événement** — `always` repositionne la machine immédiatement à
  l'entrée.
- **Activités** — un travail répétable lié à la durée de vie d'un état.
- **Acteurs** — des émetteurs que la machine écoute et des machines enfants avec
  lesquelles elle dialogue.

Ce ne sont pas des ajouts greffés sur un remplacement de booléens. C'est la raison
pour laquelle un statechart reste lisible lorsque le comportement est réellement
complexe.

## Ce que le modèle vous apporte

1. **Les états impossibles disparaissent.** Un feu vert et un feu rouge ne peuvent
   pas être actifs tous les deux si `green` et `red` sont des états frères.
2. **Le comportement est inspectable.** La configuration est une donnée. Vous pouvez
   l'afficher, la comparer, tester les transitions directement et demander « quels
   événements sont légaux ici ? » sans exécuter l'interface.
3. **Les types sont dérivés, pas répétés.** Les payloads d'événements, les champs de
   contexte, les tags et les chemins d'état proviennent tous d'un seul schéma.
   Ajouter un état suffit à mettre le compilateur à jour immédiatement.
4. **Les tests sont des séquences, pas des suppositions de temporisation.** Le même
   service qui affiche la page peut être démarré, recevoir des événements et être
   vérifié de manière déterministe.
5. **L'interface devient une projection.** Un composant lit l'état actif et envoie
   des événements. Il ne possède pas les règles.

## Quand une machine est superflue

Un statechart ne remplace pas chaque `useState`. Si une valeur est véritablement une
valeur unique et indépendante, sans règles — un champ de texte, un curseur de volume,
un sélecteur de couleur —, un état ordinaire suffit.

Le modèle se justifie lorsque **l'ordre des opérations compte** :

- un paiement qui ne peut pas expédier un panier vide ;
- une porte qui ne peut pas se verrouiller pendant qu'elle est ouverte ;
- un flux d'authentification avec un budget de tentatives ;
- un lecteur multimédia dont les commandes de transport et les métadonnées de piste
  ne doivent pas se contredire ;
- un compte à rebours où le temps lui-même fait partie du comportement.

Si vous pouvez décrire la fonctionnalité comme « ces étapes, dans cet ordre, avec ces
conditions », c'est un bon candidat.

## Comment cette famille l'implémente

Les chapitres [Concepts fondamentaux](/docs/states) du guide associent chaque idée à
un élément de la bibliothèque. En bref :

| Idée du statechart  | Élément dans `@bemedev/app*`                               |
| ------------------- | ---------------------------------------------------------- |
| État                | un nœud sous `states`, avec un `initial` facultatif        |
| Événement           | une clé sous `on`, typée par `eventsMap`                   |
| Transition          | `{ target, guards, actions }` sous `on`, `after`, `always` |
| Contexte            | un schéma `context` plus des actions `assign`              |
| Garde               | un nom dans la config, un prédicat dans `options.guards`   |
| Action              | un nom dans la config, une fonction dans `options.actions` |
| Déplacement différé | `after` plus un délai nommé dans `options.delays`          |
| Runtime             | `interpret(machine)` renvoie un service                    |

Les chapitres suivants détaillent chaque ligne. Les
[parcours de machines](/docs/machines) montrent ensuite toute la table en action,
dans vingt domaines différents.
