---
title: 'Acciones'
summary:
  'La frontera de los efectos: acciones con nombre, assign, hooks de entrada/salida,
  orden y la separación sync/async.'
group: concepts
order: 5
tags:
  - acciones
  - efectos
---

## El único lugar donde ocurre el comportamiento

Las configuraciones describen qué puede pasar. Las acciones son donde algo pasa de
verdad: un campo cambia, se escribe un log, un hijo recibe un evento, se inicia una
petición.

En la configuración, las acciones son **nombres**:

```ts
on: {
  FETCH: {
    target: '/loading',
    actions: ['begin', 'logRequest'],
  },
}
```

La implementación vive en `provideOptions`:

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    begin: assign(({ context }) => ({
      ...context,
      attempts: context.attempts + 1,
      message: 'Request sent…',
    })),
    logRequest: ({ context }) => console.log('fetch', context.attempts),
  },
}));
```

Esta separación es lo que mantiene la configuración serializable, comparable con diff
y compartible. El [capítulo de tipado](/docs/typing) muestra cómo se comprueban los
nombres contra la configuración, de modo que una implementación ausente es un error
en tiempo de compilación y no una sorpresa en tiempo de ejecución.

## assign frente a acciones simples

| Forma de acción                | ¿Cambia el contexto? | Uso típico                               |
| ------------------------------ | -------------------- | ---------------------------------------- |
| `assign('key', fn)`            | Sí, una clave        | Incrementar, reemplazar un campo         |
| `assign('key', { EVENT: fn })` | Sí, una clave        | Actualización guiada por el payload      |
| `assign(fn)` sin clave         | Sí, todo el objeto   | Reinicio, actualización de varios campos |
| función simple                 | No                   | Logs, analítica, efectos secundarios     |

Una acción simple sirve para trabajo que no toca el contexto. Si necesita afectar las
decisiones futuras de la máquina, debe actualizar el contexto mediante `assign`; una
guarda puede entonces leer ese cambio.

## El catálogo de helpers de acción

Cada helper de abajo lo inyecta el callback de opciones. No se importan desde
`@bemedev/app`; desestructura los que necesites del parámetro de `provideOptions`,
`addOptions` o `createOptions`. Cada uno tiene su propia página de referencia.

### Contexto

| Helper                   | Efecto                                                                                          |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| [`assign`](/docs/assign) | Escribe una clave, varias claves o todo el contexto                                             |
| [`filter`](/docs/filter) | Conserva los elementos de un array o las entradas de un registro que coinciden con un predicado |
| [`erase`](/docs/erase)   | Pone claves del contexto a `undefined`, o borra todo el contexto                                |

### Composición y repetición

| Helper                       | Efecto                                                                    |
| ---------------------------- | ------------------------------------------------------------------------- |
| [`action`](/docs/action)     | Ejecuta un efecto secundario y deja el contexto intacto                   |
| [`batch`](/docs/batch)       | Ejecuta varias acciones en orden como una sola acción                     |
| [`_for`](/docs/for)          | Repite una acción un número fijo o calculado de veces                     |
| [`_while`](/docs/while)      | Repite una acción mientras se cumple un predicado (se comprueba primero)  |
| [`_doWhile`](/docs/do-while) | Repite una acción mientras se cumple un predicado (se comprueba al final) |

### Eventos y actores

| Helper                          | Efecto                                                    |
| ------------------------------- | --------------------------------------------------------- |
| [`sendTo`](/docs/send-to)       | Envía un evento a un actor hijo                           |
| [`resend`](/docs/resend)        | Reenvía un evento a esta máquina cuando no está bloqueada |
| [`forceSend`](/docs/force-send) | Reenvía un evento a esta máquina sea cual sea su estado   |

### Actividades y temporizadores

| Helper                                    | Efecto                                               |
| ----------------------------------------- | ---------------------------------------------------- |
| [`pauseActivity`](/docs/pause-activity)   | Congela una actividad en curso y conserva su estado  |
| [`resumeActivity`](/docs/resume-activity) | Rearma una actividad pausada                         |
| [`stopActivity`](/docs/stop-activity)     | Libera una actividad para la visita de estado actual |
| [`pauseTimer`](/docs/pause-timer)         | Congela un temporizador con nombre                   |
| [`resumeTimer`](/docs/resume-timer)       | Rearma un temporizador pausado                       |
| [`stopTimer`](/docs/stop-timer)           | Libera un temporizador con nombre                    |

## Orden

Las acciones de un array se ejecutan **en orden**, y cada una recibe el resultado de
la anterior:

```ts
DEPOSIT: {
  actions: ['depositBalance', 'depositMessage'],
},
```

Si ambas acciones asignan claves distintas, el orden normalmente da igual. Si ambas
asignan la misma clave, gana la última. Si la segunda acción lee la clave que
escribió la primera, el orden forma parte de la especificación.

Las acciones de la transición se ejecutan antes de que la máquina se asiente en el
destino. Después se ejecutan las acciones de entrada del destino. Las acciones de
salida de los estados que se abandonan se ejecutan durante la fase de salida. La
secuencia exacta está en [Un evento, paso a paso](/docs/flow-event).

## Acciones de entrada y salida

Un estado puede declarar acciones para los momentos en que se entra y se sale de él:

```ts
heating: {
  tags: ['active', 'heating'],
  entry: 'markHeat',
  after: { REACHED: { target: '/idle', actions: 'settle' } },
},
```

Las acciones de entrada son útiles para derivar contexto del hecho de que se entró en
un estado: marcar un modo, iniciar una medición, anunciar una fase. Las acciones de
salida sirven para la limpieza. Los temporizadores y las actividades declarados por
el estado se cancelan automáticamente al salir de él; las acciones `exit` son para
tus propios recursos.

Las acciones de entrada/salida también se ejecutan cuando se entra o se sale de un
padre compuesto. Se entra en el padre antes que en su hijo inicial, y se sale de él
después de sus descendientes activos. Esto se trata en
[Jerarquía y estados anidados](/docs/hierarchy).

## Acciones en la raíz

Una acción puede vivir en una transición raíz y estar disponible en todas partes:

```ts
{
  initial: 'stopped',
  on: {
    VOLUME_UP: { actions: 'louder' },
    VOLUME_DOWN: { actions: 'quieter' },
  },
  states: { /* … */ },
}
```

El [reproductor multimedia](/docs/machines/media-player) usa esto para el volumen: la
acción es legal en todos los estados de transporte y nunca cambia el transporte. El
[proceso de pago](/docs/machines/checkout) usa un `RESET` raíz para volver al carrito
desde cualquier paso.

## Runtime síncrono y actores promesa

Existe un único runtime: las transiciones, acciones y guardas son síncronas. `send`
actualiza el estado y sus suscriptores de inmediato y devuelve `void`.

El trabajo asíncrono se declara como un **actor promesa** en el estado. La fuente del
actor se proporciona en las opciones bajo `actors.promises`:

```ts
// config
loading: {
  actors: {
    fetch: {
      then: { target: '/done', actions: 'onLoaded' },
      catch: { target: '/failed', actions: 'onFailed' },
      finally: ['onFinally'],
    },
  },
}

