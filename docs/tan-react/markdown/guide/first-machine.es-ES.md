---
title: 'Tu primera máquina'
summary:
  'Construye una máquina de petición desde cero: config, tipos, opciones, servicio,
  proyección en React y limpieza.'
group: start
order: 4
tags:
  - tutorial
  - primeros pasos
---

## La máquina que vamos a construir

Vamos a modelar un pequeño flujo de petición: una pantalla inactiva, una fase de
carga con un tiempo de espera, un estado de éxito, un estado de error y una ruta de
reintento.

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-fm" role="img" viewBox="0 0 680 360" style="display:block;width:100%;height:auto">
<title>Máquina de petición: idle, loading, success y error</title>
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

La forma es deliberadamente pequeña, pero ya contiene las cuatro ideas que
necesitamos: eventos, contexto, una guarda y una transición con retraso.

## 1. La configuración

Una máquina empieza con `createMachine(config, types)`. El primer argumento son datos
puros.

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

Lee la config como una lista de hechos:

- `idle` es el único punto de entrada.
- `FETCH` solo lo declara `idle`, así que se ignora mientras se está en carga.
- `RESOLVE` no es un evento que enviemos; es el nombre de un **retraso**. Cuando el
  temporizador vence, la transición se dispara por sí sola.
- `RETRY` tiene dos candidatos. Gana el primero si su guarda pasa; el segundo es el
  respaldo, que solo ejecuta una acción y permanece en `error`.

## 2. Las opciones

La config nombra las implementaciones; `provideOptions` las proporciona.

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

Reglas para recordar:

- Una acción que actualiza el contexto debe pasar por `assign`. Nunca mutes el
  objeto.
- Cuando un `assign` sin clave recibe una función, esa función devuelve **todo el
  contexto**, y por eso todos los ejemplos esparcen `...context`.
- La guarda solo decide si una transición puede dispararse. Nunca cambia el contexto.
- El retraso es un número de milisegundos — o una función del estado actual, tratada
  en [Tiempo: `after` y `always`](/docs/time).

## 3. El servicio

`interpret` crea una sesión.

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

Un servicio no es un singleton global. Crea uno por sesión: por página, por petición,
por prueba. Cada instancia posee su propio contexto, sus temporizadores y sus
suscriptores.

## 4. La proyección en React

El binding de React es una proyección fina del servicio.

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

`hooks.can('FETCH')` es una pista estructural: responde si el estado activo declara
el evento. **No** evalúa las guardas. La guarda se evalúa cuando el evento se envía
realmente. Deshabilitar el botón es una cortesía; la máquina sigue siendo la
autoridad.

## 5. Limpieza

`start()` arma temporizadores y actividades. `stop()` los cancela y libera las
suscripciones. Empareja siempre ambos en un efecto de componente:

```tsx
useEffect(() => {
  service.start();
  return service.stop;
}, []);
```

Si el servicio vive a nivel de ruta, créalo en el contexto de la ruta para que
navegar a otra parte destruya la sesión. La galería de máquinas usa este patrón en
todas las páginas: la ruta posee un intérprete nuevo y la página solo lo renderiza.

## 6. Qué acaba de pasar

Sigue un `FETCH` de extremo a extremo:

1. `send('FETCH')` mira el estado activo, `idle`.
2. La guarda `canFetch` lee `context.attempts` y pasa.
3. La acción `begin` asigna el siguiente contexto.
4. La máquina sale de `idle` y entra en `loading`, armando el temporizador `RESOLVE`.
5. Cuando el temporizador se dispara, la transición con retraso ejecuta `succeed` y
   entra en `success`.
6. Los suscriptores —incluido React— reciben el nuevo valor, el contexto y los tags.

Si `FAIL` llega antes del temporizador, la máquina sale de `loading` y el
temporizador `RESOLVE` pendiente se cancela. Esa cancelación es una propiedad del
runtime, no algo que la página tenga que recordar.

## Siguientes pasos

- [Estados](/docs/states) y [Eventos y transiciones](/docs/transitions) — las dos
  mitades de la configuración.
- [Contexto y assign](/docs/context) — el estado extendido tipado en profundidad.
- [Un evento, paso a paso](/docs/flow-event) — el modelo de procesamiento completo.
- Elige un [recorrido por una máquina](/docs/machines) cercano a tu propio dominio.
