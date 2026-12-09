---
title: 'Ascensor'
summary:
  'La dirección es un estado, las llamadas redirigen el contexto y las llegadas son
  transiciones retrasadas con una espera con las puertas abiertas.'
group: machines
order: 5
machine: elevator
tags:
  - dirección
  - guardas
  - after
---

## La idea

Un ascensor no tiene una variable de velocidad con signo. O está subiendo, o está
bajando, o espera con las puertas abiertas, o está inactivo. La dirección es el
estado, de modo que la página nunca tiene que interpretar `velocity > 0` para la
interfaz y la máquina nunca tiene que reconciliar dos representaciones.

Las llamadas son peticiones en el contexto. Una llamada desde cualquier estado
actualiza el piso de destino; las guardas deciden si eso significa subir, bajar o
simplemente abrir las puertas.

## Los estados

| Estado        | Significado                             | Qué puede pasar después                                |
| ------------- | --------------------------------------- | ------------------------------------------------------ |
| `idle`        | Cabina detenida, puertas cerradas.      | `CALL` → `movingUp`, `movingDown` o `doorsOpen`        |
| `movingUp`    | La cabina viaja a un piso superior.     | `CALL` cambia el destino; `after ARRIVE` → `doorsOpen` |
| `movingDown`  | La cabina viaja a un piso inferior.     | `CALL` cambia el destino; `after ARRIVE` → `doorsOpen` |
| `doorsOpen`   | La cabina ha llegado, puertas abiertas. | `after HOLD` → `idle`; `CLOSE` → `idle`; `CALL`        |
| `maintenance` | Parada de emergencia.                   | `RESET` → `idle`                                       |

## Los eventos

| Evento      | Payload  | Significado                                |
| ----------- | -------- | ------------------------------------------ |
| `CALL`      | `number` | Solicitar un piso.                         |
| `CLOSE`     | ninguno  | Cerrar las puertas y quedar inactiva.      |
| `EMERGENCY` | ninguno  | Detener la cabina en mantenimiento.        |
| `RESET`     | ninguno  | Restaurar el servicio desde mantenimiento. |

## Flujo: una llamada desde `idle`

1. El visitante llama al piso 4 mientras la cabina está en el piso 0.
2. `CALL` se declara como tres candidatos: `above`, `below` y, por último, el caso
   del mismo piso como respaldo.
3. `above` se cumple y apunta a `movingUp`; `setTarget` guarda el piso 4.
4. El estado `movingUp` arma `ARRIVE` (1,4 s).
5. Cuando se dispara `ARRIVE`, `arrive` asigna el destino a `floor`, incrementa
   `trips` y la máquina entra en `doorsOpen`.
6. `doorsOpen` arma `HOLD` (2,5 s). Cuando expira, la cabina vuelve a `idle`.

## Flujo: cambiar de destino en pleno trayecto

`CALL` también está declarado por `movingUp` y `movingDown`, con una acción pero sin
destino:

```ts
movingUp: {
  on: {
    CALL: { actions: 'setTarget' },
    EMERGENCY: { target: '/maintenance', actions: 'stopEmergency' },
  },
},
```

Es una transición interna. El piso de destino cambia, pero la cabina no sale de
`movingUp`, así que el temporizador `ARRIVE` ya armado sigue corriendo. La cabina
llega al nuevo destino después del retraso original. Un ascensor real quizá
recalcularía el tiempo de viaje; esta máquina mantiene una temporización sencilla y
hace explícita la actualización del contexto.

## Flujo: puertas abiertas

- `CLOSE` sale de `doorsOpen` de inmediato y vuelve a `idle`.
- `HOLD` hace lo mismo después de 2,5 segundos.
- `CALL` desde `doorsOpen` usa las mismas guardas `above` / `below`. Una llamada a un
  piso superior entra directamente en `movingUp`, sin pasar por `idle`.
- `EMERGENCY` desde `doorsOpen` entra en `maintenance`.

## Flujo: emergencia

1. `EMERGENCY` está declarado por los estados en movimiento y por `doorsOpen`.
2. Apunta a `maintenance` y escribe un mensaje.
3. `maintenance` no tiene transiciones de movimiento. Solo `RESET` permite salir.
4. `reset` devuelve el destino al piso actual y vuelve a `idle`.

El estado de emergencia es estructuralmente seguro: no hay ninguna transición `CALL`
que ignorar, porque el evento no está declarado.

## Mecanismos de statechart

### La dirección no es un signo

`movingUp` y `movingDown` son estados distintos. Sus tags (`moving`, `up`, `moving`,
`down`) permiten a la página estilizar la cabina sin leer un número. Las guardas solo
leen el destino y el piso actual cuando llega una llamada.

### Guardas ordenadas

Los candidatos de `CALL` se leen así:

```ts
guards: {
  above: { CALL: ({ context, payload }) => payload > context.floor },
  below: { CALL: ({ context, payload }) => payload < context.floor },
}
```

El caso del mismo piso es el respaldo sin guarda. Es una expresión compacta de las
tres direcciones posibles.

### Redirección interna del destino

Una llamada mientras la cabina se mueve actualiza `target` sin salir del estado. Como
la transición no tiene estado de destino, no reinicia el temporizador de llegada. Es
un compromiso deliberado, documentado en la página; cambiarlo implicaría apuntar a
`movingUp` de forma explícita y aceptar la semántica de reinicio del temporizador.

### Los retrasos definen el viaje y la espera

`ARRIVE` modela el tiempo de viaje; `HOLD` modela la espera con las puertas abiertas.
Ambos son retrasos con nombre en las opciones, así que la página puede mostrar la
fase de la cabina sin tener ni un solo temporizador.

## Pruébalo en la página interactiva

- Llama a un piso superior y observa cómo la cabina entra en `movingUp`, luego en
  `doorsOpen` y luego en `idle`.
- Llama a otro piso mientras se mueve: el destino cambia, pero la cabina permanece en
  el mismo estado de dirección.
- Llama al piso actual y observa cómo se abren las puertas sin fase de movimiento.
- Dispara `EMERGENCY` y comprueba que solo `RESET` restaura el servicio.

## Lee el código

- [Página interactiva](/machines/elevator)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/elevator/-machine.ts)
- Conceptos relacionados: [Guardas](/docs/guards), [`after`](/docs/time),
  [Estados](/docs/states)
