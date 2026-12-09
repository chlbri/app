---
title: 'Ticket de kanban'
summary:
  'El tablero es el mapa de transiciones: una tarjeta ocupa cada columna en orden y
  la revisión es un paso obligatorio.'
group: machines
order: 20
machine: kanban
tags:
  - flujo de trabajo
  - ramificación
  - guardas
  - transiciones-raíz
---

## La idea

Un tablero kanban parece un conjunto de columnas, pero en realidad es un mapa de
transiciones. Una tarjeta no puede saltar del backlog a «terminado»; debe pasar por
«en curso» y «revisión». El bloqueo es una rama que solo vuelve a «en curso».

La máquina modela un ticket, no el tablero completo. Eso basta para hacer cumplir el
flujo de trabajo.

## Los estados

| Estado       | Significado                    | Qué puede pasar después                     |
| ------------ | ------------------------------ | ------------------------------------------- |
| `backlog`    | El ticket existe, sin empezar. | `START` → `inProgress`                      |
| `inProgress` | El trabajo está en curso.      | `BLOCK` → `blocked`; `REVIEW` → `inReview`  |
| `blocked`    | En espera de una dependencia.  | `UNBLOCK` → `inProgress`                    |
| `inReview`   | En espera de aprobación.       | `APPROVE` → `done`; `REOPEN` → `inProgress` |
| `done`       | Columna terminal.              | `REOPEN` → `inReview`                       |

## Los eventos

| Evento    | Significado                                   |
| --------- | --------------------------------------------- |
| `START`   | Llevar el ticket a la columna en curso.       |
| `BLOCK`   | Marcar el ticket como bloqueado.              |
| `UNBLOCK` | Quitar el bloqueo y volver a «en curso».      |
| `REVIEW`  | Solicitar una revisión.                       |
| `APPROVE` | Aprobar el ticket y pasarlo a «terminado».    |
| `REOPEN`  | Devolver el ticket a «en curso» o «revisión». |
| `RESET`   | Volver al backlog desde cualquier estado.     |

## Flujo: el camino feliz

1. `backlog` recibe `START` y entra en `inProgress`.
2. `inProgress` recibe `REVIEW` y entra en `inReview`.
3. `inReview` recibe `APPROVE` y entra en `done`.

No existe ninguna transición `backlog → done`. Una tarjeta no puede saltarse el
estado en curso ni la revisión, porque la configuración no declara ese atajo.

## Flujo: el bloqueo

- `inProgress` recibe `BLOCK` y entra en `blocked`.
- `blocked` solo declara `UNBLOCK`, que vuelve a `inProgress`.
- `blocked` no declara `REVIEW` ni `APPROVE`. Un ticket bloqueado no puede revisarse;
  primero hay que quitar el bloqueo.

Es una regla estructural, no una convención de la interfaz.

## Flujo: revisión y reapertura

- `inReview` recibe `APPROVE` → `done`; `REOPEN` → `inProgress`.
- `done` recibe `REOPEN` → `inReview`, no `backlog`. Reabrir un ticket terminado
  vuelve a la revisión, preservando el trabajo realizado.
- `RESET` está declarado en la raíz y vuelve a `backlog` desde cualquier estado,
  limpiando el contador de movimientos.

Los dos caminos de reapertura son distintos a propósito: un rechazo en revisión
vuelve a «en curso», mientras que un ticket terminado vuelve a revisión.

## Mecanismos de statechart

### Las columnas como estados

Cada columna es un estado; cada arrastre permitido es una transición. La interfaz del
tablero puede generarse a partir de los nombres de estado, y la máquina aplica el
mismo mapa tanto al arrastrar y soltar como a las acciones de teclado.

### La ramificación

`inProgress` tiene dos ramas de salida: `BLOCK` y `REVIEW`. La rama la elige el
evento, no un condicional dentro de una acción. Cada rama tiene su propio camino de
vuelta.

### La revisión como paso obligatorio

`APPROVE` solo está declarado en `inReview`. No se puede llegar a `done` desde
`inProgress` aunque la interfaz envíe `APPROVE`: el evento no está declarado allí,
así que se ignora.

### Un reinicio en la raíz

`RESET` vuelve a `backlog` y limpia el contador de movimientos. Es una comodidad de
la demostración y una forma limpia de empezar un ticket nuevo sin recrear el
servicio.

## Pruébalo en la página interactiva

- Inicia el ticket, bloquéalo y luego intenta revisarlo: `REVIEW` no está declarado
  mientras está bloqueado.
- Desbloquea, solicita revisión y aprueba para llegar a «terminado».
- Reabre un ticket terminado y comprueba que vuelve a revisión, no al backlog.
- Pulsa `RESET` desde cualquier columna para empezar de nuevo.

## Lee el código

- [Página interactiva](/machines/kanban)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/kanban/-machine.ts)
- Conceptos relacionados: [Estados](/docs/states),
  [Eventos y transiciones](/docs/transitions),
  [Jerarquía y estados anidados](/docs/hierarchy)