// types
actorsMap: type({ promises: { fetch: { then: 'number', catch: 'string' } } })

// options
actors: {
  promises: {
    fetch: ({ context }) => fetchUser(context.id),
  },
}
```

La fuente se inicia al entrar en el estado, después de ejecutar todas las acciones
`entry`, y no bloquea la máquina mientras está pendiente. Al resolverse o rechazarse,
el runtime envía el evento interno `fetch::then` o `fetch::catch`, aplica la
transición correspondiente (sus acciones, guardas y destino) y ejecuta `finally` en
ambos caminos. Los asentamientos que llegan después de salir del estado se ignoran;
volver a entrar en el estado reinicia la fuente.

Cada máquina de la galería usa este runtime síncrono porque las páginas son
simulaciones locales. Recurre a un actor promesa cuando el trabajo deba esperar a la
red. Consulta [Tipado y contratos](/docs/typing) para el mapa de actores y
[Servicios](/docs/services) para el ciclo de vida del intérprete.

## Los efectos secundarios pertenecen al borde

Una buena acción es pequeña y honesta sobre lo que toca:

- asignar el resultado de un cálculo;
- delegar la E/S a un cliente inyectado;
- notificar a un hijo, registrar en logs o emitir una métrica.

La configuración de la máquina nunca importa ese cliente. La página o la aplicación
proporciona la implementación mediante las opciones. Esto es lo que hace que la misma
máquina se pueda probar con un cliente falso y ejecutar en un navegador con el real.

## Siguientes pasos

- [Helpers de acción](/docs/assign) — una página de referencia por helper.
- [Tiempo: `after` y `always`](/docs/time) — acciones guiadas por el tiempo y no por
  eventos.
- [Servicios](/docs/services) — el ciclo de vida que ejecuta estas acciones.
- [Máquina expendedora](/docs/machines/vending) — asignaciones guiadas por el payload
  y una entrega diferida.
- [Proceso de pago](/docs/machines/checkout) — transiciones con varias acciones y un
  recibo.
