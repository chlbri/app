---
title: 'Paquets et dépendances'
summary:
  "L'inventaire complet du workspace : les paquets publics, les bibliothèques
  internes de support, les applications et les fixtures de test, ainsi que chaque
  dépendance externe peer ou de production et le rôle qu'elle joue."
kind: guide
level: advanced
tags:
  - référence
  - architecture
  - dépendances
date: '2025-11-30'
author: chlbri
order: 5
---

# Paquets et dépendances

Cet article constitue l'inventaire du monorepo. Il répond à deux questions :

1. Quels paquets vivent à l'intérieur du dépôt, et lesquels font partie de la surface
   publique `@bemedev/app*` ?
2. Sur quelles bibliothèques externes ces paquets s'appuient-ils au runtime, et
   pourquoi ?

La source de vérité reste toujours les fichiers `package.json` ainsi que le catalogue
pnpm de [`pnpm-workspace.yaml`](../../../pnpm-workspace.yaml). Cette page explique
comment ces déclarations sont organisées, afin qu'une dépendance ajoutée ou retirée
plus tard puisse être placée dans la bonne catégorie.

---

## 1. Le workspace en un coup d'œil

Le workspace contient quatre types de projets :

|            Type             | Nombre |                                    Objectif                                     |
| :-------------------------: | :----: | :-----------------------------------------------------------------------------: |
|       Paquets publics       |   10   |                       La famille publiée `@bemedev/app*`.                       |
|       Support interne       |   2    |      Paquets embarqués dans un paquet public, jamais importés directement.      |
|      Produits internes      |   4    | L'application de graphe, les démos React et Solid, et le site de documentation. |
| Paquets de fixtures de test |   7    |       Workspaces isolés qui exercent les paquets publics de bout en bout.       |

### Les dix paquets publics

|             Paquet             |           Chemin           |                                    Rôle                                     |
| :----------------------------: | :------------------------: | :-------------------------------------------------------------------------: |
|         `@bemedev/app`         |       `packages/app`       | Runtime principal : machines, interpréteurs, acteurs, actions et émetteurs. |
|    `@bemedev/app-contract`     |    `packages/contract`     |  Configuration de machine plus la surface de typage dérivée, sans runtime.  |
|     `@bemedev/app-options`     |     `packages/options`     |         `createOptions(contract)` et les helpers d'implémentation.          |
|     `@bemedev/app-plugins`     |  `packages/plugins/core`   |     Runtime de plugins et les utilitaires intégrés (`createUtilities`).     |
| `@bemedev/app-bemedev-plugins` | `packages/plugins/bemedev` |             Plugins optionnels, actuellement le helper `swap`.              |
|       `@bemedev/app-cli`       |       `packages/cli`       |  CLI et parseur AST générant les types ambiants de machine et de contrat.   |
|     `@bemedev/app-reactjs`     |     `packages/reactjs`     |      Hooks React : `useService`, `useState`, `useCan`, `useIsInside`.       |
|     `@bemedev/app-solidjs`     |     `packages/solidjs`     |               Primitives Solid reproduisant les hooks React.                |
|     `@bemedev/app-valibot`     |     `packages/valibot`     |           Schémas Valibot validant les configurations de machine.           |
|     `@bemedev/app-vitest`      |     `packages/vitest`      |      Séquences de test déclaratives construites avec `constructTests`.      |

Les couches de dépendances entre eux sont décrites dans
[`how-it-works.md`](./how-it-works.md).

---

## 2. Paquets internes

« Interne » signifie ici **qu'il ne fait pas partie de l'API publique qu'un
consommateur installe directement**. Certains sont embarqués dans un paquet public,
d'autres sont des applications, et d'autres encore des fixtures de test.

### 2.1 Bibliothèques de support embarquées

