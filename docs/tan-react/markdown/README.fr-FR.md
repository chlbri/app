---
title: '@bemedev/app* — la documentation'
summary:
  'La documentation écrite de la famille @bemedev/app* : le glossaire, le concept de
  statechart, son fonctionnement, les paquets et dépendances, et la FAQ.'
kind: guide
level: beginner
tags:
  - vue d'ensemble
  - documentation
date: '2025-11-30'
author: chlbri
order: 4
---

# @bemedev/app\* — Ensemble de la documentation

Ce dossier contient la documentation écrite de la famille `@bemedev/app*` : le
glossaire de chaque terme, le concept de statechart qui sous-tend la bibliothèque,
une visite guidée du fonctionnement de toute la pile, et la FAQ.

Le site officiel et interactif de documentation se trouve dans
[`../tan-react`](../tan-react) — une application TanStack Start + React qui présente
le même contenu de façon dynamique, avec des machines réelles qui s'exécutent sur la
page.

## Carte des fichiers

| Fichier                                | Contenu                                                                                                                                                |
| :------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`glossary.md`](./glossary.md)         | Tous les termes de la famille, de `action` à `useService`, par ordre alphabétique.                                                                     |
| [`statechart.md`](./statechart.md)     | Le concept de statechart : états, transitions, guards, acteurs, et la façon dont la bibliothèque associe chaque idée à un token.                       |
| [`how-it-works.md`](./how-it-works.md) | Le pipeline du contrat à l'application : les neuf bibliothèques, les 3 couches, la génération de code par la CLI et le cycle de vie de l'interpréteur. |
| [`dependencies.md`](./dependencies.md) | L'inventaire du workspace : paquets publics, internes embarqués, applications, fixtures de test, et chaque dépendance externe peer ou de production.   |
| [`faq.md`](./faq.md)                   | Questions et réponses : installation, concepts, typage, outillage, migration vers 4.0.0.                                                               |

## Comment lire

- **Vous débutez avec les machines à états ?** Commencez par
  [`statechart.md`](./statechart.md).
- **Vous évaluez la bibliothèque ?** Lisez [`how-it-works.md`](./how-it-works.md),
  puis parcourez [`faq.md`](./faq.md).
- **Vous cherchez un terme ?** Il se trouve dans [`glossary.md`](./glossary.md).
- **Vous auditez ce qui est installé ?** Lisez
  [`dependencies.md`](./dependencies.md).

## Sources de vérité

Ces documents résument et renvoient aux README de chaque paquet, qui restent la
référence pour chaque API :

- [`packages/app/README.md`](../../packages/app/README.md) — runtime principal
- [`packages/contract/README.md`](../../packages/contract/README.md) — couche de
  contrat
- [`packages/reactjs/README.md`](../../packages/reactjs/README.md) — hooks React
- [`packages/solidjs/README.md`](../../packages/solidjs/README.md) — primitives Solid
- [`packages/cli/README.md`](../../packages/cli/README.md) — CLI et génération de
  code
- [`packages/valibot/README.md`](../../packages/valibot/README.md) — validation de
  configuration
- [`packages/vitest/README.md`](../../packages/vitest/README.md) — séquences de test

## Licence

MIT — voir les fichiers `LICENSE` des paquets.
