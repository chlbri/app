---
title: 'Services'
summary:
  "Le cycle de vie de l'interpréteur : interpret, start, send, pause, stop, subscribe
  et les règles de propriété d'une session."
group: concepts
order: 10
tags:
  - interpreter
  - services
  - lifecycle
---

## La machine est inerte ; le service ne l'est pas

Une machine est une configuration typée plus une surface d'options. Elle ne détient
pas d'état courant, de valeur de contexte ni de minuteur. Le service, lui, le fait :

```ts
import { interpret } from '@bemedev/app';

const service = interpret(machine, { context: { count: 0, message: 'Waiting.' } });
```

`interpret` crée une **session**. Chaque appel est indépendant : son propre contexte,
son propre état courant, ses propres minuteurs, ses propres abonnés. C'est pourquoi
une route peut créer un service frais à chaque visite, et pourquoi deux tests ne se
contaminent pas mutuellement.

## Cycle de vie

| Appel                             | Ce qui se passe                                                                                                                 |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `interpret(machine, { context })` | Crée le service. L'état est lisible ; la machine ne réagit pas encore.                                                          |
| `start()`                         | Entre dans le chemin initial, exécute les actions d'entrée, arme les minuteurs `after`, démarre les activités, évalue `always`. |
| `send(event)`                     | Traite un événement via le modèle de transition.                                                                                |
| `pause()`                         | Met en pause les minuteurs et les activités sans libérer l'état.                                                                |
| `resume()`                        | Les reprend depuis la position en pause.                                                                                        |
| `stop()`                          | Annule les minuteurs et les activités et libère les abonnements. L'état reste lisible.                                          |
| `dispose()`                       | Le chemin de libération structuré (`Symbol.dispose` / `Symbol.asyncDispose`).                                                   |

Avant `start()`, `send()` ne fait rien. C'est intentionnel : une machine qui n'est
pas entrée dans son état initial n'a pas encore de transitions légales.

## Lire l'état

Le service expose le snapshot courant via quelques propriétés :

```ts
service.value; // active state value
service.context; // current public context
service.tags; // tags carried by the active configuration
service.status; // runtime status: idle, starting, started, paused, working, sending, stopped or busy
service.state; // the complete snapshot used by subscribers and bindings
```

Les pages devraient privilégier le snapshot complet via les sélecteurs React. Les
scripts et les tests peuvent lire les propriétés directement.

## Envoyer des événements

```ts
service.send('START');
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

Le service vérifie l'état actif, évalue les gardes dans l'ordre, exécute les actions
si un candidat correspond, puis s'installe dans la cible. Si aucun candidat ne
correspond, rien ne se passe — pas d'erreur, pas d'action partielle.

`send` est synchrone et renvoie `void` : l'état et les abonnés sont mis à jour avant
le retour de `send`. Le travail asynchrone passe par des **acteurs promesse**,
déclarés sur l'état et démarrés après ses actions d'entrée ; voir
[Actions](/docs/actions).

## Abonnements

`subscribe` enregistre un écouteur pour les changements d'état :

```ts
const subscription = service.subscribe(snapshot => {
  console.log(snapshot.value, snapshot.context);
});

service.start();
service.send('START');

subscription.unsubscribe();
```

Les abonnés reçoivent le nouveau snapshot après chaque transition et chaque mise à
jour interne du contexte. La liaison React utilise le même canal, avec une
comparaison profonde pour éviter les rendus inutiles.

Un abonné enregistré **avant** `start()` reçoit l'état initial une fois au démarrage.
Ensuite, il observe les changements qui surviennent après l'abonnement. Si vous avez
besoin de la valeur courante sans attendre une transition, lisez `service.state`.

## Pause et reprise

`pause()` est utile pour une machine qui doit retenir ses minuteurs pendant qu'un
onglet est masqué ou qu'une modale est ouverte. La machine conserve sa valeur et son
contexte ; elle cesse simplement de traiter le temps jusqu'à `resume()`.

La mise en pause n'est pas la même chose qu'un **état** en pause. Un état en pause
fait partie du comportement de la machine (l'état `paused` du pomodoro conserve la
phase et le temps restant). Le `pause()` du service est une préoccupation d'exécution
qui s'applique à toute la session.

## Propriété

Un service est une ressource. Décidez qui le possède et quand il meurt :

- **Possédé par le composant** — créez-le dans le composant, démarrez-le dans un
  effet, arrêtez-le dans le nettoyage de l'effet.
- **Possédé par la route** — créez-le dans le contexte de route, afin qu'une
  navigation crée une nouvelle session et que quitter la page détruise l'ancienne.
  Chaque page de la galerie utilise ce schéma.
- **Possédé par le test** — créez-le dans le test, démarrez-le, vérifiez, arrêtez-le.

Ne créez jamais un service dans un singleton au niveau du module, sauf si
l'application a réellement besoin d'une session partagée. Un singleton rend les tests
dépendants de l'ordre et fait que deux pages montées se disputent un même état.

## Une session complète

```ts
import { interpret } from '@bemedev/app';

const service = interpret(machine, { context: { count: 0, message: 'Waiting.' } });

const unsubscribe = service.subscribe(snapshot => {
  console.log('next', snapshot.value);
});

service.start();
service.send('START');

// Later, when the page or the test ends:
unsubscribe.unsubscribe();
service.stop();
```

## Où aller ensuite

- [Liaisons React](/docs/react) — projeter le service dans les composants.
- [Du service à l'écran](/docs/flow-react) — le flux de rendu en détail.
- [Tester un flux](/docs/flow-testing) — des séquences de service avec Vitest.
