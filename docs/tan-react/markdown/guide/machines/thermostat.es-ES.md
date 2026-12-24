---
title: 'Termostato'
summary:
  'La petición y la realidad son valores separados: un objetivo en el contexto,
  estados explícitos de calefacción y refrigeración, y una estabilización retardada.'
group: machines
order: 6
machine: thermostat
tags:
  - contexto
  - guardas
  - acciones-entrada
  - after
---

## La idea

Un termostato tiene dos temperaturas fáciles de confundir:

- **`target`** — lo que pidió el visitante;
- **`current`** — la temperatura real de la habitación.

Mantenerlas separadas es la clave del diseño. La máquina solo las compara cuando
llega una petición o cuando termina una estabilización retardada. La calefacción y la
refrigeración son estados explícitos, no una cadena `mode` que cada transición tenga
que interpretar.

## Los estados

| Estado    | Significado                                                    | Qué puede ocurrir después                          |
| --------- | -------------------------------------------------------------- | -------------------------------------------------- |
| `off`     | Apagado.                                                       | `POWER` → `idle`                                   |
| `idle`    | Encendido, temperatura agradable, sin acondicionamiento.       | `HEAT`; `COOL`; `WARMER`; `COOLER`; `FAN`; `POWER` |
| `heating` | La calefacción está subiendo la temperatura de la habitación.  | `after REACHED` → `idle`; `WARMER`; `COOLER`       |
| `cooling` | La refrigeración está bajando la temperatura de la habitación. | `after REACHED` → `idle`; `WARMER`; `COOLER`       |
| `fan`     | Circulación de aire sin acondicionamiento.                     | `after SPIN` → `idle`; `POWER`; `WARMER`           |

## Los eventos

| Evento   | Significado                                                              |
| -------- | ------------------------------------------------------------------------ |
| `POWER`  | Encender o apagar el termostato.                                         |
| `HEAT`   | Solicitar calefacción si el objetivo está por encima de la habitación.   |
| `COOL`   | Solicitar refrigeración si el objetivo está por debajo de la habitación. |
| `WARMER` | Subir el objetivo 0,5 °C (limitado a 28).                                |
| `COOLER` | Bajar el objetivo 0,5 °C (limitado a 16).                                |
| `FAN`    | Hacer funcionar el ventilador durante dos segundos.                      |

## Flujo: calefacción

1. En `idle`, se evalúa `HEAT`.
2. `needsHeat` pasa cuando `target > current`. La máquina entra en `heating`.
3. Al entrar en `heating` se ejecuta la acción de entrada `markHeat`, que establece
   `mode` en `'heating'` para la visualización.
4. `heating` arma `REACHED` (3 s). El retraso representa el tiempo que tarda la
   habitación en alcanzar el objetivo.
5. Cuando `REACHED` se dispara, `settle` establece `current` en `target`, incrementa
   `cycles` y vuelve a `idle`.

Si `needsHeat` falla, el candidato de fallback ejecuta `alreadyWarm` y permanece en
`idle`. El termostato no entra en un estado de calefacción solo porque se haya
pulsado el botón.

## Flujo: refrigeración

`COOL` funciona igual que la calefacción:

- `needsCool` pasa cuando `target < current`;
- la máquina entra en `cooling`, ejecuta `markCool` y arma `REACHED`;
- `settle` establece `current` en `target` y vuelve a `idle`.

El fallback `alreadyCool` cubre el caso en que la habitación ya está a la temperatura
solicitada o por debajo.

## Flujo: ajustar el objetivo

`WARMER` y `COOLER` están disponibles en `idle`, `heating`, `cooling` y `fan` (el
ventilador solo declara `WARMER`). Actualizan `target` sin salir del estado:

```ts
warmer: assign('target', ({ context }) => Math.min(28, context.target + 0.5)),
cooler: assign('target', ({ context }) => Math.max(16, context.target - 0.5)),
```

Un ajuste durante la calefacción no cancela el temporizador `REACHED`. La habitación
se estabilizará en el nuevo objetivo cuando el temporizador se dispare, porque
`settle` lee el contexto actual.

## Flujo: el ventilador

`FAN` entra en `fan`, ejecuta `markFan` y arma `SPIN` (2 s). `fanDone` escribe un
mensaje y vuelve a `idle`. El ventilador es un estado temporizado como la calefacción
o la refrigeración, no un interruptor booleano.

## Flujo: la alimentación

- `POWER` desde `idle`, `heating`, `cooling` o `fan` entra en `off`.
- `POWER` desde `off` entra en `idle` y ejecuta `markIdle`, restaurando la etiqueta
  del modo.
- Los valores del contexto (`current`, `target`, `cycles`) sobreviven al apagado.
  Apagar el termostato no reinicia el objetivo.

## Mecanismos de statechart

### Petición frente a realidad

`target` y `current` son ambos contexto, pero significan cosas distintas. Las guardas
los comparan; las acciones mueven uno u otro. La máquina nunca deriva uno del otro
hasta la estabilización retardada.

### Las acciones de entrada etiquetan el modo

`markHeat`, `markCool`, `markFan` y `markIdle` asignan `context.mode`. Es una
comodidad de visualización: el estado ya lleva la verdad, pero la cadena de modo es
más fácil de representar en un panel de estado. Se mantiene sincronizada porque se
escribe al entrar, no desde la página.

### Las guardas evitan ciclos sin sentido

`HEAT` y `COOL` tienen fallbacks que permanecen en `idle`. La máquina no puede entrar
en `heating` cuando el objetivo ya está por debajo de la habitación. Es una regla
estructural, no un botón desactivado.

### Los retrasos estabilizan la habitación

`REACHED` es la única salida de `heating` o `cooling` aparte del apagado y los
ajustes del objetivo. `settle` lee el objetivo más reciente, así que se respeta un
ajuste a mitad de ciclo.

## Pruébalo en la página interactiva

- Sube el objetivo por encima de la habitación y pulsa `HEAT`: el estado de
  calefacción dura 3 s.
- Pulsa `HEAT` de nuevo durante la calefacción: el evento no está declarado por
  `heating`, así que se ignora.
- Ajusta el objetivo durante la calefacción y observa cómo la estabilización usa el
  nuevo valor.
- Pulsa `COOL` cuando el objetivo ya está por encima de la habitación: el mensaje
  explica que no hace falta refrigeración.

## Lee el código

- [Página interactiva](/machines/thermostat)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/thermostat/thermostat.fsm.ts)
- Conceptos relacionados: [Contexto y assign](/docs/context),
  [Acciones](/docs/actions), [`after`](/docs/time)
