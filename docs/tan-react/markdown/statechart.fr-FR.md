---
title: 'Le concept de statechart'
summary:
  'États, transitions, gardes, acteurs — le modèle statechart expliqué depuis zéro,
  mis en correspondance avec les tokens de @bemedev/app*.'
kind: guide
level: beginner
tags:
  - concepts
  - statecharts
date: '2025-11-30'
author: chlbri
order: 1
---

# Le concept de statechart

Les statecharts sont l’une des façons les plus anciennes et les plus éprouvées de
modéliser un comportement avec des données. Ce document explique le concept depuis
zéro, puis associe chaque idée au token utilisé par la famille `@bemedev/app*`.

---

## 1. Pourquoi pas des booléens ?

La plupart du code d’interface et de service suit le comportement avec des drapeaux
approximatifs :

```typescript
let isLoading = false;
let hasError = false;
let isIdle = true;
```

Rien n’empêche des combinaisons impossibles — `isIdle && isLoading`, un spinner
pendant qu’une bannière d’erreur est ouverte, une seconde requête pendant que la
première est en cours. Chaque nouveau drapeau multiplie la surface de revue, et
chaque bug est une combinaison à laquelle personne n’a pensé.

Une **machine à états finis** remplace les drapeaux par une seule idée :

> Le système est dans exactement **un état** à la fois, et seuls des **événements**
> déclarés peuvent le faire passer à un autre état.

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-sc" role="img" viewBox="0 0 700 230" style="display:block;width:100%;height:auto">
<title>Un seul état à la fois : idle, loading, success ou error</title>
<style>
#diagram-sc text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-sc .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-sc .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-sc .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-sc .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-sc .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-sc .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-sc .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-sc .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-sc .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-sc .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-sc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="40" y="80" width="100" height="48" rx="10"/><text class="state" x="90.0" y="104.0" text-anchor="middle" dominant-baseline="central">idle</text>
<rect class="box" x="250" y="80" width="120" height="48" rx="10"/><text class="state" x="310.0" y="104.0" text-anchor="middle" dominant-baseline="central">loading</text>
<rect class="box" x="530" y="50" width="120" height="44" rx="10"/><text class="state" x="590.0" y="72.0" text-anchor="middle" dominant-baseline="central">success</text>
<rect class="box" x="530" y="130" width="120" height="44" rx="10"/><text class="state" x="590.0" y="152.0" text-anchor="middle" dominant-baseline="central">error</text>
<path class="flow" d="M 140 104 H 246" marker-end="url(#diagram-sc-arrow)"/>
<text class="event" x="193" y="90" text-anchor="middle" dominant-baseline="central">FETCH</text>
<path class="flow" d="M 370 104 H 450"/>
<path class="flow" d="M 450 72 V 152"/>
<path class="flow" d="M 450 72 H 526" marker-end="url(#diagram-sc-arrow)"/>
<path class="flow" d="M 450 152 H 526" marker-end="url(#diagram-sc-arrow)"/>
<text class="event" x="450" y="57" text-anchor="middle" dominant-baseline="central">SUCCESS / ERROR</text>
<path class="flow" d="M 310 128 V 190 H 90 V 132" marker-end="url(#diagram-sc-arrow)"/>
<text class="event" x="200" y="180" text-anchor="middle" dominant-baseline="central">CANCEL</text></svg>
</figure>

`idle && loading` est désormais **impossible par construction**. L’ensemble des
situations légales est écrit une fois pour toutes, et TypeScript le fait respecter
ensuite.

Un **statechart** étend cela avec ce dont un logiciel réel a besoin : des états
imbriqués (hiérarchiques), des transitions gardées, des transitions différées, des
activités de longue durée, des acteurs externes et un état étendu (le contexte).
C’est le modèle implémenté par `@bemedev/app`.

---

## 2. Le vocabulaire

### 2.1 Les états

