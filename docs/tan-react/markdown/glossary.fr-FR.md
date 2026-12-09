---
title: 'Glossaire'
summary:
  'Chaque terme utilisé dans la famille @bemedev/app*, par ordre alphabétique.'
kind: guide
level: beginner
tags:
  - référence
  - vocabulaire
date: '2025-11-30'
author: chlbri
order: 3
---

# Glossaire

Chaque terme utilisé dans la famille `@bemedev/app*`, par ordre alphabétique. Chaque
entrée indique où vit le terme (config, types, options ou binding) afin que vous
sachiez toujours quel jeton vous consultez.

---

## A

### `action`

Un effet de bord nommé, exécuté lorsqu'une transition est prise, qu'un état est entré
(`entry`) ou sorti (`exit`), ou qu'un acteur émet. Dans une config de machine, les
actions sont référencées **uniquement par leur nom sous forme de chaîne** — les
implémentations sont fournies séparément via `provideOptions`, `addOptions` ou
`createOptions`.

```typescript
// config — names only
on: { LOGIN: { target: '/authenticated', actions: 'log' } }

// options — implementations
provideOptions(({ action }) => ({
  actions: { log: action(({ event }) => console.log(event)) },
}))
```

La bibliothèque principale fournit des helpers d'action : `assign`, l'action simple
`action`, `sendTo`, `resend`/`forceSend`, des helpers de lot et de boucle,
`filter`/`erase`, les actions de cycle de vie des activités (`pause`, `resume`,
`stop`) et des actions asynchrones pour les machines asynchrones.

### `activity`

Travail de longue durée et annulable, attaché à un état, déclaré sous `activities`.
Il s'appuie sur `@bemedev/interval3`, un intervalle annulable dont le délai est
**recalculé à chaque passage** (cadence dynamique). Les activités exposent un cycle
de vie pause/reprise/arrêt piloté par l'interpréteur, et leur cycle de vie peut être
observé via les actions de cycle de vie correspondantes.

```typescript
polling: {
  activities: { POLL: 'refresh' },
  on: {
    PAUSE: { actions: 'pausePoll' },
    RESUME: { actions: 'resumePoll' },
    STOP: { actions: 'stopPoll' },
  },
}
```

### `actor`

Le terme générique désignant le **travail externe** auquel une machine se connecte.
Deux types :

| Acteur     | Forme                    | Direction                 | Contrôle     |
| ---------- | ------------------------ | ------------------------- | ------------ |
| `emitters` | `() => Pausable<T>`      | Source → machine (écoute) | aucun        |
| `children` | `() => Interpreter<...>` | Bidirectionnel (dialogue) | API `sendTo` |

Les acteurs sont déclarés dans la config par leur nom et implémentés dans la section
`actors` des options. Voir `emitter`, `child`, `actorsMap`, `sendTo`.

### `after`

Transitions temporisées (retardées). Les clés sont des **noms de délai** (ou des
valeurs fixes) ; la transition se déclenche automatiquement une fois le délai écoulé.
Lorsque plusieurs délais sont déclarés, **le plus court dont la garde est validée
l'emporte**.

```typescript
idle: {
  after: {
    POLL: '/refreshing';
  }
}
// delays: { POLL: 5000 } — provided in the options
```

Quitter l'état avant l'expiration du délai annule le minuteur en attente.

### `always`

Transitions sans événement, évaluées **à chaque entrée dans un état**, avant tout
traitement d'événement. Les candidats sont évalués de haut en bas ; la première garde
validée l'emporte. Une chaîne circulaire de transitions `always` est traitée comme
une opération vide (no-op).

```typescript
gate: {
  always: [
    { guards: 'isAdmin', target: '/adminDashboard' },
    { guards: 'isLoggedIn', target: '/dashboard' },
    '/login', // catch-all fallback
  ],
}
```

### `ambient types`

