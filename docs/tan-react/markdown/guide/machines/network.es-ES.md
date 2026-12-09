---
title: 'Handshake de red'
summary:
  'Una carrera entre un evento y un tiempo de espera: el éxito gana si llega primero,
  y salir de connecting cancela al perdedor.'
group: machines
order: 16
machine: network
tags:
  - carrera
  - tiempos de espera
  - reintentos
  - after
---

## La idea

Conectarse a una red es un handshake con un plazo. O el evento de éxito llega antes
del tiempo de espera, o el tiempo de espera se dispara primero. No hay un tercer
desenlace ni un indicador `isConnecting` que quede atrás.

La máquina modela la carrera directamente:

```ts
connecting: {
  after: { TIMEOUT: { target: '/error', actions: 'timeout' } },
  on: {
    SUCCESS: { target: '/online', actions: 'online' },
    TIMEOUT: { target: '/error', actions: 'timeout' },
  },
},
```

## Los estados

| Estado       | Significado                              | Qué puede ocurrir después             |
| ------------ | ---------------------------------------- | ------------------------------------- |
| `offline`    | Ninguna conexión.                        | `CONNECT` → `connecting`              |
| `connecting` | Esperando el handshake.                  | `SUCCESS`; `TIMEOUT`; `after TIMEOUT` |
| `online`     | Handshake aceptado; el enlace está sano. | `PING`; `DISCONNECT` → `offline`      |
| `error`      | El handshake falló o expiró.             | `RETRY`; `CONNECT` → `connecting`     |

## Los eventos

| Evento       | Significado                                          |
| ------------ | ---------------------------------------------------- |
| `CONNECT`    | Abrir un socket e iniciar el handshake.              |
| `SUCCESS`    | El extremo remoto completó el handshake.             |
| `TIMEOUT`    | Forzar manualmente el desenlace de tiempo de espera. |
| `RETRY`      | Reintentar mientras el presupuesto lo permita.       |
| `DISCONNECT` | Cerrar un enlace en línea.                           |
| `PING`       | Enviar un paquete y registrar el eco.                |

## Flujo: la carrera

1. `offline` recibe `CONNECT`. `begin` incrementa `attempts` y la máquina entra en
   `connecting`.
2. Al entrar en `connecting` se arma `TIMEOUT` (2,8 s).
3. Si `SUCCESS` llega primero, la máquina sale de `connecting`, entra en `online` y
   el `TIMEOUT` pendiente se cancela. `online` reinicia `attempts` y establece un
   mensaje de latencia.
4. Si el temporizador se dispara primero, la máquina entra en `error` y escribe un
   mensaje de tiempo de espera agotado.
5. Un evento `TIMEOUT` manual produce el mismo desenlace. Resulta útil para un botón
   de demostración.

La garantía clave: gana el desenlace que llega primero, y el perdedor no puede
dispararse después. El temporizador pertenece a `connecting`; salir del estado lo
cancela.

## Flujo: los reintentos

`error` declara `RETRY` con un candidato protegido por una guarda y un respaldo sin
guarda:

```ts
RETRY: [
  { guards: 'canRetry', target: '/connecting', actions: 'retry' },
  { actions: 'exhausted' },
];
```

`canRetry` exige `attempts < 3`. Tras tres intentos fallidos, `RETRY` solo actualiza
el mensaje; la máquina permanece en `error`. `CONNECT` sigue disponible como reinicio
manual, que vuelve a incrementar el contador de intentos.

La transición de reintento apunta a `connecting`, así que vuelve a armar el tiempo de
espera. Cada reintento tiene su propio plazo nuevo.

## Flujo: en línea

- `PING` ejecuta `ping` (incrementa `packets`) y `receipt` (escribe un mensaje), y
  permanece en `online`.
- `DISCONNECT` entra en `offline` y borra la latencia.

El estado en línea es estable: no hay temporizadores armados y solo un evento
explícito puede abandonarlo. Un heartbeat o un ping periódico se modelaría como una
actividad si la demostración lo necesitara.

## Mecanismos de los statecharts

### Una carrera según la vida del estado

El tiempo de espera no es una carrera de promesas dentro de una acción. Es una
transición retrasada que pertenece a `connecting`. Entrar en el estado la arma; salir
del estado la cancela. Es el mismo mecanismo que la aprobación del pago y la llegada
de la puerta del garaje.

### Un presupuesto de reintentos protegido por una guarda

`attempts` es contexto porque solo alimenta una guarda. Los estados `connecting`,
`online` y `error` describen el comportamiento. El presupuesto es finito y visible en
una sola guarda.

### Disparadores manuales y automáticos

`TIMEOUT` existe tanto como transición `after` como transición `on`. La versión `on`
permite que la página demuestre la ruta de fallo sin esperar 2,8 segundos. Ambas
apuntan al mismo estado y ejecutan la misma acción, así que la semántica es idéntica.

### Etiquetas para el estado del enlace

`down`, `busy`, `up` y `failed` describen la conexión de un vistazo. Un indicador de
estado puede seleccionar por etiqueta en lugar de coincidir con cada nombre de
estado.

## Pruébalo en la página interactiva

- Conéctate y envía `SUCCESS` antes del tiempo de espera: el enlace pasa a estar en
  línea.
- Conéctate y espera 2,8 segundos, o pulsa `TIMEOUT`: el enlace pasa a error.
- Reintenta tres veces y observa cómo se agota el presupuesto.
- Estando en línea, envía un ping para incrementar el contador de paquetes y después
  desconéctate.

## Lee el código

- [Página interactiva](/machines/network)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/network/-machine.ts)
- Conceptos relacionados: [`after`](/docs/time), [Guardas](/docs/guards),
  [El bucle del temporizador](/docs/flow-time)
