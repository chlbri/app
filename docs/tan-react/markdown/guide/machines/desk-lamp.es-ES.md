---
title: 'Lámpara de escritorio'
summary:
  'Un interruptor, cinco estados de brillo: el ciclo es el mapa de transiciones y el
  brillo nunca es un indicador aparte.'
group: machines
order: 19
machine: desk-lamp
tags:
  - ciclo
  - etiquetas
  - estados
---

## La idea

Una lámpara de escritorio con un interruptor de varias posiciones es el ciclo de
estados más pequeño posible:

```text
off → low → medium → high → max → off
```

El brillo no es un número que la página establece. **Es** el estado. Un solo evento
`TOGGLE` avanza el ciclo, y `OFF` es una salida directa desde cualquier posición
encendida.

## Los estados

| Estado   | Significado      | Qué puede ocurrir después          |
| -------- | ---------------- | ---------------------------------- |
| `off`    | Apagada.         | `TOGGLE` → `low`                   |
| `low`    | Brillo más bajo. | `TOGGLE` → `medium`; `OFF` → `off` |
| `medium` | Brillo medio.    | `TOGGLE` → `high`; `OFF` → `off`   |
| `high`   | Brillo alto.     | `TOGGLE` → `max`; `OFF` → `off`    |
| `max`    | Brillo máximo.   | `TOGGLE` → `off`; `OFF` → `off`    |

## Los eventos

| Evento   | Significado                                           |
| -------- | ----------------------------------------------------- |
| `TOGGLE` | Avanzar el interruptor a la posición siguiente.       |
| `OFF`    | Apagar la lámpara desde cualquier posición encendida. |

## Flujo: el ciclo

1. `off` recibe `TOGGLE` y entra en `low`; `toLow` establece `level: 1`, incrementa
   `switches` y escribe un mensaje.
2. Cada `TOGGLE` posterior entra en el estado siguiente con su propia acción.
3. `max` recibe `TOGGLE` y vuelve a `off`, cerrando el ciclo.

El ciclo es el mapa de transiciones. No hay una variable de índice que decida cuál es
el estado siguiente; el destino está escrito en cada transición.

## Flujo: apagado directo

Cada estado encendido declara `OFF` → `off`. La acción `toOff` establece `level: 0`,
incrementa `switches` y escribe un mensaje. Es un atajo, no un modo aparte: el estado
tras `OFF` es el mismo estado `off` al que se llega alternando desde `max`.

## Mecanismos de statechart

### Un ciclo de estados

Cinco estados atómicos, un evento y un mapa circular de destinos. Es el ejemplo más
puro de «el estado es el valor» en la galería.

### El contexto como espejo

`level` y `switches` son contexto. Reflejan el estado para la visualización y cuentan
el total de conmutaciones, pero ninguna guarda los consulta. La máquina se
comportaría igual si se eliminaran. Es una distinción útil: el contexto puede ser una
ayuda de proyección sin convertirse en una segunda fuente de verdad.

### Etiquetas para el renderizado

`dark`, `lit` y `bright` describen el nivel de iluminación. Un componente puede
atenuar o hacer brillar la lámpara según la etiqueta, sin coincidir con cada nombre
de estado.

## Pruébalo en la página interactiva

- Pulsa `TOGGLE` cinco veces y observa cómo el ciclo vuelve al estado apagado.
- Pulsa `OFF` desde `medium` y confirma que es un salto directo, no un fundido paso a
  paso.
- Observa cómo `switches` cuenta cada transición, incluido el apagado directo.

## Lee el código

- [Página interactiva](/machines/desk-lamp)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/desk-lamp/desk-lamp.fsm.ts)
- Conceptos relacionados: [Estados](/docs/states), [Etiquetas](/docs/tags),
  [Eventos y transiciones](/docs/transitions)