Déclarations TypeScript fusionnées globalement, sans imports. La CLI écrit
`app.gen.ts` (machines) et `app.contract.gen.ts` (contrats), qui augmentent
l'interface `Register` de `@bemedev/app-contract/registry`. Une machine ou un contrat
nommé résout alors toute sa surface de typage via cette entrée ambiante — aucune
chaîne d'imports nécessaire. Voir `Register`.

### `app.gen.ts` / `app.contract.gen.ts`

Fichiers générés produits par `@bemedev/app-cli`. `app.gen.ts` enregistre les
machines (appels `createMachine('name', ...)` trouvés dans les fichiers
`*.machine.ts` / `*.fsm.ts`) et `app.contract.gen.ts` enregistre les contrats (appels
`createContract('name', ...)` trouvés dans les fichiers `*.contract.ts`). Les deux
alimentent l'interface `Register`.

### `assign`

Le helper d'action principal pour mettre à jour le **contexte**. `assign(key, fn)`
écrit une clé de contexte ; `assign(key, map)` distribue selon l'événement reçu avec
un repli `else`.

```typescript
provideOptions(({ assign }) => ({
  actions: {
    increment: assign('count', ({ context }) => context.count + 1),
    log: assign('logs', {
      LOGIN: ({ context, payload }) => [...context.logs, payload],
      else: ({ context }) => context.logs,
    }),
  },
}));
```

### `actorsMap`

Partie des **types** de la machine : un schéma décrivant les événements et les
payloads de chaque acteur, afin que les émetteurs et les enfants soient entièrement
typés. Déclaré sous `types.actorsMap` et lisible sous la forme
`ContractActorsMap<typeof contract>`.

---

## B

### `betterTimeout`

Utilitaire interne de `@bemedev/app` : un timeout annulable doté d'un gestionnaire
`onError` et d'une borne `maxTime`. Il sous-tend les transitions retardées. Exporté
pour un usage avancé.

### `BetterSet<T>`

Un `Set` étendu fourni par `@bemedev/app`, prenant en charge les intersections par
clé (`common`, `byId`) et d'autres opérations d'ensemble utilisées par le runtime.
Exporté comme utilitaire interne.

### `buildHelpers`

Constructeur de helpers piloté par le contrat, issu de `@bemedev/app-options`, qui
produit les helpers de création d'options sans nécessiter d'instance de machine. Voir
`createOptions`.

---

## C

### `child`

Un acteur qui est un **interpréteur imbriqué**. Le parent le crée via
`actors.children.<name>` et lui parle avec `sendTo` ; l'enfant peut répondre en
traitant les événements déclarés dans sa config. Le contexte public d'un enfant peut
être projeté dans le `pContext` du parent via `contexts`.

```typescript
actors: {
  children: {
    worker: {
      src: 'workerMachine',
      on: { PONG: { actions: 'notify' } },
    },
  },
},
```

### `CLI`

`@bemedev/app-cli`. Commandes :

- `generate` — analyse ponctuelle des fichiers de machine (`*.machine.ts`,
  `*.fsm.ts`), en écrivant `app.gen.ts`.
- `generate --contract` — analyse uniquement les fichiers `*.contract.ts`, en
  écrivant `app.contract.gen.ts`.
- `watch` / `watch --contract` — régénère à chaque changement ; génère aussi un
  squelette `createContract` lorsqu'un nouveau fichier `*.contract.ts` vide apparaît.

La CLI analyse le code source avec un AST (`parseTree`), ce qui rend l'enregistrement
statique et fiable.

### `config`

La définition de la machine : **des données JSON pures et sérialisables**. États,
transitions, noms de gardes, noms d'actions, noms de délais — jamais
d'implémentations.

```typescript
{
  initial: 'idle',
  states: {
    idle: { on: { FETCH: { guards: 'canFetch', target: '/loading' } } },
    loading: { after: { TIMEOUT: '/error' } },
    success: {},
    error: { always: [{ guards: 'hasRetry', target: '/idle' }] },
  },
}
```