Un état est un nœud nommé dans un arbre. La machine se trouve toujours sur
**exactement un chemin** dans cet arbre.

```typescript
{
  initial: 'active',
  states: {
    active: {
      initial: 'speed_low',
      states: {
        speed_low: {},
        speed_high: {},
      },
    },
  },
}
```

`active.speed_low` est une position légale. L’imbrication exprime « ces états
n’existent que tant que celui-là est actif » — les sous-états héritent de chaque
transition déclarée sur leur parent.

### 2.2 Événements et transitions

Les événements sont des signaux envoyés depuis l’extérieur : `service.send('FETCH')`.
Une transition relie un événement à un état cible, en exécutant éventuellement des
gardes et des actions :

```typescript
on: {
  FETCH: { guards: 'canFetch', actions: 'startRequest', target: '/loading' },
}
```

Seules les transitions de l’état actif peuvent réagir. Un événement sans transition
correspondante est simplement ignoré — **aucun plantage, aucun effet de bord appliqué
à moitié**. Utilisez `service.can('FETCH')` (ou le hook React `useCan`) pour le
tester au préalable.

### 2.3 État étendu — le contexte

Certaines données sont trop ouvertes pour des états (un compteur, une liste de logs,
un token). C’est le **contexte** : des données typées qui vivent à côté de la
machine, mises à jour **uniquement** via des actions `assign`, lisibles depuis chaque
callback et chaque binding.

```typescript
context: type({ count: 'number' });
actions: {
  increment: assign('count', ({ context }) => context.count + 1);
}
```

Règle empirique : si la donnée change **quelles** transitions sont légales,
modélisez-la comme un état ; si c’est un payload qui accompagne, gardez-le dans le
contexte.

### 2.4 Les gardes

Une garde est un prédicat nommé qui décide si une transition peut se déclencher. Les
candidates sont évaluées **de haut en bas et la première qui passe l’emporte** :

```typescript
RESPOND: [
  { guards: 'isOk', target: '/success' },
  { guards: 'isRetry', target: '/loading' },
  '/error', // fallback — no guard
];
```

Les gardes sont de pures questions sur `{ context, event, value, tags }` — elles ne
mutent jamais rien. La composition (`and`, `or`) est disponible via `guardBatch`.

### 2.5 Les actions

Les actions sont le seul endroit où des effets se produisent : elles assignent le
contexte, parlent aux enfants avec `sendTo`, renvoient des événements ou appellent le
monde extérieur de façon synchrone. Le travail asynchrone se déclare sur l'état comme
un **acteur promesse**, pas dans une action. Les états déclarent aussi des actions
`entry` et `exit`. Dans les configurations, les actions apparaissent sous forme de
**noms** ; les implémentations sont attachées séparément. C’est ce qui rend une
configuration sérialisable et testable.

### 2.6 Transitions différées — `after`

Certaines transitions ne sont pas déclenchées par des événements mais par le
**temps**. `after` déclenche une transition une fois qu’un délai nommé s’est écoulé ;
quitter l’état annule la minuterie.

```typescript
loading: {
  after: {
    TIMEOUT: '/error';
  }
}
// options: delays: { TIMEOUT: 8000 }
```

Lorsque plusieurs délais sont déclarés, **le plus court dont la garde passe
l’emporte**. Les délais peuvent être des fonctions de l’état courant (`RETRY_DELAY`
qui croît avec `context.retryCount`) et prennent en charge des bornes min/max.

### 2.7 Transitions sans événement — `always`

`always` est réévalué à chaque entrée dans un état, **avant** tout événement : une
porte façon routeur qui repositionne immédiatement la machine.

```typescript
gate: {
  always: [
    { guards: 'isAdmin', target: '/adminDashboard' },
    { guards: 'isLoggedIn', target: '/dashboard' },
    '/login',
  ],
}
```

### 2.8 Les activités

