---
title: 'Eventos y transiciones'
summary:
  'Eventos tipados, transiciones candidatas, guardas, acciones, destinos y el orden
  exacto en que se resuelve un envío.'
group: concepts
order: 2
tags:
  - eventos
  - transiciones
---

## Los eventos son la única entrada

Un evento es una señal con nombre enviada desde fuera de la máquina:

```ts
service.send('FETCH');
```

Los eventos los declara el estado activo. Si el estado no declara el evento, el
evento se ignora: sin excepción, sin acción parcial, sin efecto secundario. Esto es
una característica, no una carencia. Significa que un clic fuera de orden no puede
corromper el flujo: simplemente no tiene ninguna transición legal que disparar.

Los eventos enviados con un payload usan un objeto:

```ts
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

La forma del payload se deriva de `eventsMap`, por lo que el compilador rechaza el
objeto incorrecto en el punto de llamada.

## Tipar el mapa de eventos

```ts
import { type } from '@bemedev/app-contract/typings';

eventsMap: type({
  FETCH: 'never',
  SELECT: { name: 'string', price: 'number' },
  INSERT: 'number',
});
```

- `'never'` significa que el evento no lleva payload. Envíelo como una cadena simple.
- Una primitiva significa que el payload es esa primitiva.
- Un esquema de objeto significa que el payload es ese objeto.

`eventsMap` no es documentación. Es la fuente de tipos de `service.send`.

## Transiciones candidatas

Una transición conecta un evento con un destino, opcionalmente con guardas y
acciones:

```ts
on: {
  FETCH: {
    guards: 'canFetch',
    target: '/loading',
    actions: 'begin',
  },
}
```

Cuando un evento tiene varios resultados posibles, declare un **array** de
candidatos:

```ts
on: {
  SELECT: [
    {
      guards: 'canAfford',
      target: '/dispensing',
      actions: ['choose', 'charge'],
    },
    { target: '/error', actions: 'insufficient' },
  ],
}
```

Los candidatos se evalúan **de arriba abajo**, y se selecciona el primero cuyas
guardas pasan. El último candidato no tiene guarda, lo que lo convierte en el
respaldo: siempre coincide, así que el evento nunca puede ignorarse en silencio
cuando el array es exhaustivo.

Este orden es todo el flujo de control. No hay prioridad implícita más allá del orden
del array ni reglas de especificidad ocultas.

## Destinos

Un destino es una ruta de estado absoluta:

```ts
target: '/loading'; // root child
target: '/brewing/extracting'; // nested child
```

Omitir `target` mantiene la máquina en el estado actual y solo ejecuta acciones. Es
una **transición interna**. Así es como una máquina acumula crédito, alterna una
bandera de puerta o cuenta un ping sin salir de su estado.

Una transición también puede apuntar explícitamente a su propio estado. En este
runtime, eso se trata como interno: no se vuelve a entrar en el estado, `entry` no se
ejecuta de nuevo y un temporizador `after` pendiente no se rearma. Este detalle
explica por qué las máquinas pomodoro y de reproductor multimedia usan estados
gemelos; se trata en [Tiempo: `after` y `always`](/docs/time).

## El orden de procesamiento

Cuando envía un evento, el runtime ejecuta los mismos pasos cada vez:

1. **Candidatos activos.** Recopile las transiciones de ese evento desde el estado
   activo y sus ancestros.
2. **Guardas.** Evalúe los candidatos en orden. Se selecciona el primero cuyas
   guardas pasan todas.
3. **Acciones.** Ejecute las acciones de la transición en el orden del array. El
   contexto solo cambia mediante `assign`.
4. **Salida y entrada.** Salga de los estados que ya no están en la ruta activa,
   ejecute sus acciones `exit` y luego entre en la ruta de destino y ejecute las
   acciones `entry`.
5. **Estabilización.** Vuelva a evaluar `always`, arme los temporizadores `after` e
   inicie las actividades de los estados en los que se ha entrado.
6. **Notificación.** Publique el nuevo estado a los suscriptores y a los bindings de
   React.

Como los pasos 2 a 5 son deterministas, una configuración más una secuencia de
eventos produce siempre el mismo resultado. Eso es lo que hace que una máquina se
pueda probar sin navegador.

## Las guardas no son condiciones de la interfaz

Una guarda responde a una pregunta sobre el estado actual:

```ts
guards: {
  canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
}
```

La interfaz puede hacer la misma pregunta para desactivar un botón, pero la respuesta
de la interfaz nunca es la autoridad. La guarda se ejecuta de nuevo cuando se envía
el evento. Un botón obsoleto —o un script que llame directamente a `service.send`—
sigue sin poder eludirla.

`hooks.can('SELECT')` es estructural: informa de si el estado activo declara el
evento. **No** evalúa las guardas. Es deliberado: la evaluación de guardas puede
depender de datos del payload que la interfaz aún no tiene.

## Transiciones raíz y heredadas

Una transición declarada en la raíz de la configuración está disponible en todos los
estados:

```ts
{
  initial: 'idle',
  on: {
    VOLUME_UP: { actions: 'louder' },
    VOLUME_DOWN: { actions: 'quieter' },
  },
  states: { /* … */ },
}
```

Una transición declarada en un estado padre está disponible para todos los hijos.
Ambos casos se tratan en [Jerarquía y estados anidados](/docs/hierarchy) y los usan
los recorridos del [reproductor multimedia](/docs/machines/media-player) y del
[proceso de pago](/docs/machines/checkout).

## Lo que una transición no hace

- No se ejecuta por sí sola porque haya cambiado un booleano. Solo un evento
  declarado (o `after` / `always`) puede mover la máquina.
- No se aplica parcialmente: las guardas se evalúan antes que las acciones.
- No se fusiona con otra transición. Gana el primer candidato que coincide.
- No actualiza el contexto a menos que una acción lo asigne.

## A dónde ir después

- [Contexto y assign](/docs/context) — los datos que acompañan al estado.
- [Guardas](/docs/guards) — la selección de candidatos en detalle.
- [Acciones](/docs/actions) — la frontera de los efectos.
- [Un evento, paso a paso](/docs/flow-event) — el modelo de procesamiento como flujo.
