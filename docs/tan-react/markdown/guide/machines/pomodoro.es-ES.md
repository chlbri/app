---
title: 'Pomodoro'
summary:
  'Una cuenta atrás real con estados gemelos: cada tic vuelve a entrar en la fase,
  rearma el temporizador y reevalúa las guardas de fase.'
group: machines
order: 14
machine: pomodoro
tags:
  - estados gemelos
  - always
  - transiciones retrasadas
  - estado de pausa
---

## La idea

Un temporizador pomodoro es un reloj pequeño con una regla grande: **el tiempo es
datos en movimiento**. `remaining` es contexto, pero la fase — concentración,
descanso corto, descanso largo, pausa — es un estado. La pausa es un estado, no un
booleano, porque un bloque de concentración en pausa y un descanso en pausa se
comportan de forma distinta al reanudarse.

La máquina es también el ejemplo más claro de la galería de una sutileza del runtime:
una transición retrasada que apunta a su propio estado es interna, así que no rearma
el temporizador. La solución es un par de estados gemelos por fase.

## Los estados

| Estado       | Significado                                            |
| ------------ | ------------------------------------------------------ |
| `idle`       | No hay nada descontando.                               |
| `focus`      | Un bloque de concentración está descontando (25 tics). |
| `checkFocus` | El gemelo que recoge un tic de concentración.          |
| `shortBreak` | Un descanso corto está descontando (5 tics).           |
| `checkShort` | El gemelo que recoge un tic de descanso corto.         |
| `longBreak`  | Un descanso largo está descontando (15 tics).          |
| `checkLong`  | El gemelo que recoge un tic de descanso largo.         |
| `paused`     | La fase actual está suspendida.                        |

## Los eventos

| Evento   | Significado                               |
| -------- | ----------------------------------------- |
| `START`  | Iniciar un bloque de concentración.       |
| `PAUSE`  | Suspender la fase de cuenta atrás actual. |
| `RESUME` | Reanudar la fase guardada en el contexto. |
| `SKIP`   | Saltar la fase actual y volver al reposo. |
| `RESET`  | Reiniciar todo el temporizador.           |

## Flujo: inicio

1. `idle` recibe `START` y entra en `focus` con `setFocus`.
2. `setFocus` establece `remaining: 25`, `phase: 'focus'` y escribe un mensaje.
3. Al entrar en `focus` se arma `TICK` (1 s) y se evalúa `always`. Todavía no pasa
   ninguna guarda, así que la máquina permanece en `focus`.

## Flujo: un tic

Este es el corazón de la máquina:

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

1. `TICK` se dispara tras un segundo.
2. `decrement` reduce `remaining`.
3. La máquina entra en `checkFocus`.
4. `checkFocus` evalúa `always`:
   - si `longBreakDue`, entrar en `longBreak`;
   - si no, si `timeUp`, entrar en `shortBreak`;
   - en caso contrario, apuntar a `/focus`.
5. Apuntar a `/focus` **vuelve a entrar** en la fase, lo que rearma `TICK` y reevalúa
   las guardas.

El valor público solo muestra `checkFocus` brevemente; la página nunca tiene que
renderizarlo como una fase separada de cara al usuario.

## Flujo: los descansos

- `shortBreak` y `longBreak` siguen el mismo patrón de gemelos con `checkShort` y
  `checkLong`.
- Cuando pasa `timeUp`, apuntan a `/focus` y ejecutan `setFocus` de nuevo.
- `longBreakDue` es:

```ts
guards: {
  longBreakDue: ({ context }) =>
    context.remaining <= 0 && (context.sessions + 1) % 4 === 0,
}
```

Tras cuatro sesiones de concentración completadas, el descanso es largo. El contador
de sesiones vive en el contexto, pero la fase de descanso es un estado.

## Flujo: pausa y reanudación

1. Cualquier fase de cuenta atrás acepta `PAUSE` y entra en `paused`. La acción
   guarda el nombre de la fase (`focus`, `short` o `long`) y escribe un mensaje.
2. Al entrar en `paused` se cancela el temporizador `TICK` pendiente porque se ha
   salido del estado de cuenta atrás.
3. `RESUME` tiene tres candidatos protegidos: `phaseFocus`, `phaseShort`,
   `phaseLong`.
4. El candidato correspondiente vuelve a entrar en la fase adecuada y ejecuta
   `resumed`.
5. La reentrada rearma `TICK` y la cuenta atrás continúa desde `remaining`.

El tiempo restante se conserva en el contexto. Pausar no es reiniciar.

## Flujo: saltar y reiniciar

`SKIP` y `RESET` se declaran en la raíz, así que funcionan desde cualquier estado:

- `SKIP` apunta a `idle`, establece `remaining: 0`, incrementa `sessions` y escribe
  un mensaje.
- `RESET` apunta a `idle`, restaura `remaining: 25`, borra `sessions` y `totalFocus`,
  y reinicia la fase.

Ambas transiciones cancelan cualquier `TICK` pendiente porque salen del estado de
cuenta atrás.

## Mecanismos de los statecharts

### Estados gemelos

El estado gemelo solo existe para forzar una salida y una reentrada de la fase de
cuenta atrás. La transición retrasada debe salir del estado; un destino hacia sí
mismo sería interno, así que el temporizador nunca se rearmaría y `always` nunca
volvería a ejecutarse. `checkFocus`, `checkShort` y `checkLong` son ese salto
necesario.

### `always` como conmutador de fase

Los arrays `always` implementan la decisión en cero. Se evalúan al entrar, una vez
por tic, porque el gemelo vuelve a entrar en la fase. El orden importa:
`longBreakDue` implica `timeUp`, así que debe comprobarse primero.

### La pausa es un estado

`paused` no es un booleano. Tiene sus propias transiciones, guardas y acciones de
mensaje. Un bloque de concentración en pausa puede reanudarse hacia `focus`; un
descanso en pausa se reanuda hacia su estado de descanso. La fase se guarda en el
contexto solo para elegir el destino de la reanudación.

### El tiempo como contexto

`remaining`, `sessions` y `totalFocus` son números del contexto. Impulsan las guardas
y la visualización, pero no crean estados. La fase en sí es siempre un estado.

## Pruébalo en la página interactiva

- Pulsa `START` y observa cómo el contador baja un segundo cada vez.
- Pausa durante la concentración, espera y reanuda: el tiempo restante se conserva.
- Completa cuatro sesiones de concentración para ver el descanso largo.
- Pulsa `SKIP` durante una fase: el temporizador vuelve al reposo e incrementa el
  número de sesiones.

## Lee el código

- [Página interactiva](/machines/pomodoro)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/pomodoro/-machine.ts)
- Conceptos relacionados: [El bucle del temporizador](/docs/flow-time),
  [Tiempo: `after` y `always`](/docs/time), [Guardas](/docs/guards)
