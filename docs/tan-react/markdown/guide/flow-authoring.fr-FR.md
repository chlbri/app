---
title: "De la configuration à l'application"
summary:
  "Le parcours d'écriture : d'une phrase métier à un service en cours d'exécution,
  avec un passage de relais explicite à chaque étape."
group: flows
order: 1
tags:
  - flux
  - écriture
---

## Le pipeline

Chaque machine de cette famille suit le même chemin :

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-fa" role="img" viewBox="0 0 760 470" style="display:block;width:100%;height:auto">
<title>Pipeline d'écriture, d'une phrase métier à un service</title>
<style>
#diagram-fa text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-fa .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-fa .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-fa .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-fa .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-fa .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-fa .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-fa .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-fa .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-fa .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-fa .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-fa-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="20" y="20" width="720" height="52" rx="10"/><text class="state" x="380.0" y="46.0" text-anchor="middle" dominant-baseline="central">phrase métier</text>
<rect class="box" x="20" y="105" width="720" height="52" rx="10"/>
<text class="code" x="320" y="131" text-anchor="end" dominant-baseline="central">config + schémas</text>
<path class="flow" d="M 340 131 H 416" marker-end="url(#diagram-fa-arrow)"/>
<text class="accent" x="440" y="131" text-anchor="start" dominant-baseline="central">types</text>
<rect class="box" x="20" y="190" width="720" height="52" rx="10"/>
<text class="code" x="320" y="216" text-anchor="end" dominant-baseline="central">provideOptions</text>
<path class="flow" d="M 340 216 H 416" marker-end="url(#diagram-fa-arrow)"/>
<text class="accent" x="440" y="216" text-anchor="start" dominant-baseline="central">actions, guards, délais</text>
<rect class="box" x="20" y="275" width="720" height="52" rx="10"/>
<text class="code" x="320" y="301" text-anchor="end" dominant-baseline="central">interpret</text>
<path class="flow" d="M 340 301 H 416" marker-end="url(#diagram-fa-arrow)"/>
<text class="accent" x="440" y="301" text-anchor="start" dominant-baseline="central">service</text>
<path class="flow" d="M 380 72 V 101" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 380 157 V 186" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 380 242 V 271" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 380 327 V 367 H 200"/>
<path class="flow" d="M 380 367 H 560"/>
<path class="flow" d="M 200 367 V 391" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 560 367 V 391" marker-end="url(#diagram-fa-arrow)"/>
<rect class="box" x="50" y="395" width="300" height="46" rx="10"/><text class="small" x="200.0" y="418.0" text-anchor="middle" dominant-baseline="central">bindings React / Solid</text>
<rect class="box" x="410" y="395" width="300" height="46" rx="10"/><text class="small" x="560.0" y="418.0" text-anchor="middle" dominant-baseline="central">séquences Vitest</text></svg>
</figure>

Chaque flèche est une étape distincte et remplaçable. La configuration n'importe
jamais les implémentations d'exécution ; les options ne codent jamais la machine en
dur ; les bindings ne touchent jamais à la configuration. Ce chapitre suit une petite
machine à travers toutes ces étapes.

## Étape 1 — énoncer le comportement en une phrase

Avant d'écrire du code, énoncez l'invariant :

> Un distributeur automatique accepte les pièces, ne délivre que si le crédit couvre
> le prix, et revient au même état de crédit après la distribution.

Cette phrase nomme déjà les états (`idle`, `credited`, `dispensing`), les événements
(`INSERT`, `SELECT`, `CANCEL`, `ACK`) et le contexte (`credit`, `product`). Si la
phrase est difficile à écrire, c'est que la machine n'est pas encore comprise.

## Étape 2 — écrire la configuration

La configuration est le squelette :

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const vendingMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: { on: { INSERT: { target: '/credited', actions: 'credit' } } },
      credited: {
        on: {
          INSERT: { actions: 'credit' },
          SELECT: [
            {
              guards: 'canAfford',
              target: '/dispensing',
              actions: ['choose', 'charge'],
            },
            { target: '/error', actions: 'insufficient' },
          ],
          CANCEL: { target: '/idle', actions: 'refund' },
        },
      },
      dispensing: { after: { DROP: { target: '/credited', actions: 'deliver' } } },
      error: {
        on: {
          ACK: { target: '/credited' },
          CANCEL: { target: '/idle', actions: 'refund' },
        },
      },
    },
  },
  {
    context: type({
      credit: 'number',
      product: 'string',
      purchases: 'number',
      message: 'string',
    }),
    eventsMap: type({
      INSERT: 'number',
      SELECT: { name: 'string', price: 'number' },
      CANCEL: 'never',
      ACK: 'never',
    }),
    sync: true,
  },
);
```

À ce stade, la machine est inerte mais déjà significative : chaque transition légale
est déclarée.

## Étape 3 — laisser les types suivre

Les schémas de l'étape 2 sont les seules déclarations de types. `eventsMap` type
`send`, `context` type chaque assignation et chaque garde, et `sync: true` rend
`send` synchrone. N'ajoutez pas d'`interface Context` parallèle ni d'union
d'événements écrite à la main ; cela créerait une seconde source de vérité.

## Étape 4 — implémenter les noms

`provideOptions` est le seul endroit où le comportement rencontre le monde extérieur
:

```ts
vendingMachine.provideOptions(({ assign }) => ({
  actions: {
    credit: assign('credit', {
      INSERT: ({ context, payload }) => context.credit + payload,
    }),
    choose: assign('product', { SELECT: ({ payload }) => payload.name }),
    charge: assign('credit', {
      SELECT: ({ context, payload }) => context.credit - payload.price,
    }),
    insufficient: assign('message', () => 'Not enough credit.'),
    refund: assign(({ context }) => ({
      ...context,
      credit: 0,
      product: '',
      message: 'Refunded.',
    })),
    deliver: assign(({ context }) => ({
      ...context,
      purchases: context.purchases + 1,
      product: '',
      message: `${context.product} dispensed.`,
    })),
  },
  guards: {
    canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
  },
  delays: { DROP: 1_300 },
}));
```

Remarquez ce qui n'est **pas** ici : aucun nom d'état n'est répété, aucune union
d'événements n'est listée, aucun import React. Les options n'implémentent que les
noms déjà introduits par la configuration.

## Étape 5 — créer un service

```ts
const service = interpret(vendingMachine, {
  context: { credit: 0, product: '', purchases: 0, message: 'Insert a coin.' },
});