Strictement typée : les clés inconnues sont rejetées à la compilation
(`NoExtraKeysConfig`).

### `constructTests`

Helper de `@bemedev/app-vitest`. Construit une séquence de test déclarative pour un
interpréteur — envoyer des événements, déclencher un tick, vérifier — en supprimant
le code répétitif d'`await` et d'assertions dans les suites Vitest.

### `context`

Le **contexte étendu public** de la machine — les données qui changent au fil du
temps. Sa forme est déclarée avec un schéma dans `types.context` ; les valeurs
initiales sont fournies lors de l'appel à `interpret` ; les mises à jour se font
exclusivement via les actions `assign`.

```typescript
interpret(machine, { context: { count: 0, logs: [] } });
```

Accessible via `ContractContext<typeof contract>`.

### `contract`

La **source de vérité unique**. Un objet figé produit par `createContract` qui porte
la `config` de la machine ainsi que toute sa surface de typage (`context`,
`pContext`, `eventsMap`, `actorsMap`, `sync`, `events`, `tags`, `paths` inférés, et
la surface `options`). Il ne contient **aucune** implémentation, il peut donc être
partagé avec des couches API et des consommateurs qui n'ont besoin que des types.

```typescript
const contract = createContract(config, types);
const machine = createMachine(contract);
type Events = ContractEvents<typeof contract>;
```

Également disponible en version nommée : `createContract('auth', config, types)` — le
nom n'existe qu'au niveau du typage et sélectionne l'entrée `Register`
correspondante.

### `createCan` / `createIsInside`

Les bindings SolidJS de `@bemedev/app-solidjs` : des signaux répondant à « cet
événement peut-il être envoyé ? » et « la machine est-elle à l'intérieur de cet état
? ». Miroir des hooks React `useCan` / `useIsInside`.

### `createMachine`

Fabrique centrale de `@bemedev/app`. Accepte un contrat, ou une config plus des
types. Renvoie un `SyncMachine` lorsque `types.sync` vaut `true`, sinon un
`AsyncMachine`. Les machines exposent `provideOptions`, `addOptions`, `createOptions`
et (4.0) `describe`.

### `createOptions`

Fabrique de `@bemedev/app-options` qui construit l'objet d'options **à partir du
contrat seul** — aucune instance de machine n'est nécessaire :

```typescript
const options = createOptions(authContract)(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));
```

Les plugins s'y composent avec `.use(plugin)`.

### `createService` / `createState`

Les bindings SolidJS de `@bemedev/app-solidjs` : `createService` lie un interpréteur
à l'arbre de composants, `createState` sélectionne une tranche d'état sous forme de
signal.

### `createUtilities`

Helper de `@bemedev/app-plugins` qui construit les **utilitaires** de plugin
disponibles dans `createOptions` (les helpers passés à vos fabriques d'options, comme
`same`). Les plugins étendent cette surface d'utilitaires.

---

## D

### `delay`

Une durée nommée utilisée par les transitions `after` et les activités. Fournie dans
la map `delays` des options sous forme de nombre, ou de fonction de l'état courant
pour une **cadence dynamique** :

```typescript
provideOptions(() => ({
  delays: { POLL: 5000, RETRY_DELAY: ({ context }) => context.retryCount * 1000 },
}));
```

Les bornes de délai (min/max) sont prises en charge pour les délais sous forme de
fonction.

### `describe`

Attache des descriptions destinées aux humains et aux agents à **n'importe quel
jeton** (général, états, actions, événements, …) sans polluer la config. Disponible
sur les contrats comme sur les machines ; les appels sont cumulatifs et la hiérarchie
fusionnée est typée par `DescriptionProps`. En 4.0.0, il remplace chaque champ
`description` inline.

```typescript
authContract.describe({
  general: ['Authenticates a user'],
  states: { '/idle': ['Waits for a login attempt'] },
  actions: { login: ['Calls the auth API'] },
});
```

### `Describer`

