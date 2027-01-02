---
title: 'Actions'
summary:
  "La frontière des effets : actions nommées, assign, hooks d'entrée/sortie,
  ordonnancement et séparation sync/async."
group: concepts
order: 5
tags:
  - actions
  - effets
---

## Le seul endroit où le comportement se produit

Les configurations décrivent ce qui peut arriver. Les actions sont l'endroit où
quelque chose arrive réellement : un champ change, un log est écrit, un enfant reçoit
un événement, une requête est lancée.

Dans la configuration, les actions sont des **noms** :

```ts
on: {
  FETCH: {
    target: '/loading',
    actions: ['begin', 'logRequest'],
  },
}
```

L'implémentation vit dans `provideOptions` :

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    begin: assign(({ context }) => ({
      ...context,
      attempts: context.attempts + 1,
      message: 'Request sent…',
    })),
    logRequest: ({ context }) => console.log('fetch', context.attempts),
  },
}));
```

Cette séparation est ce qui garde la configuration sérialisable, diffable et
partageable. Le [chapitre sur le typage](/docs/typing) montre comment les noms sont
vérifiés par rapport à la configuration : une implémentation manquante devient une
erreur de compilation plutôt qu'une surprise à l'exécution.

## assign ou actions simples

| Forme d'action                 | Modifie le contexte | Usage typique                              |
| ------------------------------ | ------------------- | ------------------------------------------ |
| `assign('key', fn)`            | Oui, une clé        | Incrémenter, remplacer un champ            |
| `assign('key', { EVENT: fn })` | Oui, une clé        | Mise à jour pilotée par le payload         |
| `assign(fn)` sans clé          | Oui, tout l'objet   | Réinitialisation, mise à jour multi-champs |
| fonction simple                | Non                 | Journalisation, analytics, effets de bord  |

Une action simple convient pour un travail qui ne touche pas au contexte. Si elle
doit influencer les décisions futures de la machine, elle doit mettre à jour le
contexte via `assign` ; une garde peut alors lire ce changement.

## Le catalogue des helpers d'action

Chaque helper ci-dessous est injecté par le callback d'options. Ils ne s'importent
pas depuis `@bemedev/app` ; déstructurez ceux dont vous avez besoin depuis le
paramètre de `provideOptions`, `addOptions` ou `createOptions`. Chacun possède sa
propre page de référence.

### Contexte

| Helper                   | Effet                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| [`assign`](/docs/assign) | Écrit une clé, plusieurs clés ou tout le contexte                                                |
| [`filter`](/docs/filter) | Conserve les éléments de tableau ou les entrées d'enregistrement qui correspondent à un prédicat |
| [`erase`](/docs/erase)   | Met des clés du contexte à `undefined`, ou efface tout le contexte                               |

### Composition et répétition

| Helper                       | Effet                                                             |
| ---------------------------- | ----------------------------------------------------------------- |
| [`action`](/docs/action)     | Exécute un effet de bord et laisse le contexte intact             |
| [`batch`](/docs/batch)       | Exécute plusieurs actions dans l'ordre comme une seule action     |
| [`_for`](/docs/for)          | Répète une action un nombre fixe ou calculé de fois               |
| [`_while`](/docs/while)      | Répète une action tant qu'un prédicat est vrai (vérifié au début) |
| [`_doWhile`](/docs/do-while) | Répète une action tant qu'un prédicat est vrai (vérifié à la fin) |

### Événements et acteurs

| Helper                          | Effet                                                                |
| ------------------------------- | -------------------------------------------------------------------- |
| [`sendTo`](/docs/send-to)       | Envoie un événement à un acteur enfant                               |
| [`resend`](/docs/resend)        | Rediffuse un événement vers cette machine lorsqu'il n'est pas bloqué |
| [`forceSend`](/docs/force-send) | Rediffuse un événement vers cette machine quel que soit son état     |

### Activités et minuteurs

| Helper                                    | Effet                                              |
| ----------------------------------------- | -------------------------------------------------- |
| [`pauseActivity`](/docs/pause-activity)   | Gèle une activité en cours, en préservant son état |
| [`resumeActivity`](/docs/resume-activity) | Réarme une activité mise en pause                  |
| [`stopActivity`](/docs/stop-activity)     | Libère une activité pour la visite d'état en cours |
| [`pauseTimer`](/docs/pause-timer)         | Gèle un minuteur nommé                             |
| [`resumeTimer`](/docs/resume-timer)       | Réarme un minuteur en pause                        |
| [`stopTimer`](/docs/stop-timer)           | Libère un minuteur nommé                           |

## Ordre

Les actions d'un tableau s'exécutent **dans l'ordre**, et chacune reçoit le résultat
de la précédente :

```ts
DEPOSIT: {
  actions: ['depositBalance', 'depositMessage'],
},
```

Si les deux actions affectent des clés différentes, l'ordre n'a généralement pas
d'importance. Si elles affectent la même clé, la dernière l'emporte. Si la seconde
action lit la clé écrite par la première, l'ordre fait partie de la spécification.

Les actions de la transition s'exécutent avant que la machine ne s'installe dans la
cible. Les actions d'entrée de la cible s'exécutent ensuite. Les actions de sortie
des états quittés s'exécutent pendant la phase de sortie. La séquence exacte figure
dans [Un événement, étape par étape](/docs/flow-event).

## Actions d'entrée et de sortie

Un état peut déclarer des actions pour les moments où il est entré et sorti :

```ts
heating: {
  tags: ['active', 'heating'],
  entry: 'markHeat',
  after: { REACHED: { target: '/idle', actions: 'settle' } },
},
```

Les actions d'entrée sont utiles pour dériver du contexte du fait qu'un état a été
entré : marquer un mode, démarrer une mesure, annoncer une phase. Les actions de
sortie servent au nettoyage. Les minuteurs et activités déclarés par l'état sont
annulés automatiquement à sa sortie ; les actions `exit` concernent vos propres
ressources.

Les actions d'entrée/sortie s'exécutent aussi lorsqu'un parent composé est entré ou
sorti. Le parent est entré avant son enfant initial, et sorti après ses descendants
actifs. Ce point est traité dans [Hiérarchie et états imbriqués](/docs/hierarchy).

## Actions à la racine

Une action peut vivre sur une transition racine et être disponible partout :

```ts
{
  initial: 'stopped',
  on: {
    VOLUME_UP: { actions: 'louder' },
    VOLUME_DOWN: { actions: 'quieter' },
  },
  states: { /* … */ },
}
```

Le [lecteur multimédia](/docs/machines/media-player) l'utilise pour le volume :
l'action est légale dans chaque état de transport, et elle ne change jamais le
transport. Le [tunnel de commande](/docs/machines/checkout) utilise un `RESET` racine
pour revenir au panier depuis n'importe quelle étape.

## Runtime synchrone et acteurs promesse

Il existe un seul runtime : les transitions, actions et gardes sont synchrones.
`send` met à jour l'état et ses abonnés immédiatement et renvoie `void`.

Un travail asynchrone se déclare comme un **acteur promesse** sur l'état. La source
de l'acteur est fournie dans les options sous `actors.promises` :

```ts
// config
loading: {
  actors: {
    fetch: {
      then: { target: '/done', actions: 'onLoaded' },
      catch: { target: '/failed', actions: 'onFailed' },
      finally: ['onFinally'],
    },
  },
}

