---
title: "Vue d'ensemble"
summary:
  "Ce qu'est la famille @bemedev/app*, les quatre artefacts que produit chaque
  machine et comment lire ce guide."
group: start
order: 1
tags:
  - vue d'ensemble
  - architecture
---

## L'idée maîtresse

Chaque package de la famille existe pour rendre vraie une seule phrase :

> La machine définit **ce qui peut arriver**. L'interpréteur le fait arriver. Le
> contrat est l'unique source de vérité.

Une machine s'écrit comme **des données pures** : états, événements, transitions,
gardes par nom, actions par nom. Rien dans cette description n'importe React, un
client réseau ou un minuteur. Les implémentations sont rattachées aux noms plus tard.
Les types TypeScript sont dérivés de la même description, de sorte que la config ne
peut pas s'éloigner du code qui l'exécute.

Cette séparation n'est pas de la cérémonie. C'est ce qui permet à la même définition
d'alimenter un navigateur, un serveur, un lanceur de tests, un générateur de types en
CLI et un site de documentation visuelle — le tout sans seconde copie de la vérité.

## Les quatre artefacts

Une application complète passe par quatre artefacts, dans cet ordre :

| Artefact    | Créé par                             | Contient                                                                                        | Connaît                  |
| ----------- | ------------------------------------ | ----------------------------------------------------------------------------------------------- | ------------------------ |
| **Config**  | `createMachine(config, types)`       | États, transitions, noms d'événements, noms d'actions/gardes/délais, schémas                    | Rien d'externe           |
| **Types**   | l'argument `types`                   | Forme du contexte, charges utiles des événements, tags, chemins d'états, variante sync ou async | Uniquement le schéma     |
| **Options** | `.provideOptions(({ assign }) => …)` | Implémentations des actions, des gardes et des délais                                           | Les noms de la config    |
| **Service** | `interpret(machine, { context })`    | État courant, contexte courant, minuteurs, abonnements, méthodes de cycle de vie                | La machine + les options |

La config et ses types sont portables : ils peuvent être sérialisés, comparés,
partagés avec une couche API ou générés par un outil. Les options sont le seul
endroit où le comportement rencontre le monde extérieur. Le service est le seul
endroit où le comportement devient porteur d'état au fil du temps.

## Les packages

La famille est organisée en couches. La plupart des applications n'installent que les
deux premiers packages ; les autres sont optionnels.

| Package                        | Rôle                                                                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `@bemedev/app`                 | Runtime principal : `createMachine`, `interpret`, acteurs, délais, gardes, actions. Réexporte les options et les plugins. |
| `@bemedev/app-contract`        | Couche contrat : config de machine plus surface de typage, sans implémentations.                                          |
| `@bemedev/app-options`         | `createOptions(contract)`, pour construire des implémentations à partir d'un contrat seul.                                |
| `@bemedev/app-plugins`         | Runtime de plugins et utilitaires intégrés utilisés par les fabriques d'options.                                          |
| `@bemedev/app-cli`             | Analyseur AST et générateur de registre (`app.gen.ts`, `app.contract.gen.ts`).                                            |
| `@bemedev/app-reactjs`         | Bindings React : `useService`, `useState`, `useCan`, `useIsInside`.                                                       |
| `@bemedev/app-solidjs`         | Bindings Solid : `createService`, `createState`, `createCan`, `createIsInside`.                                           |
| `@bemedev/app-valibot`         | Schémas Valibot pour valider les configs de machine avant instanciation.                                                  |
| `@bemedev/app-vitest`          | Séquences de test déclaratives pour les services.                                                                         |
| `@bemedev/app-bemedev-plugins` | Plugins optionnels activés explicitement avec `.use(...)`.                                                                |

Deux packages de l'espace de travail soutiennent les packages publiés sans être
publiés eux-mêmes : `@bemedev/interval3` (l'intervalle annulable derrière les délais
et les activités) et `@bemedev/app-utils-bemedev` (le kit de types interne intégré au
contrat).

## Comment lire ce guide

Le guide est volontairement divisé en trois types de chapitres :

- **Prise en main** — l'idée, l'installation et une première machine que vous pouvez
  exécuter.
- **Concepts fondamentaux** — un chapitre par pièce du modèle : états, événements,
  contexte, gardes, actions, temps, hiérarchie, tags, typage, services et React.
- **Parcours** — des visites de bout en bout qui suivent une seule préoccupation à
  travers toute la pile, de l'écriture au rendu.

Si vous débutez avec les statecharts, lisez **Pourquoi les statecharts** avant tout
le reste. Si vous voulez voir le modèle à l'œuvre, sautez aux **Parcours de
machines** et choisissez une page dont le sujet vous est déjà familier : un feu de
circulation, un distributeur automatique, un guichet automatique.

## Les règles de conception

Cinq règles expliquent la plupart des décisions d'API de la famille :

1. **Les configs sont des données pures.** Elles sont sérialisables, clonables et
   comparables. Une config n'importe jamais d'effet de bord.
2. **Des noms, pas des références.** Les actions, les gardes et les délais sont des
   chaînes de caractères dans la config. Les implémentations se remplacent
   indépendamment, et les outils peuvent extraire chaque nom statiquement.
3. **Le contrat est l'unique source de vérité.** Les événements, le contexte, les
   tags, les chemins d'états et la surface des options sont tous dérivés d'un seul
   schéma.
4. **Le sync est optionnel.** L'asynchrone est le runtime par défaut. `sync: true`
   offre un traitement instantané des événements pour une logique purement locale.
5. **Les descriptions sont des métadonnées.** Une prose destinée aux humains et aux
   agents peut être attachée sans polluer la config exécutable.

## Un premier aperçu

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const toggleMachine = createMachine(
  {
    initial: 'off',
    states: {
      off: { tags: ['dark'], on: { TOGGLE: '/on' } },
      on: { tags: ['lit'], on: { TOGGLE: '/off' } },
    },
  },
  {
    context: type({ switches: 'number' }),
    eventsMap: type({ TOGGLE: 'never' }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: { count: assign('switches', ({ context }) => context.switches + 1) },
}));
```

`off` et `on` sont les seuls états légaux. `TOGGLE` est le seul événement légal. Il
n'y a pas de booléen `isOn` qui pourrait se désynchroniser de `isOff`, car la machine
ne peut pas se trouver dans les deux positions à la fois. Les chapitres suivants
expliquent chacun de ces mots en détail.

## Pour continuer

- [Pourquoi les statecharts](/docs/why-statecharts) — le problème que le modèle
  résout.
- [Installation](/docs/installation) — ajouter les packages à un projet.
- [Votre première machine](/docs/first-machine) — config, options, service et React.
- [Parcours de machines](/docs/machines) — vingt machines expliquées de bout en bout.
