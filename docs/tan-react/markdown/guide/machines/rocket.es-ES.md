---
title: 'Lanzamiento de cohete'
summary:
  'Una actividad de cuenta atrás decrementa el contexto, un prevuelo protegido por
  una guarda y un encendido retrasado hacen del tiempo parte de la secuencia de
  lanzamiento.'
group: machines
order: 11
machine: rocket
tags:
  - actividades
  - after
  - guardas
  - cuenta atrás
---

## La idea

Una secuencia de lanzamiento es una cuenta atrás que posee la máquina. El número
T-menos es contexto, pero el hecho de que el vehículo esté descontando es un estado.
La secuencia tiene un orden claro: en tierra, prevuelo, cuenta atrás, despegue,
órbita — o cancelación.

La máquina utiliza dos herramientas temporales distintas:

- una **actividad** hace avanzar la cuenta atrás, decrementando el contexto cada 850
  ms;
- una **transición retrasada** dispara el encendido tras la duración de la cuenta
  atrás.

## Los estados

| Estado      | Significado                                    | Qué puede ocurrir después                              |
| ----------- | ---------------------------------------------- | ------------------------------------------------------ |
| `grounded`  | En la plataforma, inerte.                      | `PREFLIGHT` si está listo; `RESET` permanece en tierra |
| `preflight` | Lista de comprobación en ejecución.            | `after READY` → `countdown`; `LAUNCH`; `ABORT`         |
| `countdown` | Secuencia T-menos en ejecución.                | `after LAUNCH` → `launched`; `ABORT` → `aborted`       |
| `launched`  | Encendido; el vehículo abandona la plataforma. | `after SEPARATE` → `orbit`; `SEPARATE` → `orbit`       |
| `orbit`     | Separación de etapas completada.               | `after READY` → `grounded`; `RESET` → `grounded`       |
| `aborted`   | Lanzamiento cancelado antes del encendido.     | `RESET` → `grounded`                                   |

## Los eventos

| Evento      | Significado                                                 |
| ----------- | ----------------------------------------------------------- |
| `PREFLIGHT` | Iniciar la lista de comprobación si el vehículo está listo. |
| `LAUNCH`    | Saltar el retraso del prevuelo e iniciar la cuenta atrás.   |
| `ABORT`     | Cancelar antes del encendido.                               |
| `SEPARATE`  | Separar la etapa manualmente.                               |
| `RESET`     | Volver a la plataforma y reiniciar el contexto.             |

## Flujo: prevuelo

1. `grounded` recibe `PREFLIGHT`.
2. La guarda `readyToLaunch` exige `countdown <= 0` y `fuel >= 30`.
3. Si tiene éxito, `prepare` escribe un mensaje y la máquina entra en `preflight`.
4. `preflight` arma `READY` (1,5 s). Cuando se dispara, `arm` fija `countdown` en 10
   y entra en `countdown`.
5. `LAUNCH` también puede entrar de inmediato en `countdown` y ejecutar `arm`; es un
   atajo explícito para la demostración.

Si la guarda falla, `PREFLIGHT` no está declarado por otro candidato, así que el
evento se ignora. El vehículo no abandona la plataforma.

## Flujo: cuenta atrás

`countdown` declara una actividad:

```ts
countdown: {
  activities: { TICK: 'decrement' },
  after: { LAUNCH: { target: '/launched', actions: 'ignite' } },
  on: { ABORT: { target: '/aborted', actions: 'abort' } },
},
```

- La actividad ejecuta `decrement` cada 850 ms, reduciendo `context.countdown`.
- La transición retrasada `LAUNCH` se arma para `TICK * 11` (9,35 s), lo que basta
  para diez tics más uno.
- `ignite` resta el consumo de combustible y entra en `launched`.
- `ABORT` sale del estado, lo que cancela la actividad y el `LAUNCH` pendiente.

La actividad es la herramienta adecuada aquí porque la cuenta atrás es un tic
repetido puro. No necesita reevaluar una guarda `always` en cada pasada.

## Flujo: lanzamiento y órbita

1. Cuando `LAUNCH` se dispara, `ignite` consume 30 puntos de combustible y escribe un
   mensaje.
2. `launched` arma `SEPARATE` (3,4 s). La página también puede enviar `SEPARATE`
   manualmente.
3. `stage` escribe el mensaje de órbita y la máquina entra en `orbit`.
4. `orbit` lleva las etiquetas `done` y `flying`; vuelve automáticamente a `grounded`
   tras 1,5 s mediante `after READY`. `RESET` también está disponible para un retorno
   inmediato.

El retorno automático convierte la página en un bucle: toda la secuencia puede
reproducirse sin un reinicio manual.

## Flujo: cancelación

`ABORT` se declara en `preflight` y `countdown`. En ambos casos apunta a `aborted` y
escribe un mensaje. Salir de `countdown` cancela la actividad y el temporizador de
encendido. `RESET` vuelve a `grounded` y restaura `fuel: 100` y `countdown: 0`.

Tras el encendido, `ABORT` ya no se declara. El mapa de transiciones expresa la
política: la cancelación solo es posible antes del lanzamiento.

## Mecanismos de los statecharts

### Actividades frente a transiciones retrasadas

La actividad repite un tic; la transición retrasada pone fin a la fase. Ninguna de
las dos es un temporizador de página. La actividad se impulsa con el retraso `TICK`
de las opciones, y el retraso del encendido se calcula a partir de la misma base.

### Una guarda en el evento de entrada

`readyToLaunch` se ejecuta antes de que la máquina entre en `preflight`. Lee
`countdown` y `fuel` del contexto. Un vehículo con combustible insuficiente no puede
iniciar la secuencia, y la regla se ve en la configuración.

### Retrasos compuestos a partir de otros retrasos

La máquina deriva `LAUNCH` y `SEPARATE` de `_legacy.delays.TICK`:

```ts
.provideOptions((_, { _legacy }) => ({
  delays: {
    LAUNCH: _legacy.delays.TICK * 11,
    SEPARATE: _legacy.delays.TICK * 4,
  },
}));
```

Esto mantiene la cronología de la secuencia en un solo lugar. Si cambia el tic, los
retrasos derivados lo siguen.

### Etiquetas para todas las fases

`ground`, `busy`, `countdown`, `flying` y `done` describen la fase sin enumerar cada
estado. La página puede colorear la consola a partir de las etiquetas.

## Pruébalo en la página interactiva

- Pulsa `PREFLIGHT` y observa cómo el contador T-menos decrementa cada 850 ms.
- Pulsa `ABORT` durante la cuenta atrás: la actividad se detiene y el vehículo vuelve
  a la plataforma tras `RESET`.
- Pulsa `LAUNCH` directamente desde `preflight` para saltarte el retraso de la lista
  de comprobación.
- Tras la órbita, espera 1,5 s o pulsa `RESET` para ejecutar la secuencia de nuevo.

## Lee el código

- [Página interactiva](/machines/rocket)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/rocket/-machine.ts)
- Conceptos relacionados: [Tiempo: `after` y `always`](/docs/time),
  [El bucle del temporizador](/docs/flow-time), [Guardas](/docs/guards)
