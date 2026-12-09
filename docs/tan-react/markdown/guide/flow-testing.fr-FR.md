---
title: 'Tester un flux'
summary:
  'Transformez un service en une séquence Vitest déterministe avec constructTests,
  des helpers personnalisés et des minuteurs simulés.'
group: flows
order: 5
tags:
  - flow
  - testing
  - vitest
install:
  - '@bemedev/app-vitest'
installDev: true
---

## Le service est déjà testable

Comme une machine est une configuration pure et que ses implémentations sont
injectées, un test n’a besoin ni d’un navigateur, ni d’un DOM, ni d’un instantané de
composant. Il lui faut un service et une liste d’événements.

Le paquet optionnel `@bemedev/app-vitest` transforme cette liste en une séquence
déclarative.

## Installation

Utilisez l’installateur ci-dessus pour ajouter `@bemedev/app-vitest` en tant que
dépendance de développement. Le paquet s’attend à trouver `@bemedev/app` et Vitest
dans le projet. Il est conçu pour le service, et non pour une liaison de framework
particulière.

## La plus petite séquence

```ts
import { interpret } from '@bemedev/app';
import { constructTests } from '@bemedev/app-vitest';
import { describe, test } from 'vitest';

import { counterMachine } from './counter.machine';

describe('counter machine', () => {
  const service = interpret(counterMachine, {
    context: { runs: 0, message: 'Waiting.' },
  });

  const { start, send, useStateValue, stop } = constructTests(service);

  test(...start());
  test(...useStateValue('idle'));
  test(...send('START'));
  test(...useStateValue('running'));
  test(...stop());
});
```

Chaque helper renvoie un tuple `[name, callback]`. En le décomposant dans
`test(...)`, on obtient un test Vitest normal doté d’un nom descriptif. C’est l’index
de séquence qui garantit l’exécution ordonnée des tests tout en conservant un nom
individuel pour chacun.

## Vérifier le contexte

Les helpers intégrés vérifient les valeurs d’état et les tags. Pour le contexte, le
callback `helper` permet de créer une assertion typée :

```ts
const { start, send, useStateValue, checkMessage, stop } = constructTests(
  service,
  ({ contexts }) => ({
    checkMessage: contexts(snapshot => snapshot.context.message, 'message'),
  }),
);

test(...start());
test(...send('START'));
test(...checkMessage('Running…'));
test(...stop());
```

`contexts(selector, name)` compare la valeur sélectionnée à la valeur attendue et
inclut le nom dans le titre du test.

## Tester les délais

Une transition retardée a besoin de temps. Utilisez les minuteurs simulés de Vitest
et le helper `waiter` du paquet :

```ts
import { afterAll, describe, test, vi } from 'vitest';

vi.useFakeTimers();

describe('request machine', () => {
  const service = interpret(requestMachine, {
    context: { attempts: 0, message: 'Waiting.' },
  });

  const { start, send, wait, useStateValue, stop } = constructTests(
    service,
    ({ waiter }) => ({ waitResolve: waiter(1_600) }),
  );

  test(...start());
  test(...send('FETCH'));
  test(...useStateValue('loading'));
  test(...waitResolve());
  test(...useStateValue('success'));
  test(...stop());
});

afterAll(() => vi.useRealTimers());
```

Lorsque les minuteurs simulés sont actifs, le waiter les fait avancer au lieu
d’attendre réellement. Sans minuteurs simulés, il attend en temps réel. Les deux
modes exécutent la même séquence.

## Tester le chemin d’annulation

Les tests les plus précieux sont ceux qui prouvent qu’un minuteur **ne se déclenche
pas** après avoir quitté un état :

```ts
test(...start());
test(...send('FETCH'));
test(...useStateValue('loading'));
test(...send('CANCEL'));
test(...useStateValue('idle'));
test(...waitResolve());
test(...useStateValue('idle')); // still idle: the timer was cancelled
test(...stop());
```

Cette dernière assertion constitue le test de non-régression de la règle de durée de
vie des états décrite dans [la boucle du minuteur](/docs/flow-time). Elle échouerait
si quitter l’état n’annulait pas le délai en attente.

## Expéditeurs d’événements personnalisés

Si un test envoie de façon répétée le même événement avec payload, un expéditeur
personnalisé préserve la lisibilité de la séquence :

```ts
const { sendSelect } = constructTests(service, ({ sender }) => ({
  sendSelect: sender('SELECT'),
}));

test(...sendSelect({ name: 'Cola', price: 1.5 }));
```

L’expéditeur est typé par la carte d’événements de la machine : le payload est donc
vérifié à la compilation.

## Que vérifier

Un test de service utile couvre généralement cinq points :

1. **l’état initial** — `start()` puis `useStateValue('idle')` ;
2. **le chemin nominal** — les événements qui mènent à l’état terminal ;
3. **le chemin avec gardes** — les mêmes événements avec un payload ou un contexte
   qui ne passe pas une garde ;
4. **le chemin d’annulation** — quitter l’état avant le déclenchement d’une
   transition retardée ;
5. **le nettoyage** — `stop()` pour qu’aucun minuteur ne fuie vers le test suivant.

Ne vérifiez pas les détails d’implémentation (quelle action s’est exécutée, dans quel
ordre), sauf si cet ordre fait partie du contrat. Vérifiez l’état observable, le
contexte et les tags.

## Un service par fichier de test

Un service possède ses minuteurs et ses abonnements. Créez-en un par fichier de test
si la séquence est linéaire, ou un par test si les tests ont besoin de sessions
indépendantes. Ne partagez jamais un service entre plusieurs fichiers de test ;
Vitest peut les exécuter en parallèle.

## Pour aller plus loin

- [Services](/docs/services) — le cycle de vie testé.
- [La boucle du minuteur](/docs/flow-time) — les règles que les tests protègent.
- [Pomodoro](/docs/machines/pomodoro) — le motif des états jumeaux, à tester
  explicitement.
- [Handshake réseau](/docs/machines/network) — la course entre un timeout et un
  événement.