|            Paquet            |          Chemin          |                                                                                  Pourquoi il est interne                                                                                  |
| :--------------------------: | :----------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
|     `@bemedev/interval3`     |   `packages/interval3`   |                   Primitives d'intervalle et de timeout annulables. Il est listé dans `bundleDependencies` de `@bemedev/app` et ré-exporté via `@bemedev/app/bemedev`.                    |
| `@bemedev/app-utils-bemedev` | `packages/utils/bemedev` | Kit interne de types et d'utilitaires (`toArray`, `partialCall`, `trueO`, `expandFn`, …). Il est embarqué dans `@bemedev/app-contract` et ré-exporté via `@bemedev/app-contract/bemedev`. |

Les deux paquets sont construits et versionnés dans le workspace, mais leurs API sont
normalement accessibles via le paquet public qui les embarque :

```typescript
// shared helpers, through the contract package
import { expandFn, toArray } from '@bemedev/app-contract/bemedev';
// interval3 primitives, through the core package
import { createInterval3 } from '@bemedev/app/bemedev';
```

`@bemedev/interval3` conserve aussi un README autonome et une carte d'exports
publique, ce qui permet de l'utiliser seul. Comme `@bemedev/app` l'embarque, un
consommateur accède normalement au cycle de vie des timers via le paquet cœur.

### 2.2 Applications et documentation

Ces projets consomment les paquets publics mais ne sont jamais publiés :

|      Projet      |        Nom du paquet        |                        Stack                         |                                  Rôle                                  |
| :--------------: | :-------------------------: | :--------------------------------------------------: | :--------------------------------------------------------------------: |
| `apps/graph-app` |         `graph-app`         |          React, TanStack Start, React Flow           | Éditeur interactif de topologie et de graphe construit sur React Flow. |
|  `apps/reactjs`  | `@bemedev/app-reactjs-demo` |     React, TanStack Start, Faker, virtual lists      |     Démo React complète des hooks et du comportement des machines.     |
|  `apps/solidjs`  | `@bemedev/app-solidjs-demo` |         Solid, TanStack Solid Start, Valibot         |  Démo Solid complète des primitives et du comportement des machines.   |
| `docs/tan-react` |     `@bemedev/app-docs`     | React, TanStack Start, Tailwind, Content Collections |      Le site de documentation qui compile ce dossier `markdown/`.      |

Les démos et le site de documentation sont des consommateurs d'intégration : ils
exercent les mêmes points d'entrée publics qu'une application externe, ce qui les
rend utiles comme smoke tests pour les changements de packaging et de dépendances
peer.

### 2.3 Paquets de fixtures de test

Les workspaces `packages/__tests__/*` sont des projets de fixtures isolés. Ils ne
font pas partie de la famille publiée, même si la plupart ne définissent pas
`"private": true` ; ils utilisent des noms génériques et la version `0.0.1`.

|            Fixture             |                                                  Objectif                                                   |
| :----------------------------: | :---------------------------------------------------------------------------------------------------------: |
|   `packages/__tests__/async`   |       Interpréteurs asynchrones : enfants, composition, filtre/effacement, options héritées, abonnés.       |
|   `packages/__tests__/sync`    | Interpréteurs synchrones : les mêmes scénarios plus les assign maps et le comportement propre au mode sync. |
| `packages/__tests__/contract`  |          Création de contrat, génération de `app.contract.gen.ts` et tests de contrat via la CLI.           |
|  `packages/__tests__/options`  |                    `createOptions`, composition de plugins, modes sync/async et timers.                     |
| `packages/__tests__/utilities` |               `createUtilities`, cartes d'utilitaires et assertions de types sur les options.               |
|  `packages/__tests__/helpers`  |                    Comportement des helpers partagés et tests de types (`*.test-d.ts`).                     |
|  `packages/__tests__/valibot`  |                            Validation de configuration avec les schémas Valibot.                            |

Chaque fixture déclare sa propre étape `app-cli generate` dans `pretest`, de sorte
que ces workspaces vérifient aussi les types ambiants générés dans un projet
réaliste.

### 2.4 Sens des dépendances

