---
title: 'Puerta de garaje'
summary:
  'Abrir y cerrar son estados distintos; una orden opuesta a mitad de trayecto
  invierte la puerta en lugar de alternar un booleano.'
group: machines
order: 7
machine: garage-door
tags:
  - dirección
  - inversión
  - after
  - tags
---

## La idea

Una puerta de garaje tiene cuatro situaciones físicas: cerrada, abriéndose, abierta,
cerrándose. No tiene un booleano `isOpen` ni un booleano `isMoving`. Está en
exactamente uno de esos cuatro estados, y los botones significan cosas distintas
según cuál esté activo.

El caso interesante es la inversión: pulsar **cerrar** mientras la puerta se abre
debe hacerla volver hacia abajo, sin ignorar la pulsación y sin terminar primero la
apertura.

## Los estados

| Estado    | Significado                   | Qué puede pasar después                                   |
| --------- | ----------------------------- | --------------------------------------------------------- |
| `closed`  | Puerta completamente abajo.   | `OPEN` → `opening`; `CLOSE` se queda y muestra un mensaje |
| `opening` | Motor en marcha hacia arriba. | `after ARRIVE` → `opened`; `CLOSE` invierte               |
| `opened`  | Puerta completamente arriba.  | `CLOSE` → `closing`; `OPEN` se queda                      |
| `closing` | Motor en marcha hacia abajo.  | `after ARRIVE` → `closed`; `OPEN` invierte                |

## Los eventos

| Evento  | Significado                                |
| ------- | ------------------------------------------ |
| `OPEN`  | Subir o invertir una puerta que se cierra. |
| `CLOSE` | Bajar o invertir una puerta que se abre.   |

## Flujo: abrir y cerrar

1. `closed` recibe `OPEN`, entra en `opening` y escribe un mensaje.
2. `opening` arma `ARRIVE` (1,5 s).
3. Cuando se dispara `ARRIVE`, `arrivedOpen` incrementa `opens` y entra en `opened`.
4. `opened` recibe `CLOSE`, entra en `closing` y arma `ARRIVE`.
5. Cuando se dispara `ARRIVE`, `arrivedClosed` entra en `closed`.

La puerta pasa un tiempo real en los estados de movimiento, así que la página puede
animar el trayecto a partir del valor de la máquina y no de un temporizador aparte.

## Flujo: la inversión

- `CLOSE` durante `opening` apunta a `closing` y ejecuta `reverseDown`.
- `OPEN` durante `closing` apunta a `opening` y ejecuta `reverseUp`.

Como cambia el estado de destino, el temporizador `ARRIVE` anterior se cancela y el
nuevo estado arma el suyo. La inversión es completa: dirección, temporizador y
mensaje cambian a la vez.

## Flujo: comandos idempotentes

La máquina trata una orden en la misma dirección como un mensaje, no como una
transición:

```ts
opening: {
  on: {
    OPEN: { actions: 'alreadyOpening' },
    CLOSE: { target: '/closing', actions: 'reverseDown' },
  },
},
```

`OPEN` durante la apertura no tiene destino, así que permanece en `opening` y solo
actualiza el mensaje. El temporizador de llegada no se reinicia. Es el comportamiento
correcto para un usuario que mantiene pulsado el botón o hace doble clic.

## Mecanismos de statechart

### La dirección es un estado

`opening` y `closing` no son una cadena `direction` en el contexto. Son estados con
sus propios temporizadores y sus propias transiciones de inversión. La página puede
mostrar una animación distinta para cada uno sin interpretar un signo.

### La inversión es una transición

Una inversión no es más que una transición al estado de movimiento opuesto. El
runtime cancela el temporizador anterior y arma el nuevo de forma automática. No hay
ningún `clearTimeout` en la página ni ningún indicador `wasOpening` que reiniciar.

### Llegada retrasada

`ARRIVE` está declarado por ambos estados de movimiento con el mismo retraso (1,5 s).
Las `actions` difieren: `arrivedOpen` incrementa el contador `opens`, `arrivedClosed`
solo escribe un mensaje. El destino de la transición decide qué acción se ejecuta.

### Los tags describen el movimiento

Los estados de movimiento llevan el tag `moving` y un tag de dirección (`up`,
`down`); los estados en reposo llevan `idle`. Un componente puede mostrar un
indicador de movimiento sin enumerar los cuatro estados.

## Pruébalo en la página interactiva

- Abre la puerta y pulsa cerrar antes de que llegue: la puerta se invierte a mitad de
  trayecto.
- Pulsa abrir dos veces: la segunda pulsación solo actualiza el mensaje; el
  temporizador de llegada conserva su plazo original.
- Observa el contador `opens`: solo aumenta cuando la puerta alcanza realmente la
  posición abierta.

## Lee el código

- [Página interactiva](/machines/garage-door)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/garage-door/garage-door.fsm.ts)
- Conceptos relacionados: [Estados](/docs/states), [`after`](/docs/time),
  [Tags](/docs/tags)
