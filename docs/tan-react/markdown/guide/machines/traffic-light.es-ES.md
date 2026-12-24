---
title: 'Semáforo'
summary:
  'Una intersección de cuatro fases donde el reloj posee el estado y la rama de
  emergencia es solo otro camino declarado.'
group: machines
order: 1
machine: traffic-light
tags:
  - after
  - etiquetas
  - emergencia
---

## La idea

Un semáforo es la demostración más limpia posible de una máquina de estados
temporizada. No hay ninguna intención del usuario que interpretar ni datos que
acumular: hay cuatro fases legales, una única prioridad de paso y un reloj que avanza
el ciclo. El semáforo no es «rojo más un temporizador»; **es** `red`, y el
temporizador pertenece al estado.

La página añade una rama de emergencia. Lo importante no es el parpadeo en sí, sino
que la rama se declara como estados y no como un booleano que el ciclo normal tenga
que recordar ignorar.

## Los estados

| Estado        | Significado                      | Qué puede ocurrir después                        |
| ------------- | -------------------------------- | ------------------------------------------------ |
| `red`         | Alto.                            | `after CYCLE` → `redAmber`; `NEXT`; `EMERGENCY`  |
| `redAmber`    | Alto, prepararse para arrancar.  | `after CYCLE` → `green`; `NEXT`; `EMERGENCY`     |
| `green`       | Paso.                            | `after CYCLE` → `amber`; `NEXT`; `EMERGENCY`     |
| `amber`       | Despejar la intersección.        | `after CYCLE` → `red`; `NEXT`; `EMERGENCY`       |
| `flashingOn`  | Emergencia, luz ámbar encendida. | `after BLINK` → `flashingOff`; `RECOVER`; `NEXT` |
| `flashingOff` | Emergencia, luz ámbar apagada.   | `after BLINK` → `flashingOn`; `RECOVER`; `NEXT`  |

`NEXT` y el reloj automático apuntan a la misma fase siguiente. La diferencia está en
quién provocó el movimiento: el botón de demostración o el temporizador.

## Los eventos

| Evento      | Payload | Significado                                                   |
| ----------- | ------- | ------------------------------------------------------------- |
| `NEXT`      | ninguno | Forzar la fase siguiente y contar un cambio manual.           |
| `EMERGENCY` | ninguno | Desviar cualquier fase temporizada hacia la rama parpadeante. |
| `RECOVER`   | ninguno | Salir de la rama parpadeante y reiniciar en `red`.            |

## Flujo: el ciclo automático

1. El servicio arranca en `red` y arma el temporizador `CYCLE` (3,2 s).
2. Cuando `CYCLE` se dispara, la máquina entra en `redAmber` y arma un nuevo `CYCLE`.
3. `green` sigue, luego `amber`, luego `red`.
4. Cada temporizador pertenece al estado que lo declaró. Salir de un estado cancela
   su temporizador pendiente, así que un `NEXT` manual no puede dejar atrás un ciclo
   obsoleto.

El bucle está enteramente gobernado por el tiempo. Si nadie pulsa nada, la
intersección sigue funcionando.

## Flujo: la emergencia

1. `EMERGENCY` lo declaran los cuatro estados temporizados. Entra en `flashingOn` e
   incrementa `emergencies`.
2. `flashingOn` y `flashingOff` alternan mediante `after BLINK` (650 ms).
3. El `CYCLE` normal ha desaparecido: pertenecía a los estados temporizados. Los
   estados parpadeantes poseen sus propios temporizadores.
4. `RECOVER` (o `NEXT`) entra en `red`, y el ciclo normal vuelve a empezar.
5. El contador de emergencias permanece en el contexto, así que la página puede
   mostrar cuántas veces se usó la rama.

## Mecanismos de statechart

### `after` marca el ritmo

Cada estado temporizado declara exactamente una transición retardada a la fase
siguiente. El retraso es un valor con nombre en `options.delays`:

```ts
delays: { CYCLE: 3_200, BLINK: 650 },
```

No hay ningún intervalo global ni `setInterval` en la página. El temporizador se arma
al entrar y se cancela al salir.

### Las etiquetas describen la prioridad de paso

Los estados llevan las etiquetas `stop`, `go`, `caution`, `timed` y `emergency`. Un
componente puede preguntar «¿estamos en una fase de alto?» sin enumerar `red`,
`redAmber` y los estados de emergencia:

```tsx
const stopping = hooks.state({
  selector: snapshot => snapshot.tags.includes('stop'),
});
```

### Una rama no es un booleano

El modo de emergencia son dos estados, no una bandera `isEmergency` protegida por
cada transición normal. Mientras la máquina está en `flashingOn` o `flashingOff`, la
transición `CYCLE` normal no existe. No hay nada que ignorar y no hay forma de hacer
avanzar por accidente el ciclo normal durante una emergencia.

### Los contadores viven en el contexto

`switches` y `emergencies` son campos de contexto actualizados por `assign`. No
cambian qué transiciones son legales, así que no son estados. La página puede
representarlos sin dar a la máquina una segunda fuente de verdad.

## Pruébalo en la página interactiva

- Observa el primer ciclo sin tocar nada: el reloj lo hace avanzar.
- Pulsa **NEXT PHASE** para saltar un paso; el contador `switches` se incrementa.
- Pulsa **EMERGENCY** desde cualquier fase y observa cómo alterna la luz ámbar.
- Pulsa **RECOVER** para volver a `red` con el ciclo automático restaurado.

El acordeón `Machine config` en la parte superior de la página muestra el JSON exacto
que ejecuta el intérprete.

## Lee el código

- [Página interactiva](/machines/traffic-light)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/traffic-light/traffic-light.fsm.ts)
- Conceptos relacionados: [`after`](/docs/time), [Etiquetas](/docs/tags),
  [Estados](/docs/states)