```mermaid
flowchart TD
  subgraph public [Public packages]
    APP["@bemedev/app"]
    CONTRACT["@bemedev/app-contract"]
    OPTIONS["@bemedev/app-options"]
    PLUGINS["@bemedev/app-plugins"]
    BPLUGINS["@bemedev/app-bemedev-plugins"]
    CLI["@bemedev/app-cli"]
    REACT["@bemedev/app-reactjs"]
    SOLID["@bemedev/app-solidjs"]
    VALIBOT["@bemedev/app-valibot"]
    VITEST["@bemedev/app-vitest"]
  end

  subgraph support [Bundled support]
    INTERVAL["@bemedev/interval3"]
    UTILS["@bemedev/app-utils-bemedev"]
  end

  subgraph products [Internal products]
    GRAPH["apps/graph-app"]
    REACTDEMO["apps/reactjs"]
    SOLIDDEMO["apps/solidjs"]
    DOCS["docs/tan-react"]
  end

  subgraph fixtures [Test fixtures]
    FIXTURES["packages/__tests__/*"]
  end

  APP --> OPTIONS
  APP --> CONTRACT
  APP --> INTERVAL
  OPTIONS --> PLUGINS
  OPTIONS --> CONTRACT
  PLUGINS --> CONTRACT
  BPLUGINS --> PLUGINS
  CONTRACT --> UTILS
  CLI --> APP
  CLI --> CONTRACT
  REACT --> APP
  SOLID --> APP
  VALIBOT --> CONTRACT
  VITEST --> APP
  GRAPH --> APP
  GRAPH --> REACT
  REACTDEMO --> APP
  REACTDEMO --> REACT
  SOLIDDEMO --> APP
  SOLIDDEMO --> SOLID
  DOCS --> APP
  DOCS --> REACT
  FIXTURES --> APP
  FIXTURES --> CLI
  FIXTURES --> VALIBOT
  FIXTURES --> VITEST
```

---

## 3. Dépendances externes des paquets publiés

Les paquets publics distinguent deux types de dépendances :

- **`dependencies` (prod)** — installées de façon transitive avec le paquet ; le code
  en a besoin au runtime.
- **`peerDependencies` (peer)** — fournies par le projet hôte. Les peers expriment la
  compatibilité et évitent les copies en double d'un runtime que l'hôte possède déjà
  (React, Solid, Vitest, Valibot) ou d'un kit partagé de types et de runtime.

Dans le tableau ci-dessous, les noms de paquets sont abrégés : `app` désigne
`@bemedev/app`, `contract` désigne `@bemedev/app-contract`, etc. Les plages de
versions proviennent du catalogue pnpm.

