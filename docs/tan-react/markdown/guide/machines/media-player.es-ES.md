---
title: 'Reproductor multimedia'
summary:
  'El transporte es un estado, los metadatos son contexto y un estado gemelo rearma
  un temporizador por pista.'
group: machines
order: 10
machine: media-player
tags:
  - retrasos-dinámicos
  - always
  - transiciones-raíz
  - contexto
---

## La idea

Un reproductor multimedia tiene dos capas:

- **El transporte** — detenido, reproduciendo, en pausa. Que el sonido avance es un
  estado.
- **Los metadatos** — índice de pista, volumen, número de reproducciones. Viajan en
  el contexto.

El índice de pista no es un estado porque el reproductor se comporta igual para todas
las pistas. Lo que cambia es la duración de la transición retrasada `TRACK_END`, que
se calcula a partir del contexto al entrar en `playing`.

## Los estados

| Estado      | Significado                                    | Qué puede pasar después                                       |
| ----------- | ---------------------------------------------- | ------------------------------------------------------------- |
| `stopped`   | No hay pista en curso; posición reiniciada.    | `PLAY` → `playing`; siguiente/anterior actualizan el contexto |
| `playing`   | El transporte está en marcha.                  | `PAUSE`; `STOP`; `NEXT_TRACK`; `PREV_TRACK`; `TRACK_END`      |
| `advancing` | Gemelo de un solo paso que vuelve a `playing`. | `always` → `playing`                                          |
| `paused`    | El transporte está retenido.                   | `PLAY`; `STOP`; siguiente/anterior actualizan el contexto     |

## Los eventos

| Evento        | Significado                                     |
| ------------- | ----------------------------------------------- |
| `PLAY`        | Iniciar o reanudar la reproducción.             |
| `PAUSE`       | Retener la reproducción sin perder la posición. |
| `STOP`        | Detener y rebobinar.                            |
| `NEXT_TRACK`  | Pasar a la pista siguiente.                     |
| `PREV_TRACK`  | Volver a la pista anterior.                     |
| `VOLUME_UP`   | Subir el volumen (0–10).                        |
| `VOLUME_DOWN` | Bajar el volumen (0–10).                        |

## Flujo: reproducir, pausar, detener

1. `stopped` recibe `PLAY`, entra en `playing` e incrementa `plays`.
2. `playing` arma `TRACK_END` con la duración de la pista actual.
3. `PAUSE` entra en `paused`; el `TRACK_END` pendiente se cancela porque se salió de
   `playing`.
4. `PLAY` desde `paused` vuelve a entrar en `playing`, lo que rearma el temporizador
   para la pista actual.
5. `STOP` entra en `stopped` desde cualquiera de los dos estados.

El comportamiento de la pausa merece atención: la pausa es un estado, no un booleano
que la página deba coordinar con el temporizador.

## Flujo: cambiar de pista mientras se reproduce

`NEXT_TRACK` en `playing` no permanece en `playing`; apunta al gemelo `advancing`:

```ts
playing: {
  after: { TRACK_END: { target: '/advancing', actions: 'autoNext' } },
  on: {
    NEXT_TRACK: { target: '/advancing', actions: 'next' },
    PREV_TRACK: { target: '/advancing', actions: 'previous' },
  },
},
advancing: { always: '/playing' },
```

La acción actualiza `context.track`; después, `advancing` apunta de inmediato a
`/playing`. Esa reentrada arma `TRACK_END` con la duración de la **nueva** pista. Si
`NEXT_TRACK` se hubiera quedado simplemente en `playing` (sin destino), el
temporizador anterior seguiría armado para la pista antigua.

## Flujo: la pista termina sola

1. `TRACK_END` se dispara tras la duración de la pista actual.
2. `autoNext` avanza el índice y escribe un mensaje.
3. La máquina entra en `advancing` y luego vuelve a `playing` mediante `always`.
4. Se vuelve a entrar en `playing`, así que `TRACK_END` queda armado para la pista
   siguiente.

La cola avanza sin que la página envíe nada. La máquina se encarga del final de la
pista porque el temporizador pertenece al estado de transporte.

## Flujo: el volumen desde cualquier lugar

`VOLUME_UP` y `VOLUME_DOWN` están declarados en la raíz de la máquina:

```ts
on: {
  VOLUME_UP: { actions: 'louder' },
  VOLUME_DOWN: { actions: 'quieter' },
},
```

Actualizan el contexto en todos los estados sin mover el transporte. Una transición
raíz es la herramienta adecuada para un control global. `louder` y `quieter` limitan
el valor a 0–10.

## Mecanismos de statechart

### Retrasos dinámicos

El retraso es una función del contexto:

```ts
delays: {
  TRACK_END: ({ context }) => trackAt(context.track).duration * 1_000,
},
```

Se evalúa al entrar en `playing`, así que cada pista tiene su propio temporizador. No
hay ninguna variable de duración en la página ni ningún `setTimeout` en el
componente.

### El patrón del estado gemelo

Una transición de `playing` a `playing` sería interna y no rearmaría el temporizador.
El estado `advancing` existe para forzar una salida y una reentrada. Es el mismo
patrón que el `focus → checkFocus → focus` del pomodoro, aplicado al avance de
pistas.

### Transiciones raíz para controles globales

El volumen es ortogonal al transporte. Declararlo en la raíz mantiene la acción
disponible en todos los estados y deja las transiciones de transporte centradas en la
reproducción.

### Actualizaciones internas en `paused` y `stopped`

`NEXT_TRACK` y `PREV_TRACK` en `paused` o `stopped` no tienen destino. Cambian la
pista seleccionada sin mover el transporte. Eso es correcto: puedes elegir la pista
siguiente en pausa y el reproductor la iniciará cuando pulses reproducir.

## Pruébalo en la página interactiva

- Pulsa reproducir y deja que la pista termine sola; la cola avanza sin ninguna
  entrada.
- Pulsa `PAUSE` y luego `PLAY`: el temporizador se rearma para la pista actual.
- Cambia de pista mientras se reproduce y observa cómo entra en vigor la nueva
  duración.
- Cambia el volumen en cada estado del transporte; el transporte nunca cambia.

## Lee el código

- [Página interactiva](/machines/media-player)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/media-player/media-player.fsm.ts)
- Conceptos relacionados: [`after`](/docs/time), [Contexto y assign](/docs/context),
  [El bucle del temporizador](/docs/flow-time)