Une activité est un travail de longue durée et répétable, lié à la durée de vie d’un
état : polling, progression d’upload, animations. Elle démarre à l’entrée, peut être
mise en pause, reprise ou arrêtée, et son intervalle **recalcule son délai à chaque
passage** (cadence dynamique). Elle est détruite à la sortie de l’état — aucun
minuteur ne reste actif.

### 2.9 Les acteurs — émetteurs et enfants

Le modèle unifié d’acteurs couvre tout ce qui est externe :

- **Émetteurs** — des flux avec pause que la machine _écoute_ (WebSockets, sources
  d’événements, observables). La machine traite leurs événements `next`, `error` et
  `complete` comme n’importe quel autre événement. Les émetteurs peuvent être limités
  à un état : vivants seulement tant que leur état l’est.
- **Enfants** — des interpréteurs imbriqués auxquels la machine _parle_, via
  `sendTo`. Un enfant projette son contexte public dans le `pContext` du parent, ce
  qui donne aux systèmes hiérarchiques un canal de communication typé.

### 2.10 Les tags

Les tags sont des métadonnées textuelles sur les états (« rôles »). Au lieu de
demander « sommes-nous exactement dans `active.speed_low` ? », les composants
demandent « sommes-nous dans un état portant le tag `busy` ? ». Les tags circulent
dans chaque callback d’action et chaque binding de framework.

### 2.11 Les états finaux

Un état terminal — par convention nommé `final` — marque la fin d’un flux. C’est un
nœud ordinaire : il peut porter des tags et même des transitions (un `RESET` vers
`idle` est un motif courant dans les démos de cette famille).

---

## 3. Comment la bibliothèque transcrit le concept

| Idée statechart     | Token dans `@bemedev/app*`                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------- |
| État                | nœud `states.<name>`, avec `states` imbriqués et `initial`                                   |
| Événement           | clé de `on`, typée par `eventsMap`                                                           |
| Transition          | `{ target, guards, actions }` sous `on`, `after` ou `always`                                 |
| État étendu         | schéma `types.context` + actions `assign`, valeur initiale à `interpret`                     |
| État privé          | `types.pContext`, projeté depuis les `contexts` des enfants                                  |
| Garde               | nom de chaîne dans la configuration, fonction dans `options.guards`                          |
| Action              | nom de chaîne dans la configuration, fonction dans `options.actions`                         |
| Transition différée | `after` + `options.delays`                                                                   |
| Activité            | `activities` sur un état, portée par `@bemedev/interval3`                                    |
| Acteur à l’écoute   | `actors.emitters`, gestionnaires dans la configuration, `() => Pausable<T>` dans les options |
| Acteur communicant  | `actors.children`, piloté par `sendTo`, remontant via `pContext`                             |
| Métadonnées         | `tags` sur les nœuds d’état                                                                  |
| Contrat (types)     | `createContract(config, types)` — l’unique source de vérité                                  |
| Runtime             | `interpret(machine)` → service : `start`, `send`, `stop`, `subscribe`                        |

---

## 4. Que se passe-t-il lors d’un `send` — le modèle de traitement

1. Si le service n’est pas démarré, rien ne se passe.
2. Les transitions de l’**état actif** sont considérées (plus celles héritées des
   ancêtres).
3. Les candidates pour l’événement sont évaluées **de haut en bas** : les gardes
   s’exécutent d’abord ; la première candidate dont toutes les gardes passent est
   sélectionnée. `can(event)` répond à la moitié structurelle de cette question — si
   l’état actif déclare l’événement — sans rien déclencher ; les gardes ne sont
   évaluées que lorsque l’événement est réellement envoyé.
4. Les **actions** de la transition s’exécutent, puis la machine s’installe sur le
   chemin `target` — les états quittés exécutent leur nettoyage en attente
   (minuteries, activités) et les états entrés exécutent leurs actions `entry`.
5. Les états entrés réévaluent `always` (repositionnement sans événement) et arment
   leurs minuteries `after` et leurs activités.