|     Bibliothèque externe     | Plage du catalogue |                                            Déclarée comme                                            |                                                         Rôle                                                         |
| :--------------------------: | :----------------: | :--------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------------------: |
|  `@bemedev/better-promise`   |      `^0.1.1`      |                                prod dans `options` ; peer dans `app`                                 | Helpers de promesses tels que `withTimeout` et `anyPromises`, utilisés par options et par l'interpréteur asynchrone. |
|    `@bemedev/better-set`     |      `^0.2.1`      |                                      prod dans `cli`, `valibot`                                      |                  Helper de Set utilisé par les reducers AST et par la validation de configuration.                   |
| `@bemedev/boolean-recursive` |      `^0.0.3`      |                                prod dans `options` ; peer dans `app`                                 |                    Évaluation booléenne récursive pour les vérifications d'options sync et async.                    |
|     `@bemedev/decompose`     |      `^2.3.0`      |   prod dans `plugins`, `cli` ; peer dans `app`, `options`, `bemedev-plugins`, `reactjs`, `solidjs`   |     Décomposition et recomposition de chemins d'état utilisées dans la gestion de configuration et les bindings.     |
|   `@bemedev/function-swap`   |      `^0.2.5`      |                                     prod dans `bemedev-plugins`                                      |                              Remappage d'arguments derrière le plugin optionnel `swap`.                              |
|   `@bemedev/hook-wrapper`    |      `^1.2.0`      |                                         prod dans `reactjs`                                          |                       Adaptation de hooks et de render-props utilisée par `wrap` et `Wrapper`.                       |
|       `@bemedev/pipe`        |      `^1.6.1`      |                                           prod dans `cli`                                            |                            Composition de pipelines utilisée par les reducers de la CLI.                             |
|    `@bemedev/react-sync`     |      `^0.1.1`      |                                         prod dans `reactjs`                                          |                              Pont `useSync` entre les abonnements du service et React.                               |
|     `@bemedev/scheduler`     |      `^1.2.1`      |                                           prod dans `app`                                            |                                    Scheduler créé par l'interpréteur asynchrone.                                     |
|       `@bemedev/sleep`       |      `^0.2.2`      |                             prod dans `app`, `cli` ; peer dans `vitest`                              |             Helper de pause ré-exporté par `app/bemedev` et utilisé par la CLI et les séquences de test.             |
|      `@bemedev/typings`      |      `^1.5.0`      | prod dans `contract` ; peer dans `app`, `options`, `plugins`, `bemedev-plugins`, `valibot`, `vitest` |                  Kit de types pour objets primitifs et d'inférence exporté via `contract/typings`.                   |
|           `cmd-ts`           |     `^0.15.0`      |                                           prod dans `cli`                                            |                               Parseur et exécuteur de commandes et de sous-commandes.                                |
|      `fast-deep-equal`       |      `^3.1.3`      |                                           prod dans `app`                                            |       Égalité profonde utilisée pour éviter les notifications d'abonnés et les mises à jour d'état en double.        |
|         `fast-glob`          |      `^3.3.3`      |                                           prod dans `cli`                                            |                               Analyse les fichiers sources de contrats et de machines.                               |
|         `node-watch`         |      `^0.7.4`      |                                           prod dans `cli`                                            |                                  Observateur de fichiers derrière `app-cli watch`.                                   |
|          `ts-morph`          |     `^28.0.0`      |                                           prod dans `cli`                                            |                                   Analyse AST de TypeScript et génération de code.                                   |
|           `react`            |     `^19.3.1`      |                                         peer dans `reactjs`                                          |                                             Le runtime React de l'hôte.                                              |
|          `solid-js`          |     `^1.9.19`      |                                         peer dans `solidjs`                                          |                                             Le runtime Solid de l'hôte.                                              |
|          `valibot`           |      `^1.5.0`      |                                         peer dans `valibot`                                          |                                          Runtime de validation de schémas.                                           |
|           `vitest`           |      `5.1.2`       |                                          peer dans `vitest`                                          |                                    Runner de tests utilisé par `constructTests`.                                     |

Deux paquets du workspace sont des dépendances de paquets publics sans apparaître
dans ce tableau, car ils sont **internes** : `@bemedev/app-options` est une
dépendance de production de `@bemedev/app`, et `@bemedev/app-plugins` est une
dépendance de production de `@bemedev/app-options` et de
`@bemedev/app-bemedev-plugins`. Ils font déjà partie de la famille publiée.

### Pourquoi certaines bibliothèques sont des peers

`@bemedev/decompose`, `@bemedev/boolean-recursive`, `@bemedev/better-promise` et
`@bemedev/typings` sont des peers de `@bemedev/app` car le cœur et ses voisins
doivent partager une copie unique de ces helpers au niveau des types et du runtime.

Les runtimes de frameworks (`react`, `solid-js`), la validation (`valibot`) et le
runner de tests (`vitest`) sont des peers pour la même raison : l'application hôte
les possède, et une seconde copie imbriquée casserait les contextes, les hooks ou la
découverte des tests.

---

## 4. Dépendances externes des produits internes

Les applications et le site de documentation utilisent une pile web qui **n'atteint
jamais un consommateur qui installe la bibliothèque**. Ces dépendances sont listées
ici pour que l'inventaire du workspace reste complet.

### 4.1 Routage, rendu et bindings de frameworks

