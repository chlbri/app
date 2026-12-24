---
title: 'Cerradura de puerta'
summary:
  'Ningún estado parcialmente abierto: un búfer de teclado, guardas de payload
  ordenadas y un bloqueo estructural tras tres códigos erróneos.'
group: machines
order: 15
machine: door-lock
tags:
  - payload-guards
  - intentos
  - búfer-de-contexto
  - seguridad
---

## La idea

Una puerta está bloqueada, desbloqueada, abierta o en alarma. No existe un estado
«parcialmente abierto» ni un booleano `isLocked` que reconciliar con `isOpen`. El
teclado es un búfer de contexto; las guardas deciden si el código introducido se
acepta, se rechaza o es el tercer fallo que dispara la alarma.

Es una máquina densa: un solo evento `PRESS` tiene cinco candidatos ordenados.

## Los estados

| Estado     | Significado                                 | Qué puede pasar después                 |
| ---------- | ------------------------------------------- | --------------------------------------- |
| `locked`   | Cerrojo echado; teclado activo.             | Candidatos de `PRESS`                   |
| `unlocked` | Código correcto aceptado; cerrojo retraído. | `OPEN` → `opened`; `LOCK` → `locked`    |
| `opened`   | La puerta está físicamente abierta.         | `CLOSE` → `unlocked`; `LOCK` se rechaza |
| `alarm`    | Tres códigos erróneos; teclado bloqueado.   | `RESET` → `locked`                      |

## Los eventos

| Evento  | Payload  | Significado                                   |
| ------- | -------- | --------------------------------------------- |
| `PRESS` | `string` | Una tecla del teclado (`0–9`, `⌫`, `↵`).      |
| `OPEN`  | ninguno  | Abrir una puerta desbloqueada.                |
| `CLOSE` | ninguno  | Cerrar una puerta abierta.                    |
| `LOCK`  | ninguno  | Echar el cerrojo; se rechaza si está abierta. |
| `RESET` | ninguno  | Limpiar la alarma y empezar de nuevo.         |

## Flujo: introducir un código

Los candidatos de `PRESS` deben leerse en orden:

```ts
PRESS: [
  { guards: 'entryAccepted', target: '/unlocked', actions: [...] },
  { guards: 'entryWillLockOut', target: '/alarm', actions: [...] },
  { guards: 'entryRejected', actions: [...] },
  { guards: 'entryCleared', actions: 'clearEntry' },
  { guards: 'entryAppendable', actions: 'appendEntry' },
]
```

1. **Aceptado** — el payload es `↵` y `context.entry === '1984'`. La máquina apunta a
   `unlocked` y ejecuta `clearAttempts`, `rememberEntry`, `clearEntry`, `accepted`.
2. **Bloqueo** — el payload es `↵`, la entrada no está vacía, es incorrecta y
   `attempts >= 2`. La máquina apunta a `alarm` y ejecuta `rememberEntry`,
   `clearEntry`, `lockOut`.
3. **Rechazado** — el payload es `↵` y la entrada no está vacía pero es incorrecta.
   La máquina permanece en `locked`, incrementa `attempts`, recuerda la entrada, la
   borra y escribe un mensaje.
4. **Retroceso** — `⌫` vacía el búfer.
5. **Añadir** — una tecla numérica añade al búfer, hasta cuatro caracteres.

Si ningún candidato coincide, la pulsación se ignora. El orden es la política: un
tercer código correcto se acepta antes de que se considere la guarda de bloqueo.

## Flujo: por qué importa el orden de las acciones

La rama aceptada ejecuta cuatro acciones en orden:

```ts
actions: ['clearAttempts', 'rememberEntry', 'clearEntry', 'accepted'];
```

`rememberEntry` copia `context.entry` en `lastCode`; después, `clearEntry` vacía el
búfer. Invertir esas dos acciones perdería el código que acaba de aceptarse. El orden
del array de transición forma parte del comportamiento.

## Flujo: abrir y bloquear

1. `unlocked` recibe `OPEN` y entra en `opened`.
2. `opened` acepta `CLOSE` y vuelve a `unlocked`.
3. `opened` **no** acepta `LOCK`: ejecuta `mustCloseFirst` como acción interna y
   permanece abierto. Una puerta no se puede bloquear mientras está físicamente
   abierta.
4. `unlocked` acepta `LOCK` y entra en `locked`.

El rechazo es estructural: `opened` no tiene destino a `locked` para `LOCK`. La
acción solo explica por qué.

## Flujo: reinicio de la alarma

1. El tercer código erróneo apunta a `alarm`.
2. `alarm` no tiene transición `PRESS`. El teclado queda inerte.
3. `RESET` vuelve a `locked` y limpia `attempts`, `lastCode` y `entry`.

La alarma no se puede descartar introduciendo otro código. Esa es precisamente la
idea de un bloqueo.

## Mecanismos de statechart

### Un búfer de contexto, no un estado de entrada

El código introducido vive en `context.entry`, una cadena construida por
`appendEntry` y vaciada por `clearEntry`. Cada pulsación es una transición interna en
`locked`; el estado no cambia hasta que se envía el código.

### Guardas de payload

Cada guarda está asociada a `PRESS`, así que `payload` es una cadena tipada. La
comparación del secreto y la política de intentos son predicados puros, no efectos
secundarios.

### Candidatos ordenados como política

Los cinco candidatos expresan aceptación, bloqueo, rechazo, borrado y adición por
orden de prioridad. Gana la primera coincidencia. Es el mismo patrón que el PIN de un
cajero automático, con más ramas.

### Una guarda sobre una precondición booleana

`START` en la máquina de lavado usa una guarda booleana; aquí la puerta usa estados
(`unlocked`, `opened`) en lugar de un booleano. Ambas opciones son válidas, pero las
fases físicas de la puerta se entienden mejor como estados, mientras que el búfer del
teclado es claramente un dato.

## Pruébalo en la página interactiva

- Introduce `1984` y pulsa `↵`: el cerrojo se retrae.
- Abre la puerta y luego intenta bloquearla: la máquina se niega con un mensaje.
- Introduce un código erróneo tres veces: el tercer envío dispara la alarma.
- Pulsa `RESET` e introduce el código de nuevo.

## Lee el código

- [Página interactiva](/machines/door-lock)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/door-lock/door-lock.fsm.ts)
- Conceptos relacionados: [Guardas](/docs/guards),
  [Contexto y assign](/docs/context), [Estados](/docs/states)