La forme objet `{ name, description }` des actions en 3.x. **Supprimée en 4.0.0** —
les actions et les gardes sont référencées par leur simple nom sous forme de chaîne
et les descriptions migrent vers `describe`.

---

## E

### `emitter`

Un acteur qui est un **flux pausable** que la machine écoute. Déclaré dans la config
avec des gestionnaires `next`, `error` et `complete` ; implémenté dans les options
sous la forme `() => Pausable<T>`. Les émetteurs ne reçoivent jamais d'événements de
la machine — ce sont des sources en lecture seule. Ils peuvent être limités à un état
(démarrés à l'entrée d'un état, libérés à la sortie).

```typescript
actors: {
  emitters: {
    ticker: {
      next: { actions: 'accumulate' },
      complete: { actions: 'onDone' },
    },
  },
},
```

### `entry` / `exit`

Actions exécutées à l'entrée ou à la sortie d'un état. Déclarées sur le nœud d'état
par leur nom, implémentées comme n'importe quelle autre action.

```typescript
loading: { entry: ['startSpinner'], exit: ['stopSpinner'] }
```

### `event`

Le seul moyen de déclencher du travail depuis l'extérieur :
`service.send('FETCH', payload?)`. Les noms d'événements et les formes de payload
proviennent du schéma `eventsMap`. La machine réagit en mettant l'événement en
correspondance avec les transitions `on` de ses états actifs, de haut en bas, en
traitant d'abord les candidats associés à des gardes.

### `eventsMap`

Partie des **types** de la machine : un schéma associant chaque nom d'événement à son
type de payload — `'never'` (aucun payload accepté), `'undefined'`, `'string'`, des
schémas d'objet, … Il pilote à la fois la signature de `send` et l'union des
événements (`ContractEvents`).

---

## F

### `final state`

Un état terminal **par convention** — généralement nommé `final`. C'est un nœud
d'état ordinaire : il peut porter des tags et, au besoin, déclarer encore des
transitions (la démo du compteur autorise `RESET` depuis `final`).

---

## G

### `guard`

Un prédicat nommé qui conditionne une transition. Référencé par une chaîne dans la
config, implémenté dans la map `guards` des options. Les gardes personnalisées sont
de simples fonctions de `{ context, event, value, tags }` ; les prédicats asynchrones
sont autorisés sur les machines asynchrones. Plusieurs gardes sur une même transition
doivent toutes être validées ; la composition (`and`, `or`) est disponible via
`guardBatch` et des objets de garde inline.

```typescript
on: {
  SUBMIT: [{ guards: 'isOk', target: '/success' }, { guards: 'isRetry', target: '/loading' }, '/error'],
}
```

### `guardBatch`

Helper pour composer des gardes de façon déclarative avec des groupes `and` / `or`,
évalués par `reduceGuards` du runtime.

---

## I

### `initial state`

Le point de départ de la machine : la clé `initial` de premier niveau, plus un
`initial` par niveau imbriqué. L'interpréteur entre dans tout le chemin initial au
démarrage.

### `interpreter` (aussi appelé `service`)

L'instance d'exécution produite par `interpret(machine, { context })`. Elle détient
le contexte, traite les événements, planifie les minuteurs, s'abonne aux acteurs et
notifie les abonnés. Cycle de vie : `start()` → `send(...)` → `stop()` ; libérable
via `Symbol.asyncDispose` (les machines synchrones prennent aussi en charge
`Symbol.dispose`).