|       Bibliothèque externe        | Plage du catalogue |              Utilisée par               |                          Rôle                           |
| :-------------------------------: | :----------------: | :-------------------------------------: | :-----------------------------------------------------: |
|     `@tanstack/react-router`      |      `latest`      | application de graphe, démo React, docs |  Routage basé sur les fichiers pour les projets React.  |
|      `@tanstack/react-start`      |      `latest`      | application de graphe, démo React, docs |        Rendu côté serveur et fonctions serveur.         |
|    `@tanstack/react-devtools`     |      `latest`      | application de graphe, démo React, docs |     Panneau de développement pour la pile TanStack.     |
| `@tanstack/react-router-devtools` |      `latest`      | application de graphe, démo React, docs |              Inspecteur d'arbre de routes.              |
|     `@tanstack/solid-router`      |     `1.170.43`     |               démo Solid                |        Routage basé sur les fichiers pour Solid.        |
|      `@tanstack/solid-start`      |     `1.170.0`      |               démo Solid                |             Rendu côté serveur pour Solid.              |
|              `react`              |     `^19.3.1`      | application de graphe, démo React, docs |                     Runtime React.                      |
|            `react-dom`            |     `^19.3.1`      | application de graphe, démo React, docs |              Moteur de rendu de React DOM.              |
|            `solid-js`             |     `^1.9.19`      |               démo Solid                |                     Runtime Solid.                      |
|            `reactflow`            |     `11.11.4`      |          application de graphe          | Rendu sur canvas des graphes de machines et des arêtes. |
|         `react-virtuoso`          |     `^4.18.24`     |               démo React                |                  Listes virtualisées.                   |
|          `react-window`           |      `^2.5.4`      |               démo React                |             Rendu de listes par fenêtrage.              |
|         `@faker-js/faker`         |     `^10.6.0`      |               démo React                |      Données simulées pour les scénarios de démo.       |
|    `@solid-primitives/storage`    |      `^5.0.1`      |               démo Solid                |            Primitive de stockage persistant.            |
|          `lucide-react`           |     `^1.84.0`      | application de graphe, démo React, docs |                Jeu d'icônes pour React.                 |
|          `lucide-solid`           |     `^1.84.0`      |               démo Solid                |                Jeu d'icônes pour Solid.                 |

### 4.2 Styles et composition de classes

|    Bibliothèque externe    | Plage du catalogue |              Utilisée par               |                                        Rôle                                        |
| :------------------------: | :----------------: | :-------------------------------------: | :--------------------------------------------------------------------------------: |
|       `tailwindcss`        |      `^4.3.5`      |   toutes les applications et les docs   |                                 CSS utility-first.                                 |
|    `@tailwindcss/vite`     |      `^4.3.5`      |   toutes les applications et les docs   |                          Intégration Tailwind pour Vite.                           |
|      `tailwind-merge`      |      `^3.7.1`      |   toutes les applications et les docs   |                      Résout les classes Tailwind en conflit.                       |
|           `clsx`           |      `^2.1.1`      |   toutes les applications et les docs   |                   Composition conditionnelle de noms de classes.                   |
|            `cn`            |      `^0.5.2`      | application de graphe, démo React, docs | Fusion compilée de noms de classes, substitut direct de `clsx` + `tailwind-merge`. |
| `class-variance-authority` |      `^0.7.1`      | application de graphe, démo React, docs |            Définitions de classes de composants pilotées par variantes.            |

### 4.3 Runtimes serveur et de build

| Bibliothèque externe |             Plage du catalogue              |            Utilisée par             |                              Rôle                              |
| :------------------: | :-----------------------------------------: | :---------------------------------: | :------------------------------------------------------------: |
|       `nitro`        |               `3.0.261103-rc`               | toutes les applications et les docs |         Build et runtime serveur pour TanStack Start.          |
|       `vinxi`        |                  `0.5.11`                   |             démo Solid              |          Bundler et runner serveur pour Solid Start.           |
|        `vite`        | `npm:@voidzero-dev/vite-plus-core@8.3.8001` |             démo Solid              | Cœur de Vite Plus, déclaré comme dépendance de production ici. |

Deux bibliothèques externes sont partagées avec les paquets publiés plutôt que d'être
spécifiques à une application : `@bemedev/decompose` est aussi une dépendance de
production de la démo Solid, et `@bemedev/hook-wrapper` est aussi une dépendance de
production de la démo React et du site de documentation. Les applications déclarent
également `@bemedev/typings` comme peer, en cohérence avec le kit de types utilisé
par les paquets publics.

---

