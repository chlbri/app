---
title: 'Votre première machine'
summary:
  'Construisez une machine de requête de zéro : config, types, options, service,
  projection React et nettoyage.'
group: start
order: 4
tags:
  - tutoriel
  - prise en main
---

## La machine que nous construisons

Nous allons modéliser un petit flux de requête : un écran d'attente, une phase de
chargement avec un délai d'expiration, un état de succès, un état d'erreur et un
chemin de nouvelle tentative.

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-fm" role="img" viewBox="0 0 680 360" style="display:block;width:100%;height:auto">
<title>Machine de requête : idle, loading, success et error</title>
<style>
#diagram-fm text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-fm .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-fm .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-fm .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-fm .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-fm .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-fm .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-fm .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-fm .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-fm .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-fm .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-fm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="40" y="40" width="100" height="48" rx="10"/><text class="state" x="90.0" y="64.0" text-anchor="middle" dominant-baseline="central">idle</text>
<rect class="box" x="250" y="40" width="120" height="48" rx="10"/><text class="state" x="310.0" y="64.0" text-anchor="middle" dominant-baseline="central">loading</text>
<rect class="box" x="500" y="40" width="120" height="48" rx="10"/><text class="state" x="560.0" y="64.0" text-anchor="middle" dominant-baseline="central">success</text>
<rect class="box" x="255" y="230" width="110" height="48" rx="10"/><text class="state" x="310.0" y="254.0" text-anchor="middle" dominant-baseline="central">error</text>
<path class="flow" d="M 140 64 H 244" marker-end="url(#diagram-fm-arrow)"/>
<path class="flow" d="M 370 64 H 494" marker-end="url(#diagram-fm-arrow)"/>
<text class="event" x="192" y="50" text-anchor="middle" dominant-baseline="central">FETCH</text>
<text class="event" x="433" y="50" text-anchor="middle" dominant-baseline="central">RESOLVE</text>
<path class="flow" d="M 90 320 V 94" marker-end="url(#diagram-fm-arrow)"/>
<path class="flow" d="M 270 88 V 150 H 90"/>
<text class="event" x="180" y="138" text-anchor="middle" dominant-baseline="central">CANCEL</text>
<path class="flow" d="M 290 230 V 94" marker-end="url(#diagram-fm-arrow)"/>
<text class="event" x="278" y="168" text-anchor="end" dominant-baseline="central">RETRY</text>
<path class="flow" d="M 330 88 V 224" marker-end="url(#diagram-fm-arrow)"/>
<text class="event" x="342" y="168" text-anchor="start" dominant-baseline="central">FAIL</text>
<path class="flow" d="M 255 254 H 90"/>
<text class="event" x="172" y="242" text-anchor="middle" dominant-baseline="central">RESET</text>
<path class="flow" d="M 560 88 V 320 H 90"/>
<text class="event" x="430" y="308" text-anchor="middle" dominant-baseline="central">RESET</text></svg>
</figure>

La forme est volontairement réduite, mais elle contient déjà les quatre idées dont
nous avons besoin : les événements, le contexte, une garde et une transition
retardée.

## 1. La configuration

