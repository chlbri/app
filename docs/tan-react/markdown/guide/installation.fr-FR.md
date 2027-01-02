---
title: 'Installation'
summary:
  'Prérequis, choix des packages et configuration de bout en bout la plus petite qui
  produit une machine en fonctionnement.'
group: start
order: 3
tags:
  - installation
  - packages
install:
  - '@bemedev/app'
  - '@bemedev/app-reactjs'
---

## Prérequis

Le runtime est indépendant du framework. Les bindings React nécessitent React 18 ou
plus récent, et la chaîne d'outils du dépôt cible Node.js 22 ou plus récent. Le mode
strict de TypeScript est fortement recommandé : l'essentiel de la valeur de la
famille réside dans les types dérivés.

```bash
node --version
# v22.x or newer
```

## Choisir vos packages

La plupart des applications ont besoin de deux packages : `@bemedev/app` et
`@bemedev/app-reactjs`. Utilisez l'installateur ci-dessus pour les ajouter avec pnpm,
bun, npm ou yarn.

`@bemedev/app` réexporte les API principales d'options, donc une seule dépendance
suffit pour le runtime. Ajoutez les autres uniquement lorsque vous en avez besoin :

| Besoin                                           | Package                 |
| ------------------------------------------------ | ----------------------- |
| Un contrat partagé avec une couche API           | `@bemedev/app-contract` |
| Construire les options sans instance de machine  | `@bemedev/app-options`  |
| Génération de types/registre via la CLI          | `@bemedev/app-cli`      |
| Validation de config avec Valibot                | `@bemedev/app-valibot`  |
| Séquences de test déclaratives pour les services | `@bemedev/app-vitest`   |
| Bindings Solid                                   | `@bemedev/app-solidjs`  |

## Une machine minimale

Créez `counter.machine.ts` :

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const counterMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        on: {
          START: { guards: 'canStart', target: '/running', actions: 'setStarted' },
        },
      },
      running: {
        after: { FINISH: { target: '/done', actions: 'finish' } },
        on: { CANCEL: { target: '/idle', actions: 'reset' } },
      },
      done: { on: { RESET: { target: '/idle', actions: 'reset' } } },
    },
  },
  {
    context: type({ runs: 'number', message: 'string' }),
    eventsMap: type({ START: 'never', CANCEL: 'never', RESET: 'never' }),
  },
).provideOptions(({ assign }) => ({
  actions: {
    setStarted: assign(({ context }) => ({
      ...context,
      runs: context.runs + 1,
      message: 'Running…',
    })),
    finish: assign('message', () => 'Finished by a delayed transition.'),
    reset: assign(({ context }) => ({
      ...context,
      message: `Reset after ${context.runs} run(s).`,
    })),
  },
  guards: { canStart: ({ context }) => context.runs < 3 },
  delays: { FINISH: 1_500 },
}));
```

Trois détails méritent votre attention :

- `send` est synchrone : l'état et les abonnés sont mis à jour immédiatement. Le
  travail asynchrone vit dans des acteurs promesse.
- `eventsMap` est la source de vérité des types. Chaque événement envoyé au service
  est vérifié par rapport à elle.
- `actions`, `guards` et `delays` vivent dans `provideOptions`, pas dans la config.
  La config ne transporte que leurs noms.

## L'interpréter

```ts
import { interpret } from '@bemedev/app';

import { counterMachine } from './counter.machine';

const service = interpret(counterMachine, {
  context: { runs: 0, message: 'Waiting.' },
});

service.start();
service.send('START');
console.log(service.value); // 'running'
console.log(service.context.message); // 'Running…'

// The delayed transition moves it to 'done' after 1.5 s.
setTimeout(() => console.log(service.value), 1_600);

// Release timers and subscriptions when the session ends.
service.stop();
```

`interpret` ne démarre pas la machine. `start()` entre dans le chemin initial,
exécute les actions d'entrée, arme les minuteurs `after` et évalue les transitions
`always`. Rien ne se produit avant.

## Ajouter React

```tsx
import { useService } from '@bemedev/app-reactjs';
import { useEffect } from 'react';

import { counterMachine } from './counter.machine';

const service = interpret(counterMachine, {
  context: { runs: 0, message: 'Waiting.' },
});

export function Counter() {
  const hooks = useService(service);
  const value = hooks.state({ selector: state => state.value });
  const message = hooks.state({ selector: state => state.context.message });

  useEffect(() => {
    service.start();
    return service.stop;
  }, []);

  return (
    <section>
      <p>state: {String(value)}</p>
      <p>{message}</p>
      <button onClick={() => service.send('START')}>Start</button>
    </section>
  );
}
```

Le composant ne possède pas de booléen `isRunning`. Il sélectionne `state.value`, qui
change quand — et seulement quand — la machine change.

## Outillage optionnel

### TypeScript

Activez `strict`. Les schémas sont conçus pour faire apparaître au moment de la
compilation les charges utiles d'événements invalides et les champs de contexte
manquants.

### CLI

Si vous voulez un enregistrement ambiant des machines et des types générés :

```bash
pnpm add -D @bemedev/app-cli
pnpm exec app-cli generate
```

La CLI analyse les fichiers `*.machine.ts` / `*.fsm.ts` et écrit `app.gen.ts`. Un
mode contrat (`app-cli generate --contract`) écrit `app.contract.gen.ts` à la place.
Voir le chapitre [Typage et contrats](/docs/typing) pour le pipeline complet.

### Validation et tests

```bash
pnpm add -D @bemedev/app-valibot @bemedev/app-vitest
```

Valibot valide une config avant l'instanciation ; le package Vitest transforme un
service en une séquence déclarative d'assertions. Les deux sont optionnels, et tous
deux sont couverts dans [Tester un flux](/docs/flow-testing).

## Vérifier l'installation

Exécutez le compilateur TypeScript avant de toucher à l'UI :

```bash
pnpm exec tsc --noEmit
```

Ensuite, démarrez la machine dans un petit script et envoyez un événement. Si
`service.value` change, le runtime et les types sont d'accord. Sinon, vérifiez
d'abord deux choses : `start()` a été appelé, et l'événement est déclaré par l'état
**actif**.

## Pour continuer

- [Votre première machine](/docs/first-machine) — une construction guidée, fichier
  par fichier.
- [États](/docs/states) — la forme de la configuration.
- [Services](/docs/services) — le cycle de vie complet de l'interpréteur.
