---
title: 'FAQ — questions et réponses'
summary:
  'Toutes les questions qu’une personne peut raisonnablement se poser au sujet de la
  famille @bemedev/app*, regroupées par thème.'
kind: qa
level: beginner
tags:
  - faq
  - assistance
date: '2025-11-30'
author: chlbri
order: 0
---

# FAQ — questions et réponses

Toutes les questions qu’une personne peut raisonnablement se poser au sujet de la
famille `@bemedev/app*`, regroupées par thème. Si votre question porte sur un terme,
consultez d’abord le [`glossary`](./glossary.md) ; si elle porte sur le modèle,
consultez le [concept de statechart](./statechart.md).

**Aller à :** [Premiers pas](#premiers-pas) · [Concepts](#concepts) ·
[Contrats et types](#contrats-et-types) ·
[Actions, gardes et délais](#actions-gardes-et-délais) · [Acteurs](#acteurs) ·
[Outillage](#outillage) · [Frameworks](#frameworks) · [Migration](#migration) ·
[Dépannage](#dépannage)

---

## Premiers pas

### Qu’est-ce que `@bemedev/app` ?

Une famille de bibliothèques TypeScript pour construire des **machines à états
finis** avec une API déclarative, entièrement typée. Les machines s’écrivent comme de
pures données (états, transitions, noms de gardes, noms d’actions), les
implémentations sont fournies séparément, et la surface de typage est dérivée d’un
**contrat** — l’unique source de vérité pour toute la famille.

### Que dois-je installer ?

```bash
pnpm add @bemedev/app
```

Prérequis : **Node.js ≥ 24**, **TypeScript ≥ 6.0**, **ESM uniquement**. Pour les
frameworks : React ≥ 18 pour `@bemedev/app-reactjs`.

### Quel paquet importer au quotidien ?

En général, uniquement `@bemedev/app`. Il réexporte l’API d’options (ainsi que les
helpers partagés sous `/bemedev`), de sorte qu’une seule dépendance couvre le
runtime. Ajoutez `@bemedev/app-reactjs` ou `@bemedev/app-solidjs` pour les bindings,
`@bemedev/app-cli` pour la génération de code, `@bemedev/app-vitest` pour les tests
et `@bemedev/app-valibot` pour la validation de configuration.

### Est-ce ESM uniquement ?

Oui. Les paquets sont publiés en modules ESM et le dépôt cible des versions modernes
de Node (≥ 24) et de TypeScript (≥ 6) — aucune version CommonJS n’est fournie.

### Quelle est la licence ?

MIT.

### Où puis-je le voir en action ?

- Démo ReactJS : <https://bemedev-app-reactjs.vercel.app>
- Démo SolidJS : <https://app-solidjs.vercel.app>
- Le site de documentation dans [`../tan-react`](../tan-react) fait tourner des
  machines en direct sur la page.

---

## Concepts

### Quelle est la différence entre une machine et un interpréteur ?

La machine est la **définition** : de pures données et une surface d’options, inertes
par nature. L’interpréteur (aussi appelé **service**) est le **runtime** créé par
`interpret(machine, { context })` : il détient le contexte, traite les événements,
planifie les minuteries et notifie les abonnés. Une même machine peut alimenter
n’importe quel nombre de services indépendants.

### Qu’est-ce qu’un contrat, et pourquoi est-il « l’unique source de vérité » ?

Un contrat est un objet gelé `{ config, types, descriptions, describe }` produit par
`createContract`. Il porte la configuration de la machine ainsi que **toute la
surface de typage** — contexte, contexte privé, table des événements, table des
acteurs, tags, chemins et surface d’options. Chaque classe de machine et
d’interpréteur est paramétrée par lui, si bien que rien n’est jamais typé deux fois.
Comme il ne contient aucune implémentation, il peut être partagé sans risque avec des
couches API qui n’importent jamais le runtime.

### Pourquoi les actions et les gardes sont-elles référencées par des noms de chaînes ?

Quatre raisons, directement issues de la conception :

1. La configuration reste **sérialisable en JSON**.
2. Les implémentations sont **interchangeables** sans toucher à la configuration.
3. Les tests peuvent vérifier la **forme de la configuration** indépendamment des
   effets de bord.
4. La CLI peut **extraire statiquement chaque nom** et générer des types TypeScript
   précis à partir de l’AST.

### Quelle est la différence entre `context` et `pContext` ?

`context` est l’état étendu public — les données que votre machine possède et modifie
avec `assign`. `pContext` est le **contexte privé** : l’état qui remonte des
interpréteurs enfants vers leur parent via le mapping `contexts` de l’enfant. Tous
deux sont déclarés avec des schémas dans `types`.

### À quoi servent les tags ?

Les tags sont des métadonnées textuelles attachées aux nœuds d’état
(`loading: { tags: ['busy'] }`). Ils permettent aux actions et aux composants de
raisonner sur des **rôles** (« sommes-nous dans quelque chose de busy ? ») plutôt que
sur des chemins exacts, et ils sont lisibles dans chaque callback d’action et chaque
binding de framework.

### Que signifient `on`, `after` et `always` ?

- `on` — transitions pilotées par événements : `service.send('FETCH')` les déclenche.
- `after` — transitions différées : elles se déclenchent automatiquement une fois
  qu’un délai nommé s’est écoulé ; quitter l’état annule la minuterie.
- `always` — transitions sans événement : réévaluées à chaque entrée dans l’état,
  avant tout événement, comme une porte qui repositionne la machine.

### Comment exécuter du travail asynchrone ?

Il existe un seul runtime avec un `send` synchrone. Déclarez un **acteur promesse**
sur l'état (`actors: { load: { then, catch, finally } }`) et fournissez sa source
dans `actors.promises`. La source démarre après les actions d'entrée de l'état et ne
bloque jamais la machine ; à la résolution, le runtime applique `then` ou `catch` et
exécute toujours `finally`. Voir [Actions](/docs/actions).

### Quelle est la différence entre les émetteurs et les enfants ?

Les deux sont des **acteurs**, mais la direction diffère :

- Un **émetteur** est un flux avec pause que la machine _écoute_ —
  `() => Pausable<T>` avec des gestionnaires `next` / `error` / `complete`. Il ne
  reçoit jamais d’événements de la machine.
- Un **enfant** est un interpréteur imbriqué auquel la machine _parle_, via `sendTo`.
  Il peut répondre par des événements et projeter son contexte dans le `pContext` du
  parent.

### En quoi cela diffère-t-il de XState ?

Tous deux s’inspirent des statecharts et sont hiérarchiques. Les choix distinctifs
ici :

- **Contract-first** : la configuration et toute sa surface de typage vivent dans un
  paquet de contrat autonome et partageable — la couche API peut consommer les types
  sans le runtime.
- **Configurations sérialisables en JSON** : des noms de chaînes partout, aucune
  implémentation en ligne, aucun comportement caché dans la définition.
- **Génération de types par la CLI** : un parseur AST enregistre machines et contrats
  dans des types ambiants, si bien que les noms se résolvent partout sans chaînes
  d’imports.
- **Une famille de petits paquets** (options, validation valibot, séquences vitest)
  plutôt qu’un framework unique — et un runtime assez petit pour être embarqué là où
  cela compte.

---

## Contrats et types

### Comment les événements obtiennent-ils leurs types de payload ?

Depuis le schéma `eventsMap` : `type({ LOGIN: 'undefined', TOGGLE: 'string' })`.
`'never'` signifie que l’événement n’accepte aucun payload. Le même schéma produit la
signature de `send`, l’union des événements (`ContractEventsOf`) et les arguments des
callbacks d’action.

### Comment le contexte est-il typé ?

Via le schéma `context` dans `types` — primitives, objets imbriqués et `array(...)`.
La valeur initiale est fournie au moment de l’`interpret` et TypeScript la vérifie
par rapport au `ContractContextOf` dérivé.

### Qu’est-ce que l’interface `Register` ?

Une interface extensible qui associe les **noms enregistrés** à leurs surfaces de
typage. La CLI la remplit en générant `app.gen.ts` (machines) et
`app.contract.gen.ts` (contrats). Ensuite, `createMachine('auth', ...)` et
`createContract('auth', ...)` résolvent leurs types via l’entrée ambiante
correspondante.

### Comment enregistrer une machine ou un contrat pour la CLI ?

- Machines : un appel `createMachine(...)` exporté par défaut dans un fichier
  `*.machine.ts` ou `*.fsm.ts` — utilisez la forme **nommée**
  `createMachine('auth', config, types)` pour que l’enregistrement ait une clé.
- Contrats : un appel **nommé** `createContract('auth', ...)` exporté par défaut dans
  un fichier `*.contract.ts`. La forme non nommée n’est pas détectable, car elle ne
  porte aucun nom.

Ensuite, exécutez `app-cli generate` (machines, par défaut) ou
`app-cli generate --contract` (contrats uniquement).

### Suis-je obligé d’utiliser la CLI ?

Non. La CLI existe pour faire résoudre les noms de manière **ambiante** — surtout
utile dans les grandes bases de code où les chaînes d’imports finiraient par boucler.
Vous pouvez toujours passer le contrat explicitement (`createMachine(authContract)`)
et sauter la génération.

---

## Actions, gardes et délais

### Comment mettre à jour le contexte ?

Avec le helper d’action `assign` — la seule voie autorisée :

```typescript
assign('count', ({ context }) => context.count + 1);
```

`assign(key, map)` distribue selon l’événement reçu avec un repli `else`.

### Les actions peuvent-elles lire l’événement et son payload ?

Oui — chaque callback d’action reçoit `{ context, event, value, tags }` (et `payload`
lorsque l’événement en transporte un). Les tables `assign` par événement sont
indexées sur le nom de l’événement.

### Comment exécuter plusieurs actions sur une même transition ?

Passez un tableau : `actions: ['validate', 'save', 'log']`. Elles s’exécutent dans
l’ordre.

### Comment les gardes se composent-elles ?

Les tableaux en ligne signifient « toutes doivent passer ». Pour une logique plus
riche, utilisez `guardBatch` avec des groupes `and` / `or`, évalués par le
`reduceGuards` du runtime. Les gardes sont synchrones ; placez les vérifications
asynchrones dans des acteurs promesse.

```typescript
SUBMIT: [
  { guards: 'isOk', target: '/success' },
  { guards: 'isRetry', target: '/loading' },
  '/error',
];
```

### Comment fonctionnent les transitions différées ?

Déclarez `after` dans l’état et fournissez le délai par son nom dans les options :

```typescript
loading: {
  after: {
    RESOLVE: '/success';
  }
}
// provideOptions(() => ({ delays: { RESOLVE: 1600 } }))
```

Avec plusieurs délais, **le plus court dont la garde passe l’emporte**. Un délai peut
aussi être une fonction de l’état courant
(`({ context }) => context.retryCount * 1000`) avec des bornes min/max optionnelles.

### Comment annuler une transition différée ?

Quittez l’état — `on: { CANCEL: '/idle' }` — et l’interpréteur annule les minuteries
en attente à la sortie. C’est toute la réponse ; il n’existe pas d’API manuelle de
minuterie.

### Quand utiliser une activité plutôt que `after` ?

`after` est une minuterie **à usage unique**. Une activité est un travail
**récurrent** lié à la durée de vie d’un état (polling, progression), avec des
actions pause/reprise/arrêt et un délai **recalculé à chaque passage** — une cadence
dynamique par conception.

---

## Acteurs

### Comment connecter un flux (WebSocket, observable…) ?

En tant qu’**émetteur** : déclarez ses gestionnaires dans la configuration,
implémentez-le dans les options sous la forme `() => Pausable<T>`. La machine réagit
à `next` / `error` / `complete` comme à n’importe quel autre événement. Les émetteurs
peuvent être limités à un état — démarrés à l’entrée, libérés à la sortie.

```typescript
actors: {
  emitters: { feed: { next: { actions: 'push' }, error: { actions: 'logError' } } },
}
```

### Comment exécuter du travail asynchrone (fetch, requêtes) ?

Comme un **acteur promesse** : déclarez `then` / `catch` / `finally` sur l'état et
fournissez la source sous `actors.promises`. La promesse n'est pas bloquante et
démarre à l'entrée de l'état, après les actions d'entrée ;
`actorsMap: type({ promises: { load: { then: '…', catch: '…' } } })` type les
payloads `load::then` / `load::catch`.

### Comment communiquer avec une machine enfant ?

Avec `sendTo` dans une action :

```typescript
sendTo({ to: 'worker', event: { type: 'PING' } });
```

Les réponses de l’enfant arrivent comme des événements déclarés dans sa configuration
(`on: { PONG: ... }`), et son contexte peut être projeté dans votre `pContext` via
`contexts`.

---

## Outillage

### Comment valider une configuration de machine à l’exécution ?

Avec `@bemedev/app-valibot` : des collections de schémas qui valident les cibles, les
types de nœud, les transitions, les actions, les gardes et les acteurs **avant
l’instanciation** — utile dans les tests et au moment du build pour détecter tôt les
configurations malformées.

### Comment tester les machines ?

Deux niveaux :

1. **Forme de la configuration** — comme les configurations sont de pures données,
   vérifiez-les directement, sans implémentations ni minuteries.
2. **Comportement du service** — pilotez un véritable interpréteur. Le
   `constructTests` de `@bemedev/app-vitest` génère la séquence send/tick/assert de
   façon déclarative, ce qui supprime le code répétitif des `await` manuels.

### Que fait `app-cli watch` ?

Il régénère les fichiers ambiants à chaque changement. Il initialise aussi les
fichiers `*.contract.ts` nouvellement créés avec un modèle de départ
`createContract`. Lancez `app-cli watch --contract` pour le mode contrats uniquement.

---

## Frameworks

### Comment l’utiliser avec React ?

`@bemedev/app-reactjs` lie un service à l’arbre de composants. `useService(service)`
renvoie `{ state, can, isInside }` :

```tsx
const hooks = useService(service);
const value = hooks.state({ selector: s => s.value });
const canStart = hooks.can('START');
```

Les hooks autonomes `useState`, `useCan` et `useIsInside` acceptent le service
directement, et `useCan`/`useIsInside` exposent les combinateurs `.or` / `.and`. Les
re-rendus sont protégés par une comparaison profonde ; `selector`, `equals` et
`stateEquals` vous donnent un contrôle total.

### Comment l’utiliser avec Solid ?

`@bemedev/app-solidjs` transpose les hooks en signaux : `createService`,
`createState`, `createCan`, `createIsInside`.

### Comment les services s’intègrent-ils au SSR / TanStack Start ?

Créez-les par requête dans le contexte du routeur et lisez-les via `useRouteContext`
— le schéma utilisé par les applications de démonstration et de documentation de la
famille. Démarrez-les depuis un effet client ; l’état initial est rendu à l’identique
sur le serveur, puis l’instance cliente prend le relais.

---

## Migration

### Qu’est-ce qui casse dans la version 4.0.0 ?

`description` est supprimé de **chaque token** — actions comprises — et la forme
`{ name, description }` (`Describer`) n’est plus acceptée. Référencez les actions et
les gardes par leur simple nom de chaîne ; les états, acteurs, activités et
transitions perdent purement et simplement le champ. Les descriptions migrent vers la
méthode `describe` (disponible à la fois sur les contrats et les machines), ce qui
garde les configurations en pures données tout en permettant à l’outillage et aux
agents de lire les métadonnées à la demande. La version 3.3.1 n’a modifié aucun
comportement du runtime : elle a annoncé le changement pour que la migration puisse
commencer.

### Je migre depuis 3.2.x — autre chose ?

`@bemedev/app-utils-bemedev` n’est plus une dépendance de pair. Importez les helpers
partagés depuis `@bemedev/app-contract/bemedev` (réexportés par
`@bemedev/app/bemedev`) et retirez l’ancien paquet de votre installation.

---

## Dépannage

### `send()` ne fait rien. Pourquoi ?

Vérifiez, dans l’ordre :

1. Le service est-il **démarré** ? `service.start()` doit avoir été exécuté.
2. Une transition pour cet événement existe-t-elle sur l’**état actif** (ou l’un de
   ses ancêtres) ?
3. Une **garde** le rejette-t-elle ? `service.can(event)` vous indique seulement que
   l’état actif déclare une transition pour l’événement — les gardes sont évaluées au
   moment de l’envoi, donc un `true` renvoyé par `can` ne garantit pas que la
   transition se déclenche. Inspectez la garde et le contexte qu’elle lit.

### Les événements sont typés `any` / de manière incorrecte. Pourquoi ?

La sortie de la CLI est obsolète ou absente. Lancez `app-cli generate` (`--contract`
pour les contrats) ou redémarrez `app-cli watch`. Vérifiez aussi que la forme nommée
a été utilisée (`createMachine('auth', ...)`) — les formes non nommées ne sont pas
détectables par le générateur.

### TypeScript rejette ma configuration avec des erreurs de clés supplémentaires.

Les configurations sont strictement typées (`NoExtraKeysConfig`) : les clés inconnues
sont des erreurs de compilation, ce qui permet d’attraper avant l’exécution des
fautes de frappe comme `tag` au lieu de `tags`.

### La machine n’avance pas après être entrée dans un état.

Deux suspects habituels : une garde `always` qui ne passe jamais (aucune
correspondance signifie aucune action), ou une transition différée qui attend un
délai jamais fourni dans `options.delays`. Inspectez `service.can(...)` et les délais
armés.

### Mon activité continue de tourner après avoir quitté l’état.

Ce ne devrait pas être le cas — l’interpréteur libère les acteurs limités à l’état à
la sortie. Si vous avez démarré un travail manuellement dans une action (au lieu de
déclarer une entrée `activities`), déplacez-le dans une véritable activité pour que
le runtime gère le cycle de vie à votre place.