6. Les abonnés et les bindings de framework sont notifiés avec le nouvel état
   (`value`, `context`, `tags`, `status`).

Comme les étapes 2 à 5 sont identiques pour chaque événement, tout le comportement
est **inspectable, rejouable et testable** : la même configuration avec les mêmes
options et la même séquence d’événements produit toujours le même résultat.

---

## 5. Runtime synchrone et acteurs promesse

Il existe un seul runtime : `send` est synchrone et les actions et gardes sont
synchrones.

| `send`             | Actions / gardes      | Acteurs                                  | Libération                               |
| ------------------ | --------------------- | ---------------------------------------- | ---------------------------------------- |
| synchrone (`void`) | synchrones uniquement | émetteurs, enfants, **acteurs promesse** | `Symbol.dispose` / `Symbol.asyncDispose` |

Le travail asynchrone se déclare sur l'état comme un **acteur promesse**. Sa source
vit dans `options.actors.promises` et renvoie une promesse ; à la résolution, le
runtime envoie l'événement interne `${id}::then` / `${id}::catch`, applique la
transition `then` ou `catch` correspondante et exécute `finally` sur les deux
chemins. La promesse ne bloque jamais la machine tant qu'elle est en attente. Voir
[Actions](/docs/actions).

---

## 6. Un exemple complet et minimal

Voici la machine qui tourne dans le playground du site de documentation :

```typescript
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const docsMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['ready'],
        on: { FETCH: { guards: 'canFetch', target: '/loading', actions: 'tick' } },
      },
      loading: {
        tags: ['busy'],
        after: { RESOLVE: { target: '/success', actions: 'setResult' } },
        on: {
          CANCEL: { target: '/idle' },
          FAIL: { target: '/error', actions: 'markError' },
        },
      },
      success: { tags: ['done'], on: { RESET: { target: '/idle' } } },
      error: {
        tags: ['failed'],
        on: { RETRY: { target: '/loading' }, RESET: { target: '/idle' } },
      },
    },
  },
  {
    context: type({ attempts: 'number' }),
    eventsMap: type({
      FETCH: 'never',
      CANCEL: 'never',
      FAIL: 'never',
      RETRY: 'never',
      RESET: 'never',
    }),
  },
).provideOptions(({ assign }) => ({
  actions: {
    tick: assign('attempts', ({ context }) => context.attempts + 1),
    setResult: assign(/* ... */),
    markError: assign(/* ... */),
  },
  guards: { canFetch: ({ context }) => context.attempts < 3 },
  delays: { RESOLVE: 1600 },
}));
```

Tout ce qui figure dans la liste des concepts est visible : des états et des tags,
une transition gardée pilotée par un événement, un succès différé, des chemins
manuels d’erreur et d’annulation, et un compteur de contexte prouvant que `assign`
s’exécute à chaque fetch.

---

## 7. Ce que vous y gagnez

- **États impossibles éliminés** — la classe de bugs liée aux combinaisons de
  drapeaux disparaît dès la conception.
- **Un artefact, de nombreux consommateurs** — le contrat (configuration + types) est
  de pures données : il alimente le runtime, le générateur de types de la CLI, le
  validateur de configuration Valibot, les séquences Vitest et les bindings
  React/Solid, et il peut être partagé avec des couches API qui n’importent jamais le
  runtime.
- **Sûreté de typage par dérivation** — événements, contexte, tags, chemins et
  surface d’options sont tous **dérivés** du contrat ; rien n’est déclaré deux fois.
- **Testabilité** — les configurations sont du JSON, donc leur forme peut être
  vérifiée sans implémentations ; les services sont déterministes, donc les séquences
  `constructTests` remplacent le code répétitif d’await/assert manuels.
- **Adapté aux agents IA** — des machines en pures données (avec les métadonnées
  `describe` en 4.0) sont lisibles et générables par des agents, ce qui est au cœur
  de la prochaine version majeure.
