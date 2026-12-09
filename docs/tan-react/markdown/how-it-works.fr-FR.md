---
title: 'Comment fonctionne la bibliothèque'
summary:
  "Le pipeline du contrat à l'application : les 10 bibliothèques, les 3 couches, la
  génération de code par la CLI et le cycle de vie de l'interpréteur."
kind: guide
level: intermediate
tags:
  - architecture
  - pipeline
date: '2025-11-30'
author: chlbri
order: 2
---

# Comment fonctionne la bibliothèque

Une idée sous-tend toute la famille `@bemedev/app*` :

> **Écrire les machines sous forme de données pures, câbler les implémentations
> séparément, générer automatiquement les types.**

Ce document déroule ce pipeline de bout en bout — d'un fichier de contrat jusqu'à une
application React en fonctionnement — et explique comment les dix bibliothèques
s'articulent.

---

## 1. Le pipeline en un coup d'œil

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-hiw" role="img" viewBox="0 0 800 500" style="display:block;width:100%;height:auto">
<title>Pipeline de bibliothèques, du contrat à l'application</title>
<style>
#diagram-hiw text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-hiw .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-hiw .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-hiw .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-hiw .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-hiw .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-hiw .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-hiw .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-hiw .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-hiw .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-hiw .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-hiw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="20" y="20" width="760" height="54" rx="10"/>
<rect class="box" x="20" y="110" width="760" height="54" rx="10"/>
<rect class="box" x="20" y="200" width="760" height="54" rx="10"/>
<rect class="box" x="20" y="290" width="760" height="54" rx="10"/>
<text class="code" x="380" y="47" text-anchor="end" dominant-baseline="central">*.contract.ts</text>
<path class="flow" d="M 400 47 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="47" text-anchor="start" dominant-baseline="central">app.contract.gen.ts</text>
<text class="note" x="440" y="30" text-anchor="middle" dominant-baseline="central">app-cli generate --contract</text>
<text class="code" x="380" y="137" text-anchor="end" dominant-baseline="central">createOptions(contract).use(plugin)(...)</text>
<path class="flow" d="M 400 137 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="137" text-anchor="start" dominant-baseline="central">options (actions, guards, …)</text>
<text class="code" x="380" y="227" text-anchor="end" dominant-baseline="central">createMachine(contract).provideOptions(...)</text>
<path class="flow" d="M 400 227 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="227" text-anchor="start" dominant-baseline="central">machine</text>
<text class="code" x="380" y="317" text-anchor="end" dominant-baseline="central">interpret(machine)</text>
<path class="flow" d="M 400 317 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="317" text-anchor="start" dominant-baseline="central">service</text>
<path class="flow" d="M 400 74 V 106" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 400 164 V 196" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 400 254 V 286" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 400 344 V 384 H 230"/>
<path class="flow" d="M 400 384 H 570"/>
<path class="flow" d="M 230 384 V 410" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 570 384 V 410" marker-end="url(#diagram-hiw-arrow)"/>
<rect class="box" x="80" y="414" width="300" height="46" rx="10"/><text class="small" x="230.0" y="437.0" text-anchor="middle" dominant-baseline="central">Bindings React / Solid</text>
<rect class="box" x="420" y="414" width="300" height="46" rx="10"/><text class="small" x="570.0" y="437.0" text-anchor="middle" dominant-baseline="central">Séquences Vitest</text></svg>
</figure>

Chaque flèche est une étape distincte et remplaçable. Le contrat n'importe jamais le
runtime ; les options ne codent jamais la machine en dur ; les bindings ne touchent
jamais la config.

---

## 2. Les dix bibliothèques publiées

| Paquet                         | Rôle                                                                                                                                                               |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@bemedev/app`                 | Runtime principal : `createMachine`, `interpret`, acteurs, émetteurs, délais, gardes. Réexporte les API d'options et de plugins.                                   |
| `@bemedev/app-contract`        | Le contrat : la config de la machine plus la surface de typage, **sans** implémentations. Autonome, partageable avec des couches API.                              |
| `@bemedev/app-options`         | `createOptions(contract)` — construction d'options pilotée par le contrat, sans instance de machine. Réexporte le contrat.                                         |
| `@bemedev/app-plugins`         | Runtime de plugins et addons intégrés (`createUtilities`, `same`). Les plugins étendent les utilitaires disponibles pour `createOptions`.                          |
| `@bemedev/app-bemedev-plugins` | Plugins optionnels (actuellement `swap`), activés explicitement avec `use`.                                                                                        |
| `@bemedev/app-cli`             | CLI et analyseur AST `parseTree`. Génère `app.gen.ts` / `app.contract.gen.ts`, en enregistrant machines et contrats dans les types ambiants (`generate`, `watch`). |
| `@bemedev/app-reactjs`         | Hooks React : `useService`, `useState`, `useCan`, `useIsInside`.                                                                                                   |
| `@bemedev/app-solidjs`         | Primitives Solid : `createService`, `createState`, `createCan`, `createIsInside`.                                                                                  |
| `@bemedev/app-valibot`         | Schémas Valibot validant les configs de machine avant l'instanciation.                                                                                             |
| `@bemedev/app-vitest`          | Générateur de séquences de test déclaratives (`constructTests`).                                                                                                   |

Deux paquets du workspace les prennent en charge sans être publiés séparément :

- `@bemedev/interval3` — intervalle annulable dont le délai est recalculé à chaque
  passage ; sous-tend les activités et les délais dans l'interpréteur.
- `@bemedev/app-utils-bemedev` — kit interne de types et d'utilitaires (helpers
  `type`, `partialCall`, `toArray`, `trueO`, …), intégré à `@bemedev/app-contract` et
  réexporté depuis `@bemedev/app-contract/bemedev`.

---

## 3. Trois couches, de bas en haut

```mermaid
flowchart TD
  subgraph tooling [Outillage et intégrations]
    CLI["@bemedev/app-cli"]
    VITEST["@bemedev/app-vitest"]
    VALIBOT["@bemedev/app-valibot"]
    REACT["@bemedev/app-reactjs"]
    SOLID["@bemedev/app-solidjs"]
  end

  subgraph core [Cœur]
    APP["@bemedev/app"]
    OPTIONS["@bemedev/app-options"]
    PLUGINS["@bemedev/app-plugins"]
    BPLUGINS["@bemedev/app-bemedev-plugins"]
  end

  subgraph foundation [Fondation]
    CONTRACT["@bemedev/app-contract"]
    UTILS["@bemedev/app-utils-bemedev"]
    INTERVAL["@bemedev/interval3"]
  end

  CLI --> APP
  CLI --> CONTRACT
  REACT --> APP
  SOLID --> APP
  VITEST --> APP
  VALIBOT --> CONTRACT
  APP --> OPTIONS
  APP --> CONTRACT
  APP --> INTERVAL
  OPTIONS --> PLUGINS
  OPTIONS --> CONTRACT
  PLUGINS --> CONTRACT
  BPLUGINS --> PLUGINS
  CONTRACT --> UTILS
```

1. **Fondation** — `@bemedev/app-contract` détient la config de la machine et tous
   ses types dérivés ; `@bemedev/app-utils-bemedev` fournit ses utilitaires de typage
   ; `@bemedev/interval3` fournit la primitive d'ordonnancement.
2. **Cœur** — `@bemedev/app` interprète les machines. La construction des options vit
   dans `@bemedev/app-options`, qui compose le runtime de plugins de
   `@bemedev/app-plugins` (et les plugins optionnels de
   `@bemedev/app-bemedev-plugins`). Les deux sont réexportés par `@bemedev/app`, ce
   qui explique qu'une seule dépendance suffise pour la plupart des projets.
3. **Outillage et intégrations** — la CLI génère les enregistrements ambiants
   consommés par le contrat et les types du cœur, `@bemedev/app-valibot` valide les
   configs, `@bemedev/app-vitest` teste les services, et les bindings React/Solid
   exposent l'état aux arbres de composants.

---

## 4. Étape par étape, avec du code

### Étape 1 — le fichier de contrat

`auth.contract.ts` déclare ce qui peut se produire — états, transitions, noms
d'événements — ainsi que les schémas qui pilotent chaque type dérivé :

```typescript
import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';

export const authContract = createContract(
  {
    initial: 'idle',
    states: {
      idle: { on: { LOGIN: '/authenticated' } },
      authenticated: { initial: 'loading', states: { loading: {} } },
    },
  },
  {
    context: type({ count: 'number' }),
    pContext: type({ token: 'string' }),
    eventsMap: type({ LOGIN: 'undefined' }),
  },
);
```

Le résultat est figé : `{ config, types, descriptions, describe }`. Aucune
implémentation, aucun runtime — partageable sans risque avec une couche API.

### Étape 2 — la génération de code

La CLI analyse les fichiers `*.contract.ts` avec son AST `parseTree` et écrit
`app.contract.gen.ts`, qui augmente l'interface `Register` :

```bash
npx @bemedev/app-cli generate --contract
```

Désormais, le **nom** `'auth'` résout toute la surface de typage partout — options,
événements, contexte, tags, chemins — sans une seule chaîne d'imports entre vos
fichiers. Les machines fonctionnent de la même manière : les appels
`createMachine('name', ...)` exportés par défaut dans les fichiers `*.machine.ts` /
`*.fsm.ts` sont écrits dans `app.gen.ts` par `app-cli generate` (le mode par défaut),
et `app-cli watch` régénère à l'enregistrement.

### Étape 3 — les options

Les implémentations sont construites **à partir du contrat seul**, elles peuvent donc
vivre à côté de votre couche API, être testées unitairement et être remplacées sans
toucher à la config :

```typescript
import { createOptions } from '@bemedev/app-options';

const options = createOptions(authContract)(({ assign }) => ({
  actions: { login: assign('count', ({ context }) => context.count + 1) },
}));
```

Les plugins étendent la surface de helpers à l'intérieur de la fabrique :
`.use(swapPlugin)` ajoute par exemple l'utilitaire `swap`.

### Étape 4 — la machine

`createMachine` accepte directement le contrat et y attache les options :

```typescript
import { createMachine } from '@bemedev/app';

export const authMachine = createMachine(authContract).addOptions(() => options);
```

Comme `types.sync` n'était pas défini, il s'agit d'une `AsyncMachine`. Avec
`sync: true`, vous obtenez une `SyncMachine` dont `send` est synchrone. La machine
reste inerte — c'est un conteneur de config typé doté d'une surface d'options.

### Étape 5 — l'interpréteur

`interpret` donne vie à la machine :

```typescript
import { interpret } from '@bemedev/app';

const service = interpret(authMachine, { context: { count: 0 } });
service.start();
await service.send('LOGIN');
service.value; // → 'authenticated'
```

Le service détient le contexte, traite les événements, planifie les minuteurs `after`
et les activités, s'abonne aux acteurs, notifie les abonnés de `subscribe(...)` et se
libère proprement via `Symbol.asyncDispose`.

### Étape 6 — l'application

Les bindings de framework projettent le service dans l'arbre de rendu :

```tsx
import { useService } from '@bemedev/app-reactjs';

function LoginButton({ service }) {
  const hooks = useService(service);
  const value = hooks.state({ selector: s => s.value });
  const canLogin = hooks.can('LOGIN');
  return <button disabled={!canLogin}>Login ({value})</button>;
}
```

Solid reflète ceci avec `createService` / `createState` / `createCan` /
`createIsInside`. Et le même service, inchangé, alimente la suite de tests :

```typescript
import { constructTests } from '@bemedev/app-vitest';
```

---

## 5. Le cycle de vie de l'interpréteur

1. **`interpret(machine, { context })`** — crée le service avec un contexte neuf. Le
   statut est `idle` ; l'état est lisible mais la machine ne réagit pas encore.
2. **`start()`** — entre dans le chemin initial : les actions d'entrée s'exécutent,
   les acteurs et activités liés à l'état démarrent, les minuteurs `after` s'arment,
   les transitions `always` sont évaluées.
3. **`send(event, payload?)`** — le seul moyen de déclencher du travail. Les gardes
   et les actions s'exécutent de façon synchrone (machines synchrones) ou sous forme
   de chaîne de promesses (machines asynchrones).
4. **`stop()`** — annule les minuteurs et les activités, libère les acteurs. L'état
   reste lisible ; `start()` peut relancer le service.
5. **`Symbol.asyncDispose`** — la manière structurée de terminer un service dans des
   blocs `using` / `await using`.

Pendant tout ce temps, les abonnés de `subscribe(...)` (et les bindings React/Solid)
reçoivent chaque changement d'état, une **comparaison profonde** évitant les
re-rendus inutiles.

---

## 6. Les règles de conception

Ces règles valent pour tous les paquets et expliquent la plupart des décisions d'API
:

1. **Les configs sont des données pures.** Sérialisables, clonables, comparables —
   une config de machine n'importe jamais d'effets de bord.
2. **Des noms, pas des références.** Les actions, gardes, délais et acteurs sont des
   chaînes dans la config, donc les implémentations sont interchangeables et la CLI
   peut extraire statiquement chaque nom pour générer des types précis.
3. **Le contrat est la source de vérité unique.** Chaque classe de machine et
   d'interpréteur est paramétrée uniquement par le contrat — aucune classe ne déclare
   son propre paramètre de type `Events`, `Tags` ou contexte.
4. **Le synchrone est optionnel.** L'asynchrone est le runtime par défaut ;
   `sync: true` échange les acteurs asynchrones et les awaits contre un traitement
   synchrone et instantané des événements.
5. **Les descriptions sont des métadonnées, pas de la config.** Depuis 4.0.0,
   `describe(...)` attache une prose destinée aux humains et aux agents sans polluer
   les données pures — l'accent mis par la famille sur les agents IA comme
   consommateurs de première classe des définitions de machine.

---

## 7. Et ensuite ?

- Des machines vivantes, exécutées dans le site de documentation :
  [`../tan-react`](../tan-react) — voir la section **roadmap** de la page d'accueil
  pour ce pipeline rendu sous forme de machine animée et interactive.
- Référence des concepts : [`statechart.md`](./statechart.md)
- Référence des termes : [`glossary.md`](./glossary.md)
- Questions : [`faq.md`](./faq.md)
