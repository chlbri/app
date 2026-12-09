---
title: 'Tiempo: after y always'
summary:
  'Transiciones retardadas, retrasos con nombre, estabilización sin eventos, la regla
  de la autotransición interna y los estados gemelos.'
group: concepts
order: 6
tags:
  - time
  - after
  - always
---

## El tiempo puede mover la máquina

No todas las transiciones se desencadenan con un clic. Algunas las desencadena el
reloj:

```ts
loading: {
  tags: ['busy'],
  after: {
    TIMEOUT: { target: '/error', actions: 'timeout' },
  },
},
```

`TIMEOUT` no es un evento enviado por la página. Es un **nombre de retraso**. Cuando
se entra en `loading`, el runtime arma un temporizador usando el retraso registrado
en `options.delays`:

```ts
delays: {
  TIMEOUT: 2_800,
}
```

Cuando el temporizador llega a su fin, la transición se dispara. Si el estado se
abandona antes de que el temporizador llegue a su fin, el temporizador se cancela.

## Los retrasos pueden depender del estado

Un retraso puede ser una función del contexto actual:

```ts
delays: {
  RETRY: ({ context }) => Math.min(1_000 * 2 ** context.attempts, 30_000),
}
```

La función se evalúa cuando se entra en el estado. Así modela una máquina un backoff,
la duración de una pista o la duración de una fase leída del contexto:

```ts
// Media player: each track arms TRACK_END with its own duration.
delays: {
  TRACK_END: ({ context }) => trackAt(context.track).duration * 1_000,
}
```

El retraso no es una propiedad fija de la transición. Es una función del estado en el
momento de entrar.

## `always` se estabiliza de inmediato

Una transición `always` se evalúa al entrar en un estado, antes de procesar cualquier
evento:

```ts
gate: {
  always: [
    { guards: 'isAdmin', target: '/admin' },
    { guards: 'isLoggedIn', target: '/dashboard' },
    '/login',
  ],
},
```

`always` es un enrutador: un estado que nunca debería permanecer activo una vez
conocidas sus condiciones. Los candidatos siguen la misma regla de «gana el primero
que pasa» que `on` y `after`.

`always` se evalúa **al entrar**, no de forma continua. No es un observador y no
consulta el contexto. Si un valor cambia después, la máquina debe volver a entrar en
el estado —o recibir un evento— antes de que se reconsidere la puerta.

## La regla de la autotransición interna

Este es el detalle de runtime más importante de todo el modelo temporal:

> Una transición que apunta a su propio estado es **interna**. El estado no se vuelve
> a entrar, sus acciones `entry` no se ejecutan de nuevo, su temporizador `after`
> **no se rearma** y su `always` no se reevalúa.

Ese comportamiento es correcto para un regulador —una transición que actualiza un
valor y se queda donde está—. Es incorrecto para un reloj que hace tictac, donde cada
tick debe armar el siguiente.

Considera un pomodoro ingenuo:

```ts
// This fires once, then stalls.
focus: {
  after: { TICK: { target: '/focus', actions: 'decrement' } },
  always: [{ guards: 'timeUp', target: '/shortBreak' }],
}
```

El primer `TICK` decrementa `remaining` y vuelve a apuntar a `focus`. Como es una
autotransición interna, no se arma ningún temporizador nuevo y `always` no se evalúa
de nuevo. La cuenta atrás se detiene tras un segundo.

## Estados gemelos

La solución es un par de estados: uno programa el tick y el otro lo recoge y regresa
de inmediato. El regreso vuelve a entrar en la fase, lo que rearma el temporizador y
vuelve a ejecutar las guardas.

```ts
focus: {
  after: { TICK: { target: '/checkFocus', actions: 'decrement' } },
  always: [
    { guards: 'longBreakDue', target: '/longBreak', actions: 'completeForLong' },
    { guards: 'timeUp', target: '/shortBreak', actions: 'completeForShort' },
  ],
},
checkFocus: {
  always: [
    { guards: 'longBreakDue', target: '/longBreak', actions: 'completeForLong' },
    { guards: 'timeUp', target: '/shortBreak', actions: 'completeForShort' },
    '/focus',
  ],
},
```

El valor público alterna tan brevemente entre `focus` y `checkFocus` que la página
nunca tiene que preocuparse. Lo importante es que se **vuelve a entrar** en `focus`
en cada tick.

El reproductor multimedia usa el mismo patrón con `playing → advancing → playing`: el
estado `advancing` existe solo para volver a entrar en `playing`, que arma
`TRACK_END` para la pista recién seleccionada.

## Actividades: trabajo repetido

Una actividad no es una transición retardada. Es trabajo repetible ligado a la vida
útil de un estado:

```ts
countdown: {
  activities: { TICK: 'decrement' },
  after: { LAUNCH: { target: '/launched', actions: 'ignite' } },
},
```

La acción se ejecuta en cada pasada de la actividad. El intervalo lo impulsa el
retraso del mismo nombre. A diferencia de una autotransición, una actividad no
reevalúa `always`, así que es la herramienta correcta para un tick puro (decrementar
un contador, consultar una fuente) y la incorrecta para un cambio de fase que debe
reevaluarse en cada pasada.

El [cohete](/docs/machines/rocket) usa una actividad para la cuenta atrás T-menos y
una transición retardada aparte para el encendido.

## Varias transiciones retardadas

Cuando un estado declara varias transiciones `after`, el runtime las evalúa por
retraso. Gana el retraso más corto cuya guarda pasa. Esto permite modelar «ruta
rápida si está listo, respaldo lento en caso contrario» en un solo estado:

```ts
waiting: {
  after: {
    FAST: { guards: 'isReady', target: '/done' },
    SLOW: { target: '/timeout' },
  },
},
```

Como con `on`, la guarda decide si la transición de un temporizador es elegible
cuando se dispara. Un temporizador cuya guarda falla no mueve la máquina.

## Sal del estado y el temporizador desaparece

Salir de un estado cancela todos los temporizadores y actividades que posee. Por eso
un handshake puede hacer competir un evento contra un timeout:

```ts
connecting: {
  after: { TIMEOUT: { target: '/error', actions: 'timeout' } },
  on: { SUCCESS: { target: '/online', actions: 'online' } },
},
```

Si `SUCCESS` llega primero, la máquina entra en `online` y se cancela el `TIMEOUT`
pendiente. El recorrido del [handshake de red](/docs/machines/network) traza ambos
desenlaces.

## Siguientes pasos

- [Jerarquía y estados anidados](/docs/hierarchy) — cómo la entrada y la salida se
  propagan en cascada por los padres.
- [El bucle del temporizador](/docs/flow-time) — las mismas reglas como flujo paso a
  paso.
- [Pomodoro](/docs/machines/pomodoro) — estados gemelos y una cuenta atrás real.
- [Reproductor multimedia](/docs/machines/media-player) — retrasos dinámicos y
  `always`.