// types
actorsMap: type({ promises: { fetch: { then: 'number', catch: 'string' } } })

// options
actors: {
  promises: {
    fetch: ({ context }) => fetchUser(context.id),
  },
}
```

La source démarre à l'entrée de l'état, après toutes les actions `entry`, et ne
bloque jamais la machine tant qu'elle est en attente. À la résolution ou au rejet, le
runtime envoie l'événement interne `fetch::then` ou `fetch::catch`, applique la
transition correspondante (ses actions, gardes et cible) et exécute `finally` sur les
deux chemins. Les résolutions qui arrivent après la sortie de l'état sont ignorées ;
réentrer dans l'état redémarre la source.

Chaque machine de la galerie utilise ce runtime synchrone, car les pages sont des
simulations locales. Recourez à un acteur promesse lorsqu'un travail doit attendre le
réseau. Voir [Typage et contrats](/docs/typing) pour la carte des acteurs et
[Services](/docs/services) pour le cycle de vie de l'interpréteur.

## Les effets de bord appartiennent à la périphérie

Une bonne action est petite et honnête sur ce qu'elle touche :

- affecter le résultat d'un calcul ;
- déléguer les entrées/sorties à un client injecté ;
- notifier un enfant, journaliser ou émettre une métrique.

La configuration de la machine n'importe jamais ce client. La page ou l'application
fournit l'implémentation via les options. C'est ce qui rend la même machine testable
avec un faux client et exécutable dans un navigateur avec le vrai.

## Pour continuer

- [Helpers d'action](/docs/assign) — une page de référence par helper.
- [Temps : `after` et `always`](/docs/time) — des actions pilotées par le temps
  plutôt que par des événements.
- [Services](/docs/services) — le cycle de vie qui exécute ces actions.
- [Distributeur automatique](/docs/machines/vending) — des affectations pilotées par
  le payload et une délivrance différée.
- [Tunnel de commande](/docs/machines/checkout) — des transitions multi-actions et un
  reçu.
