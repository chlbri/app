---
title: 'Typage et contrats'
summary:
  'Schémas de types, cartes d’événements, options inférées, enregistrement ambiant et
  pipeline facultatif contrat/CLI.'
group: concepts
order: 9
tags:
  - typescript
  - contracts
---

## Les types font partie de la machine

`createMachine` prend un second argument qui décrit les données autour de la
configuration :

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const machine = createMachine(config, {
  context: type({ count: 'number', message: 'string' }),
  eventsMap: type({ START: 'never', SELECT: { name: 'string', price: 'number' } }),
});
```

Cet argument n’est pas une annotation cosmétique. C’est la source à partir de
laquelle la machine dérive :

- le type de contexte utilisé par les actions et les gardes ;
- le type de payload de chaque événement ;
- les noms d’événements et chemins d’états légaux ;
- les types de la carte des acteurs, y compris les payloads d’acteurs promesse ;
- les tags disponibles pour les sélecteurs.

Rien n’est déclaré deux fois. Ajouter une clé à `context` modifie immédiatement
chaque callback qui la lit.

## Le vocabulaire des schémas

Le helper `type` provient de `@bemedev/app-contract/typings` (réexporté depuis
`@bemedev/typings`). Les formes courantes :

| Forme                 | Signification                            |
| --------------------- | ---------------------------------------- |
| `'string'`            | Une chaîne primitive                     |
| `'number'`            | Un nombre primitif                       |
| `'boolean'`           | Un booléen primitif                      |
| `'never'`             | Aucun payload                            |
| `'undefined'`         | Un payload indéfini                      |
| `{ key: 'string' }`   | Un objet strict                          |
| `array('string')`     | Un tableau de chaînes                    |
| `record('number')`    | Une table de nombres indexée par chaînes |
| `partial({ … })`      | Un objet dont les clés sont facultatives |
| `union(...)`          | Une union de schémas                     |
| `litterals('a', 'b')` | Une union de littéraux                   |

Les schémas se composent. Un payload peut contenir des tableaux, des objets imbriqués
et des unions ; le type `payload` qui en résulte dans une garde ou une action suit
automatiquement.

## Les événements sont typés au point d’appel

```ts
service.send('START'); // ok
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } }); // ok

// @ts-expect-error — SELECT requires a payload
service.send('SELECT');

// @ts-expect-error — price must be a number
service.send({ type: 'SELECT', payload: { name: 'Cola', price: '1.5' } });
```

Le compilateur détecte à la fois le payload manquant et le mauvais type de champ.
C’est la raison principale de définir `eventsMap` même lorsque le runtime lui-même
n’a pas besoin du schéma.

## Les options sont vérifiées par rapport à la configuration

Le callback `provideOptions` est typé par la configuration de la machine. Un nom de
garde ou d’action absent de la configuration est rejeté, et un nom de configuration
sans implémentation apparaît comme une erreur de type.

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    // The key is checked against every action name used in the config.
    increment: assign('count', ({ context }) => context.count + 1),
  },
  guards: { canStart: ({ context }) => context.count < 3 },
}));
```

Il en va de même pour les délais. C’est le sens pratique de « le contrat est l’unique
source de vérité » : il n’y a pas de seconde liste de noms à maintenir.

## `send` synchrone et acteurs promesse

Il n’y a pas de variante de runtime à choisir : `send` est toujours synchrone et
renvoie `void`.

```ts
const service = interpret(machine, { context });
service.send('START'); // returns void; value et context sont mis à jour immédiatement
```

Le travail asynchrone est typé via la carte des acteurs. Un acteur promesse déclare
les payloads résolus (`then`) et rejetés (`catch`) :

```ts
const machine = createMachine(config, {
  context: type({ user: 'string', error: 'string' }),
  eventsMap: type({ LOAD: 'never' }),
  actorsMap: type({ promises: { load: { then: 'string', catch: 'string' } } }),
});
```

Les événements `load::then` et `load::catch` sont alors disponibles dans les cartes
d’actions (par exemple `assign('user', { 'load::then': ({ payload }) => payload })`)
avec des payloads rétrécis. Voir [Actions](/docs/actions) pour le cycle de vie.

## Contrats et CLI

Le runtime principal accepte directement la configuration et le schéma, comme dans
chaque page de la galerie. Pour un projet plus vaste, la couche de contrats rend la
même définition partageable avec des couches qui ne doivent pas importer le runtime :

```ts
import { createContract } from '@bemedev/app-contract';

export const authContract = createContract(config, {
  context: type({ count: 'number' }),
  eventsMap: type({ LOGIN: 'undefined' }),
});
```

La CLI peut ensuite analyser les fichiers `*.contract.ts` et générer des
enregistrements ambiants :

```bash
app-cli generate --contract   # writes app.contract.gen.ts
app-cli generate              # writes app.gen.ts for machine files
app-cli watch                 # regenerates on save
```

Les fichiers générés augmentent l’interface `Register`, de sorte qu’un nom tel que
`'auth'` se résout partout avec toute sa surface de typage — options, événements,
contexte, tags et chemins — sans chaîne d’imports entre les fichiers. Le contrat
lui-même reste dépourvu d’implémentations et peut être partagé sans risque avec une
couche API.

Cette approche est facultative. Les petites machines de ce guide utilisent la forme
directe, car elle comporte moins d’éléments à gérer ; le pipeline de contrats est là
lorsqu’une base de code a besoin d’un enregistrement généré et d’un partage de types
entre paquets.

## Lire les erreurs de type

La plupart des erreurs de type de cette bibliothèque relèvent de l’un des quatre cas
suivants :

1. **Une incohérence de payload d’événement.** Le schéma `eventsMap` et l’appel
   `send` ne concordent pas. Corrigez le schéma ou l’appel, pas la machine.
2. **Une clé de contexte manquante.** `interpret` exige chaque clé déclarée par
   `context`.
3. **Un nom d’action, de garde ou de délai inconnu.** La configuration référence un
   nom que `provideOptions` n’implémente pas, ou inversement.
4. **Une incohérence de payload d’acteur promesse.** Le payload dans
   `actorsMap.promises` ne concorde pas avec un gestionnaire `then`/`catch` ou avec
   le type résolu de la source.

Dans la plupart des cas, le message du compilateur pointe le nom dans la
configuration. Commencez par vérifier le schéma ; l’implémentation suit généralement.

## Pour aller plus loin

- [Services](/docs/services) — les types du runtime en action.
- [Bindings React](/docs/react) — sélecteurs et hooks typés.
- [Installation](/docs/installation) — les paquets derrière chaque import.
