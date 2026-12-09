---
title: 'El bucle del temporizador'
summary:
  'Cómo se arman, disparan, cancelan y rearman los retrasos — incluido el peligro de
  la autotransición y el patrón de estados gemelos.'
group: flows
order: 3
tags:
  - flow
  - time
  - after
---

## El tiempo forma parte del modelo de transición

Una transición retardada no es una tarea en segundo plano. Es una transición cuyo
disparador no lo envía la página. El runtime posee el temporizador, y la vida útil
del temporizador es exactamente la del estado.

## Entrar en un estado arma sus temporizadores

Cuando se entra en un estado, el runtime inspecciona su mapa `after`:

```ts
loading: {
  after: {
    TIMEOUT: { target: '/error', actions: 'timeout' },
  },
},
```

Resuelve el retraso llamado `TIMEOUT` desde `options.delays`, crea un temporizador y
continúa. El estado ahora está activo **y** cronometrado. La página no necesita
iniciar nada más.

Si el estado declara varias transiciones `after`, el runtime las evalúa por retraso.
Gana el retraso más corto cuya guarda pasa.

## Disparar un temporizador

Cuando el temporizador llega a su fin, el runtime lo trata como un evento interno:

1. seleccionar la transición retardada;
2. ejecutar sus acciones;
3. salir de la ruta actual y entrar en el destino;
4. estabilizar `always`;
5. notificar a los suscriptores.

La página no hace polling. Solo renderiza la nueva instantánea cuando llega.

## Salir de un estado cancela sus temporizadores

Esta es la garantía que hace seguro el tiempo:

```ts
connecting: {
  after: { TIMEOUT: { target: '/error' } },
  on: { SUCCESS: { target: '/online' } },
},
```

Si `SUCCESS` llega antes que el temporizador, la máquina sale de `connecting` y se
cancela el `TIMEOUT` pendiente. No puede dispararse más tarde y devolver la máquina a
`error`.

La misma regla se aplica a los estados compuestos: salir de un padre cancela los
temporizadores de sus hijos activos. Una preparación cancelada no deja un
temporizador de extracción fantasma.

## El peligro de la autotransición

Es tentador escribir así un reloj que hace tictac:

```ts
countdown: {
  after: { TICK: { target: '/countdown', actions: 'decrement' } },
},
```

El primer tick se dispara, decrementa y vuelve a apuntar a `countdown`. En este
runtime, una transición que apunta a su propio estado es **interna**: el estado no se
vuelve a entrar, así que el siguiente `TICK` nunca se arma. El reloj se detiene tras
un solo tick.

Esto no es un bug; es la misma regla que permite a una transición interna actualizar
el contexto sin ejecutar las acciones de entrada. El runtime no puede saber si
querías «actualizar y quedarte» o «reiniciar el temporizador». Elige la primera
opción, de forma coherente.

## El bucle de estados gemelos

Para obtener un tick repetido, saca la máquina de la fase y haz que vuelva a entrar
de inmediato:

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-ft" role="img" viewBox="0 0 500 210" style="display:block;width:100%;height:auto">
<title>Bucle de temporizador con estados gemelos entre focus y checkFocus</title>
<style>
#diagram-ft text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-ft .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-ft .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-ft .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-ft .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-ft .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-ft .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-ft .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-ft .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-ft .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-ft .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-ft-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="30" y="50" width="120" height="48" rx="10"/><text class="state" x="90.0" y="74.0" text-anchor="middle" dominant-baseline="central">focus</text>
<rect class="box" x="280" y="50" width="160" height="48" rx="10"/><text class="state" x="360.0" y="74.0" text-anchor="middle" dominant-baseline="central">checkFocus</text>
<path class="flow" d="M 150 74 H 276" marker-end="url(#diagram-ft-arrow)"/>
<text class="event" x="213" y="60" text-anchor="middle" dominant-baseline="central">(TICK)</text>
<path class="flow" d="M 360 98 V 160 H 90 V 102" marker-end="url(#diagram-ft-arrow)"/>
<text class="event" x="225" y="150" text-anchor="middle" dominant-baseline="central">(always)</text></svg>
</figure>

```ts
focus: {
  after: { TICK: { target: '/checkFocus', actions: 'decrement' } },
  always: [
    { guards: 'timeUp', target: '/shortBreak', actions: 'complete' },
  ],
},
checkFocus: {
  always: [
    { guards: 'timeUp', target: '/shortBreak', actions: 'complete' },
    '/focus',
  ],
},
```

Cada pasada sale de `focus` y vuelve a entrar, lo que rearma `TICK` y reevalúa
`always`. El valor público vuelve a `focus` tan rápido que la página nunca necesita
renderizar `checkFocus` como una fase separada.

El [pomodoro](/docs/machines/pomodoro) lo usa para el enfoque, el descanso corto y el
descanso largo. El [reproductor multimedia](/docs/machines/media-player) usa el mismo
patrón para avanzar de pista: `playing → advancing → playing`.

## Las actividades son otra herramienta

Una actividad repite trabajo a intervalos sin volver a entrar en el estado:

```ts
countdown: {
  activities: { TICK: 'decrement' },
  after: { LAUNCH: { target: '/launched', actions: 'ignite' } },
},
```

La acción se ejecuta en cada pasada, pero `always` **no** se reevalúa. Usa una
actividad para un tick puro —decrementar un contador, consultar una fuente— y estados
gemelos cuando la propia decisión de fase debe reconsiderarse en cada pasada.

El [cohete](/docs/machines/rocket) usa una actividad para la cuenta atrás T-menos y
una transición retardada aparte para el encendido.

## `always` se evalúa al entrar

`always` no es un observador. Se ejecuta:

- después de entrar en un estado;
- después de que se estabilice una transición;
- pero no de forma continua mientras el estado sigue activo.

Si un valor cambia mientras el estado está activo, la máquina debe recibir un evento
o volver a entrar en el estado antes de que se reconsideren las guardas de `always`.
Los estados gemelos son una forma de forzar esa reentrada.

## Una traza completa de temporizador

```text
start()
  └─ enter `focus`
       ├─ run entry actions
       ├─ arm TICK (1 s)
       └─ evaluate always (not time up)

1 s later
  └─ TICK fires
       ├─ run decrement
       ├─ exit `focus`
       ├─ enter `checkFocus`
       ├─ evaluate always
       │    ├─ time up → break
       │    └─ not yet → target `/focus`
       └─ enter `focus`
            ├─ arm TICK again
            └─ evaluate always
```

Cada segundo es una entrada nueva, un temporizador nuevo y una evaluación de guarda
nueva. El bucle continúa hasta que la guarda lo envía a un descanso.

## Siguientes pasos

- [Tiempo: `after` y `always`](/docs/time) — la referencia del concepto.
- [Pomodoro](/docs/machines/pomodoro) — la cuenta atrás con estados gemelos al
  completo.
- [Handshake de red](/docs/machines/network) — una carrera entre un evento y un
  timeout.
- [Lanzamiento del cohete](/docs/machines/rocket) — actividades junto a transiciones
  retardadas.