service.start();
service.send({ type: 'INSERT', payload: 2 });

console.log(service.value); // 'credited'
console.log(service.context.credit); // 2
```

C'est le premier instant où la machine possède une valeur courante. Tout ce qui
précède cette étape n'était que données et fonctions.

## Étape 6 — la relier à l'interface

L'interface lit des sélecteurs et envoie des événements. Elle ne détient pas les
règles :

```tsx
const hooks = useService(service);
const credit = hooks.state({ selector: snapshot => snapshot.context.credit });
const canSelect = hooks.can('SELECT');

<button disabled={!canSelect} onClick={() => service.send('SELECT')}>
  Select
</button>;
```

`can` est structurel. La garde est évaluée au moment où `SELECT` est réellement
envoyé, avec la charge utile du produit choisi. La machine reste l'autorité.

## Étape 7 — tester la séquence

Le même service, non modifié, devient le sujet du test :

```ts
const { start, send, useStateValue, stop } = constructTests(service);

test(...start());
test(...useStateValue('idle'));
test(...send({ type: 'INSERT', payload: 2 }));
test(...useStateValue('credited'));
test(...send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } }));
test(...useStateValue('dispensing'));
test(...stop());
```

Pas de navigateur, pas de composant, pas de faux minuteur, sauf si la machine a des
délais. La séquence est la même liste d'événements que celle produite par
l'interface.

## Les passages de relais à protéger

| Relais            | Ce qui ne doit pas fuiter                                       |
| ----------------- | --------------------------------------------------------------- |
| Config → types    | Unions d'événements ou interfaces de contexte écrites à la main |
| Config → options  | Détails d'implémentation dans la configuration                  |
| Options → service | Clients globaux ou état au niveau du module                     |
| Service → UI      | État dérivé de la machine stocké dans `useState`                |
| Service → tests   | Chemins de code réservés aux tests dans la machine              |

Chaque fuite crée une seconde source de vérité. Cette famille est conçue pour qu'il
n'y en ait qu'une seule.

## Où aller ensuite

- [Un événement, pas à pas](/docs/flow-event) — ce que le service fait d'un envoi.
- [La boucle des minuteurs](/docs/flow-time) — ce qui se passe lorsque le temps
  pilote la machine.
- [Du service à l'écran](/docs/flow-react) — le flux de rendu.
- [Tester un flux](/docs/flow-testing) — le flux de test en détail.
