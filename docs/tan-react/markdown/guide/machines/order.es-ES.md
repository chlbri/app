---
title: 'Cumplimiento de pedidos'
summary:
  'El progreso es una cadena de estados: cada paso del almacén solo existe después
  del anterior, y el tiempo también puede hacerlo avanzar.'
group: machines
order: 13
machine: order
tags:
  - pipeline
  - after
  - contexto
---

## La idea

El cumplimiento de un pedido es un pipeline, y un pipeline es una cadena de estados.
Un paquete no puede enviarse antes de embalarse, ni embalarse antes de prepararse. La
máquina convierte cada paso en un estado con exactamente dos formas de avanzar: un
`ADVANCE` manual y una transición retrasada automática.

No hay un `progress: number` que pueda contradecir la línea de embalaje. El estado es
el progreso.

## Los estados

| Estado      | Significado                                  | Qué puede ocurrir después                        |
| ----------- | -------------------------------------------- | ------------------------------------------------ |
| `placed`    | El pedido existe; esperando a un preparador. | `after PICK` → `picking`; `ADVANCE` → `picking`  |
| `picking`   | Un preparador recoge el artículo.            | `after PACK` → `packed`; `ADVANCE`; `BACK`       |
| `packed`    | El artículo está embalado y etiquetado.      | `after SHIP` → `shipped`; `ADVANCE`; `BACK`      |
| `shipped`   | Entregado al transportista.                  | `after DELIVER` → `delivered`; `ADVANCE`; `BACK` |
| `delivered` | Estado terminal.                             | `RETURN` → `placed`                              |

## Los eventos

| Evento    | Significado                                    |
| --------- | ---------------------------------------------- |
| `ADVANCE` | Pasar al siguiente paso de inmediato.          |
| `BACK`    | Retroceder un paso para un control de calidad. |
| `RETURN`  | Iniciar un nuevo pedido tras la entrega.       |
| `RESET`   | Volver a `placed` desde cualquier estado.      |

## Flujo: el pipeline automático

1. `placed` arma `PICK` (1,2 s). Cuando se dispara, `pick` incrementa `moves` y entra
   en `picking`.
2. `picking` arma `PACK` (1,7 s) → `packed`.
3. `packed` arma `SHIP` (2 s) → `shipped`.
4. `shipped` arma `DELIVER` (2,4 s) → `delivered`.

Si nadie pulsa nada, el pedido sigue recorriendo el almacén. Los temporizadores
pertenecen a los estados y cada uno se cancela cuando se abandona su estado.

## Flujo: progresión manual

`ADVANCE` apunta al mismo estado siguiente que la transición retrasada y ejecuta la
misma acción. Es un atajo de demostración, no una segunda ruta con semántica
distinta. Como el destino es el mismo, el temporizador anterior se cancela y el
estado siguiente arma el suyo.

`BACK` se declara desde `picking`, `packed` y `shipped`, y retrocede exactamente un
paso. `placed` y `delivered` no lo declaran; la cadena tiene un inicio y un final
claros.

## Flujo: entrega y nuevo pedido

1. `delivered` lleva la etiqueta `done`. No tiene ninguna transición automática de
   salida.
2. `RETURN` apunta a `placed`, ejecuta `returned` y reinicia `moves` a 0.
3. `RESET` se declara en la raíz, así que puede volver a `placed` desde cualquier
   estado y borrar el contador de movimientos.

Las dos transiciones expresan intenciones distintas: `RETURN` cierra un pedido
completado, `RESET` cancela el actual.

## Mecanismos de los statecharts

### Estados de pipeline

Cada fase del almacén es un estado con su propio temporizador, acción y etiquetas
(`warehouse`, `transit`, `waiting`, `busy`, `done`). La secuencia se ve en la
configuración sin necesidad de un diagrama de flujo.

### El tiempo y la intención comparten destino

La transición automática y el `ADVANCE` manual apuntan ambos al estado siguiente. Es
un patrón útil: la máquina define el siguiente paso una sola vez y dos disparadores
pueden alcanzarlo. El comportamiento de entrada y del temporizador del estado de
destino es idéntico en ambos casos.

### Contexto para las métricas

`moves` cuenta cada transición (incluidos los retrocesos) y `orderId` identifica el
pedido. Ninguno cambia qué estados son legales, así que ambos son contexto.

### Un reinicio en la raíz

`RESET` se declara en la raíz porque se aplica a todo el pipeline. Es la salida de
emergencia para un pedido cancelado o de prueba.

## Pruébalo en la página interactiva

- Deja que el pedido se ejecute automáticamente y observa cómo cada fase avanza tras
  su retraso.
- Pulsa `ADVANCE` para saltarte un retraso; la siguiente fase arma su propio
  temporizador.
- Pulsa `BACK` para retroceder un paso y después vuelve a avanzar.
- Tras la entrega, pulsa `RETURN` para iniciar un pedido nuevo con `moves`
  reiniciado.

## Lee el código

- [Página interactiva](/machines/order)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/order/-machine.ts)
- Conceptos relacionados: [`after`](/docs/time), [Estados](/docs/states),
  [El flujo del temporizador](/docs/flow-time)