## 5. Ce qu'un consommateur installe réellement

|             Objectif              |                     Installation                     |                                        Remarques                                         |
| :-------------------------------: | :--------------------------------------------------: | :--------------------------------------------------------------------------------------: |
|       Exécuter des machines       |                    `@bemedev/app`                    |  Ré-exporte options et plugins ; la plupart des projets n'ont besoin que de ce paquet.   |
| Partager un contrat avec une API  |               `@bemedev/app-contract`                |           À combiner avec `@bemedev/app` là où les machines sont interprétées.           |
| Construire les options séparément |                `@bemedev/app-options`                |                      Apporte `@bemedev/app-plugins` et le contrat.                       |
|          Bindings React           |  `@bemedev/app` + `@bemedev/app-reactjs` + `react`   |                                   `react` est un peer.                                   |
|          Bindings Solid           | `@bemedev/app` + `@bemedev/app-solidjs` + `solid-js` |                                 `solid-js` est un peer.                                  |
|    Générer les types ambiants     |                  `@bemedev/app-cli`                  | À installer comme dépendance de développement ; il déclare `app` et `contract` en peers. |
|    Valider les configurations     |          `@bemedev/app-valibot` + `valibot`          |                                  `valibot` est un peer.                                  |
|        Tester les machines        |           `@bemedev/app-vitest` + `vitest`           |                                  `vitest` est un peer.                                   |
|  Adopter les plugins optionnels   |            `@bemedev/app-bemedev-plugins`            |             Ajoute des helpers comme `swap` au-dessus du runtime de plugins.             |
|    Primitives de timers seules    |                 `@bemedev/interval3`                 |                       Optionnel : `@bemedev/app` l'embarque déjà.                        |
|   Kit de helpers partagés seul    |             `@bemedev/app-utils-bemedev`             |                Optionnel : `@bemedev/app-contract/bemedev` l'expose déjà.                |

---

## 6. Comment les versions sont gérées

- **Un seul catalogue, de nombreux manifestes.** Chaque plage externe vit dans le
  bloc `catalog:` de `pnpm-workspace.yaml`. Les paquets y font référence avec
  `"catalog:"`, de sorte qu'une seule modification déplace tout le workspace.
- **Liens de workspace.** Les paquets internes utilisent `"workspace:^"`. pnpm le
  remplace par la plage semver correspondante lors de la publication d'un paquet.
- **Internes embarqués.** `@bemedev/app` liste `@bemedev/interval3` dans
  `bundleDependencies`, et `@bemedev/app-contract` liste
  `@bemedev/app-utils-bemedev`. Leurs fichiers sont livrés dans le tarball public,
  donc un consommateur n'a pas besoin d'installer explicitement le paquet de support.
- **Souplesse des peers.** Le bloc `overrides` dans `pnpm-workspace.yaml` (avec le
  sélecteur `:peer`) accepte n'importe quelle version de `vite` et de `vitest`, ce
  qui permet de garder le workspace testable avec la chaîne d'outils actuelle.
- **Garde-fou de fraîcheur.** `minimumReleaseAge` retarde la plupart des nouvelles
  versions de cinq minutes, tandis que les scopes `@bemedev/*`, Vite Plus, Oxlint,
  Oxfmt et Vitest sont exclus afin que la famille puisse avancer immédiatement.

Lorsque vous ajoutez une dépendance externe :

1. Ajoutez ou mettez à jour sa plage dans le bloc `catalog:`.
2. Référencez-la avec `"catalog:"` dans le manifeste du paquet.
3. Décidez s'il s'agit d'une dépendance de runtime ou d'un peer fourni par l'hôte.
4. Mettez à jour le tableau correspondant dans cet article.

---

## 7. Où aller ensuite

- Architecture et couches de paquets : [`how-it-works.md`](./how-it-works.md)
- Des termes comme `peer dependency`, `plugin` et `bundle` :
  [`glossary.md`](./glossary.md)
- Questions d'installation et de dépendances peer : [`faq.md`](./faq.md)
- Références d'API par paquet : les README liés depuis
  l'[index de la documentation](./README.md)