Parmi ses membres : `value` (valeur du chemin d'état courant), `context`, `status`,
`state`, `can(event)`, `subscribe(...)` et `send`.

---

## M

### `machine`

L'artefact compilé d'une config et de son contrat : soit un `SyncMachine`, soit un
`AsyncMachine`. Une machine est une donnée inerte dotée d'une surface d'options —
c'est l'**interpréteur** qui lui donne vie.

### `MachineOptions`

La surface d'implémentation d'une machine : `{ actions, guards, delays, actors }`.
Pour les machines et contrats enregistrés (nommés), les clés sont restreintes par
l'entrée `Register`, si bien qu'une implémentation manquante est une erreur de
compilation.

---

## N

### `names, not references`

La règle de conception : les configs référencent les actions, gardes, délais et
acteurs par **nom sous forme de chaîne**. Conséquences : les configs sont
sérialisables en JSON, les implémentations sont interchangeables, la forme de la
config est testable isolément et la CLI peut extraire statiquement chaque nom pour
générer des types précis.

---

## O

### `options`

L'ensemble des implémentations (actions, gardes, délais, acteurs) attachées à une
machine ou à un interpréteur. Attachées avec `machine.provideOptions(...)` /
`machine.addOptions(...)` / `machine.createOptions(...)`, ou construites de manière
autonome avec `createOptions(contract)`. Les appels multiples fusionnent.

### `on`

Transitions déclenchées par événement. Le premier candidat dont la garde est validée
l'emporte ; une simple chaîne est un raccourci qui ne spécifie que la cible.

---

## P

### `parseTree`

L'analyseur AST interne à `@bemedev/app-cli` qui lit statiquement les fichiers de
machines et de contrats, en extrayant noms, configs et types pour alimenter le
générateur.

### `pContext`

Le **contexte privé** : l'état qui remonte des enfants vers leur parent. Déclaré avec
`types.pContext` ; les enfants projettent leur contexte public dedans via leur
mapping `contexts`. Accessible via `ContractPContext<typeof contract>`.

### `Pausable<T>`

Le contrat de flux renvoyé par les émetteurs : une source que l'interpréteur peut
mettre en pause et reprendre. Voir `emitter`.

### `paths`

Tous les chemins d'état déclarés par une config, sous forme d'union de chaînes — par
exemple `'/' | '/idle' | '/authenticated/loading'`. Accessible via
`ContractPaths<typeof contract>` / `StatePaths<T>`.

### `plugin`

Une unité qui étend les utilitaires disponibles dans `createOptions`. Le runtime et
les addons intégrés vivent dans `@bemedev/app-plugins` (`createUtilities`, `same`) ;
les plugins optionnels comme `swap` vivent dans `@bemedev/app-bemedev-plugins` et
s'activent avec `.use(...)`.

### `provideOptions` / `addOptions`

Méthodes de machine (et d'interpréteur) pour attacher des implémentations.
`provideOptions` renvoie la machine pour le chaînage ; les appels répétés fusionnent
les options. `addOptions` d'un interpréteur enrichit un service en cours d'exécution.

### `partialCall` / `toArray` / `trueO`

Des helpers de types et d'exécution intégrés dans `@bemedev/app-utils-bemedev` et
réexportés depuis `@bemedev/app-contract/bemedev` (et `@bemedev/app/bemedev`). Ils
prennent en charge les helpers d'options et le système de typage.

---

## R

### `Register`

L'interface augmentable qui associe les noms enregistrés à leurs surfaces de typage.
Remplie par les fichiers générés `app.gen.ts` / `app.contract.gen.ts`. Un
`createMachine('auth', ...)` ou un `createContract('auth', ...)` nommé résout ses
types via l'entrée correspondante.

### `resend` / `forceSend`

Des helpers d'action qui (re)envoient un événement à la machine elle-même — `resend`
respecte les gardes, `forceSend` les contourne.

### `reduceGuards`

Évaluateur interne qui réduit les lots de gardes (arbres `and` / `or`) à un seul
booléen lors du traitement d'une transition.

---

## S

### `same`

Utilitaire de plugin intégré à `@bemedev/app-plugins` : conserve le comportement
précédent lorsqu'une implémentation n'est pas remplacée — utile pour des correctifs
partiels d'options.

### `sendTo`

Helper d'action pour dialoguer avec un acteur **enfant** par son nom :

```typescript
actions: {
  forwardPing: sendTo({ to: 'worker', event: { type: 'PING' } }),
}
```

### `service`

Synonyme d'**interpréteur** dans cette documentation et dans les bindings React/Solid
(`useService`). Voir `interpreter`.

### `state`

Un nœud de l'arbre `states` de la config. Un nœud d'état peut déclarer : des `states`
imbriqués et `initial`, des transitions `on`/`after`/`always`, des actions
`entry`/`exit`, des `activities`, des `actors` et des `tags`.

### `StatePaths` / `ContractPaths`

Helpers de types qui résolvent l'union de tous les chemins d'état d'une config ou
d'un contrat.

### `swap`

Plugin optionnel de `@bemedev/app-bemedev-plugins`. Convertit une fonction à
plusieurs arguments en une fonction à un seul argument d'état, en associant chaque
index de paramètre à un chemin de contexte — utilisé pour les gardes, actions et
délais calculés à partir du contexte.

```typescript
const isAdult = swap((age: number) => age >= 18)({ '[0]': '[0].context.age' });
```

### `sync machine`

Une machine dont `types.sync` vaut `true` : `send` est synchrone, les actions et les
gardes sont synchrones, `Symbol.dispose` est pris en charge. Sans ce drapeau, la
machine est **asynchrone** : `send` renvoie une promesse et les actions, gardes et
acteurs asynchrones sont autorisés.

---

## T

### `tag`

Métadonnées sous forme de chaînes attachées à un nœud d'état. Les tags de l'état
actif sont lisibles dans chaque callback d'action (`{ tags }`) et dans les bindings
de framework, ce qui permet à l'UI et à la logique de brancher sur des rôles plutôt
que sur des chemins exacts.

```typescript
loading: {
  tags: ['busy'];
}
```

### `target`

La destination d'une transition : un chemin d'état. Les configs de cette famille
utilisent à la fois des noms simples et des chemins absolus `'/a/b'`.

### `transition`

L'arête entre les états. Trois variantes : `on` (déclenchée par événement), `after`
(déclenchée par délai), `always` (sans événement). Une transition porte
éventuellement `guards`, `actions` et une `target`.

### `type` (constructeur de schémas)

Le constructeur de schémas utilisé dans `types` (issu de
`@bemedev/app-contract/typings`, réexporté par `@bemedev/app`). Déclare le contexte,
les payloads d'événements et les maps d'acteurs :

```typescript
createMachine(config, {
  context: type(({ array }) => ({ count: 'number', logs: array({ id: 'string' }) })),
  eventsMap: type({ START: 'never' }),
  sync: true,
});
```

Chaînes primitives : `'string'`, `'number'`, `'boolean'`, `'any'`, `'never'`,
`'undefined'`, plus `array(...)` et des schémas d'objet imbriqués.

---

## U

### `useService`

Hook de `@bemedev/app-reactjs` qui lie un interpréteur à un arbre React. Renvoie
`{ state, can, isInside }` :

- `state({ selector, equals, stateEquals })` — tranche sélectionnée, re-rendue
  lorsque la valeur change au sens de l'égalité profonde.
- `can(...events)` — avec les combinateurs `.or` / `.and`.
- `isInside(...states)` — avec les combinateurs `.or` / `.and`.

### `useState` / `useCan` / `useIsInside`

Hooks React autonomes de `@bemedev/app-reactjs` qui acceptent directement le service.
Voir `useService` pour leurs formes.

---

## V

### `valibot integration`

`@bemedev/app-valibot` : une collection de schémas qui valident les configs de
machine à l'exécution — cibles, types de nœuds, transitions, actions, gardes, acteurs
— avant l'instanciation d'une machine. Utile au build ou aux tests pour détecter tôt
les configs mal formées.

---

## W

### `watch`

Mode CLI (`app-cli watch`, `app-cli watch --contract`) qui régénère les fichiers
`app.gen.ts` / `app.contract.gen.ts` à chaque changement, et génère un modèle
`createContract` pour les fichiers `*.contract.ts` nouvellement créés.
