---
title: 'De la configuración a la aplicación'
summary:
  'El flujo de creación: de una frase de dominio a un servicio en ejecución, con un
  traspaso claro en cada paso.'
group: flows
order: 1
tags:
  - flujo
  - creación
---

## El pipeline

Cada máquina de esta familia sigue el mismo camino:

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-fa" role="img" viewBox="0 0 760 470" style="display:block;width:100%;height:auto">
<title>Pipeline de creación, de una frase de dominio a un servicio</title>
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
<rect class="box" x="20" y="20" width="720" height="52" rx="10"/><text class="state" x="380.0" y="46.0" text-anchor="middle" dominant-baseline="central">frase de dominio</text>
<rect class="box" x="20" y="105" width="720" height="52" rx="10"/>
<text class="code" x="320" y="131" text-anchor="end" dominant-baseline="central">config + esquemas</text>
<path class="flow" d="M 340 131 H 416" marker-end="url(#diagram-fa-arrow)"/>
<text class="accent" x="440" y="131" text-anchor="start" dominant-baseline="central">tipos</text>
<rect class="box" x="20" y="190" width="720" height="52" rx="10"/>
<text class="code" x="320" y="216" text-anchor="end" dominant-baseline="central">provideOptions</text>
<path class="flow" d="M 340 216 H 416" marker-end="url(#diagram-fa-arrow)"/>
<text class="accent" x="440" y="216" text-anchor="start" dominant-baseline="central">acciones, guardas, retardos</text>
<rect class="box" x="20" y="275" width="720" height="52" rx="10"/>
<text class="code" x="320" y="301" text-anchor="end" dominant-baseline="central">interpret</text>
<path class="flow" d="M 340 301 H 416" marker-end="url(#diagram-fa-arrow)"/>
<text class="accent" x="440" y="301" text-anchor="start" dominant-baseline="central">servicio</text>
<path class="flow" d="M 380 72 V 101" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 380 157 V 186" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 380 242 V 271" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 380 327 V 367 H 200"/>
<path class="flow" d="M 380 367 H 560"/>
<path class="flow" d="M 200 367 V 391" marker-end="url(#diagram-fa-arrow)"/>
<path class="flow" d="M 560 367 V 391" marker-end="url(#diagram-fa-arrow)"/>
<rect class="box" x="50" y="395" width="300" height="46" rx="10"/><text class="small" x="200.0" y="418.0" text-anchor="middle" dominant-baseline="central">bindings de React / Solid</text>
<rect class="box" x="410" y="395" width="300" height="46" rx="10"/><text class="small" x="560.0" y="418.0" text-anchor="middle" dominant-baseline="central">secuencias Vitest</text></svg>
</figure>

Cada flecha es un paso independiente y reemplazable. La configuración nunca importa
las implementaciones de ejecución; las opciones nunca codifican la máquina
directamente; los bindings nunca tocan la configuración. Este capítulo sigue una
pequeña máquina a través de todos ellos.

## Paso 1 — enunciar el comportamiento en una frase

Antes de escribir código, enuncia el invariante:

> Una máquina expendedora acepta monedas, despacha solo cuando el crédito cubre el
> precio y vuelve al mismo estado de crédito tras la entrega.

Esa frase ya nombra los estados (`idle`, `credited`, `dispensing`), los eventos
(`INSERT`, `SELECT`, `CANCEL`, `ACK`) y el contexto (`credit`, `product`). Si la
frase resulta difícil de escribir, es que todavía no se entiende la máquina.

## Paso 2 — escribir la configuración

La configuración es el esqueleto:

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

En este punto la máquina es inerte pero ya significativa: cada movimiento legal está
declarado.

## Paso 3 — dejar que los tipos sigan

Los esquemas del paso 2 son las únicas declaraciones de tipos. `eventsMap` tipa
`send`, `context` tipa cada asignación y cada guarda, y `sync: true` hace que `send`
sea síncrono. No añadas una `interface Context` en paralelo ni una unión de eventos
escrita a mano; eso crearía una segunda fuente de verdad.

## Paso 4 — implementar los nombres

`provideOptions` es el único lugar donde el comportamiento se encuentra con el mundo
exterior:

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

Fíjate en lo que **no** hay aquí: no se repite ningún nombre de estado, no se enumera
ninguna unión de eventos, no hay ningún import de React. Las opciones solo
implementan nombres que la configuración ya introdujo.

## Paso 5 — crear un servicio

```ts
const service = interpret(vendingMachine, {
  context: { credit: 0, product: '', purchases: 0, message: 'Insert a coin.' },
});

service.start();
service.send({ type: 'INSERT', payload: 2 });

console.log(service.value); // 'credited'
console.log(service.context.credit); // 2
```

Este es el primer momento en que la máquina tiene un valor actual. Todo lo anterior a
este paso eran datos y funciones.

## Paso 6 — vincularla a la interfaz

La interfaz lee selectores y envía eventos. No posee las reglas:

```tsx
const hooks = useService(service);
const credit = hooks.state({ selector: snapshot => snapshot.context.credit });
const canSelect = hooks.can('SELECT');

<button disabled={!canSelect} onClick={() => service.send('SELECT')}>
  Select
</button>;
```

`can` es estructural. La guarda se evalúa cuando `SELECT` se envía realmente, con el
payload del producto elegido. La máquina sigue siendo la autoridad.

## Paso 7 — probar la secuencia

El mismo servicio, sin modificaciones, se convierte en el sujeto de la prueba:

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

Sin navegador, sin componente y sin temporizador falso, salvo que la máquina tenga
retardos. La secuencia es la misma lista de eventos que produce la interfaz.

## Los traspasos que hay que proteger

| Traspaso          | Qué no debe filtrarse                                       |
| ----------------- | ----------------------------------------------------------- |
| Config → types    | Uniones de eventos o interfaces de contexto escritas a mano |
| Config → options  | Detalles de implementación dentro de la configuración       |
| Options → service | Clientes globales o estado a nivel de módulo                |
| Service → UI      | Estado derivado de la máquina guardado en `useState`        |
| Service → tests   | Rutas de código exclusivas de pruebas dentro de la máquina  |

Cada fuga crea una segunda fuente de verdad. Esta familia está diseñada para que haya
exactamente una.

## A dónde ir después

- [Un evento, paso a paso](/docs/flow-event) — lo que hace el servicio con un envío.
- [El bucle de temporizadores](/docs/flow-time) — lo que ocurre cuando el tiempo
  impulsa la máquina.
- [Del servicio a la pantalla](/docs/flow-react) — el flujo de renderizado.
- [Probar un flujo](/docs/flow-testing) — el flujo de pruebas en detalle.