Une machine commence par `createMachine(config, types)`. Le premier argument est
constitué de données pures.

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const requestMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['ready'],
        on: { FETCH: { guards: 'canFetch', target: '/loading', actions: 'begin' } },
      },
      loading: {
        tags: ['busy'],
        after: { RESOLVE: { target: '/success', actions: 'succeed' } },
        on: {
          FAIL: { target: '/error', actions: 'fail' },
          CANCEL: { target: '/idle', actions: 'cancel' },
        },
      },
      success: {
        tags: ['done'],
        on: { RESET: { target: '/idle', actions: 'reset' } },
      },
      error: {
        tags: ['failed'],
        on: {
          RETRY: [
            { guards: 'canRetry', target: '/loading', actions: 'retry' },
            { actions: 'exhausted' },
          ],
          RESET: { target: '/idle', actions: 'reset' },
        },
      },
    },
  },
  {
    context: type({ attempts: 'number', message: 'string' }),
    eventsMap: type({
      FETCH: 'never',
      FAIL: 'never',
      CANCEL: 'never',
      RETRY: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
);
```

Lisez la config comme une liste de faits :

- `idle` est le seul point d'entrée.
- `FETCH` est déclaré uniquement par `idle`, il est donc ignoré pendant le
  chargement.
- `RESOLVE` n'est pas un événement que nous envoyons ; c'est le nom d'un **délai**.
  Quand le minuteur s'écoule, la transition se déclenche d'elle-même.
- `RETRY` a deux candidats. Le premier gagne si sa garde passe ; le second est le
  repli, qui exécute seulement une action et reste dans `error`.

## 2. Les options

La config nomme les implémentations ; `provideOptions` les fournit.

```ts
requestMachine.provideOptions(({ assign }) => ({
  actions: {
    begin: assign(({ context }) => ({
      ...context,
      attempts: context.attempts + 1,
      message: 'Request sent…',
    })),
    succeed: assign('message', () => 'Data received.'),
    fail: assign('message', () => 'The server refused the request.'),
    cancel: assign('message', () => 'Cancelled before the deadline.'),
    retry: assign('message', () => 'Retrying…'),
    exhausted: assign('message', () => 'Retry budget exhausted.'),
    reset: assign(({ context }) => ({
      ...context,
      attempts: 0,
      message: 'Back to idle.',
    })),
  },
  guards: {
    canFetch: ({ context }) => context.attempts < 3,
    canRetry: ({ context }) => context.attempts > 0 && context.attempts < 3,
  },
  delays: { RESOLVE: 1_600 },
}));
```

Règles à retenir :

- Une action qui met à jour le contexte doit passer par `assign`. Ne mutez jamais
  l'objet.
- Lorsqu'un `assign` sans clé reçoit une fonction, cette fonction renvoie **tout le
  contexte**, c'est pourquoi chaque exemple étale `...context`.
- La garde décide seulement si une transition peut se déclencher. Elle ne modifie
  jamais le contexte.
- Le délai est un nombre de millisecondes — ou une fonction de l'état courant,
  traitée dans [Temps : `after` et `always`](/docs/time).

## 3. Le service

`interpret` crée une session.

```ts
import { interpret } from '@bemedev/app';

import { requestMachine } from './request.machine';

const service = interpret(requestMachine, {
  context: { attempts: 0, message: 'Waiting for a request.' },
});

service.start();
service.send('FETCH');

console.log(service.value); // 'loading'
console.log(service.context.attempts); // 1

// The delayed transition fires after 1.6 s.
setTimeout(() => console.log(service.value), 1_700);
```

Un service n'est pas un singleton global. Créez-en un par session — par page, par
requête, par test. Chaque instance possède son propre contexte, ses propres minuteurs
et ses propres abonnés.

## 4. La projection React

Le binding React est une projection fine du service.

```tsx
import { useService } from '@bemedev/app-reactjs';
import { useEffect } from 'react';

import { requestMachine } from './request.machine';

const service = interpret(requestMachine, {
  context: { attempts: 0, message: 'Waiting for a request.' },
});

export function RequestPanel() {
  const hooks = useService(service);
  const state = hooks.state({ selector: snapshot => String(snapshot.value) });
  const message = hooks.state({ selector: snapshot => snapshot.context.message });
  const canFetch = hooks.can('FETCH');

  useEffect(() => {
    service.start();
    return service.stop;
  }, []);

  return (
    <section>
      <p>
        state: <code>{state}</code>
      </p>
      <p>{message}</p>

      <button disabled={!canFetch} onClick={() => service.send('FETCH')}>
        Fetch
      </button>
      <button onClick={() => service.send('FAIL')}>Fail</button>
      <button onClick={() => service.send('RESET')}>Reset</button>
    </section>
  );
}
```

`hooks.can('FETCH')` est un indice structurel : il indique si l'état actif déclare
l'événement. Il **n'évalue pas** les gardes. La garde est évaluée au moment où
l'événement est réellement envoyé. Désactiver le bouton est une courtoisie ; la
machine reste l'autorité.

## 5. Nettoyage

`start()` arme les minuteurs et les activités. `stop()` les annule et libère les
abonnements. Associez-les toujours dans un effet de composant :

```tsx
useEffect(() => {
  service.start();
  return service.stop;
}, []);
```

Si le service vit au niveau de la route, créez-le dans le contexte de la route afin
que la navigation ailleurs détruise la session. La galerie de machines utilise ce
modèle sur chaque page : la route possède un interpréteur frais, et la page ne fait
que le rendre.

## 6. Ce qui vient de se passer

Suivons un `FETCH` de bout en bout :

1. `send('FETCH')` regarde l'état actif, `idle`.
2. La garde `canFetch` lit `context.attempts` et passe.
3. L'action `begin` assigne le contexte suivant.
4. La machine quitte `idle` et entre dans `loading`, en armant le minuteur `RESOLVE`.
5. Quand le minuteur se déclenche, la transition retardée exécute `succeed` et entre
   dans `success`.
6. Les abonnés — y compris React — reçoivent la nouvelle valeur, le contexte et les
   tags.

Si `FAIL` arrive avant le minuteur, la machine quitte `loading` et le minuteur
`RESOLVE` en attente est annulé. Cette annulation est une propriété du runtime, pas
quelque chose que la page doit mémoriser.

## Pour continuer

- [États](/docs/states) et [Événements et transitions](/docs/transitions) — les deux
  moitiés de la configuration.
- [Contexte et assign](/docs/context) — l'état étendu typé en profondeur.
- [Un événement, pas à pas](/docs/flow-event) — le modèle de traitement complet.
- Choisissez un [parcours de machine](/docs/machines) proche de votre propre domaine.
