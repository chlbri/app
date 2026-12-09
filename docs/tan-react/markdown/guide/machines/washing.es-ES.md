---
title: 'Lavadora'
summary:
  'Un programa es una secuencia lineal, y la guarda de la puerta convierte una
  precondición booleana en una regla estructural.'
group: machines
order: 17
machine: washing
tags:
  - secuencia
  - guardas
  - after
---

## La idea

Un ciclo de lavado es un programa: lavar, aclarar, centrifugar. El tambor no puede
aclarar antes de haber lavado, y no puede empezar con la puerta abierta. La primera
regla la expresan los estados; la segunda, una guarda en la única transición que
entra en la secuencia.

La puerta en sí es un booleano del contexto, porque solo condiciona el inicio. No
crea un comportamiento de lavado distinto, así que no necesita ser un estado.

## Los estados

| Estado     | Significado                      | Qué puede ocurrir después                                          |
| ---------- | -------------------------------- | ------------------------------------------------------------------ |
| `idle`     | Listo, sin funcionar.            | `START` si la puerta está cerrada; `TOGGLE_DOOR`                   |
| `washing`  | La fase de lavado (2 s).         | `after WASH` → `rinsing`; `STOP` → `idle`                          |
| `rinsing`  | La fase de aclarado (1,5 s).     | `after RINSE` → `spinning`; `STOP` → `idle`                        |
| `spinning` | La fase de centrifugado (1,8 s). | `after SPIN` → `done`; `STOP` → `idle`                             |
| `done`     | Ciclo completado.                | `START` de nuevo si la puerta está cerrada; `TOGGLE_DOOR`; `RESET` |

## Los eventos

| Evento        | Significado                                              |
| ------------- | -------------------------------------------------------- |
| `START`       | Iniciar un programa de lavado si la puerta está cerrada. |
| `STOP`        | Abortar la fase actual y volver al reposo.               |
| `TOGGLE_DOOR` | Abrir o cerrar la puerta (solo en reposo o al terminar). |
| `RESET`       | Borrar el programa y volver al reposo.                   |

## Flujo: iniciar un ciclo

1. `idle` recibe `START`.
2. El primer candidato exige `doorClosed` (`!context.doorOpen`).
3. Si pasa, `start` establece el programa, fuerza el cierre de la puerta y entra en
   `washing`.
4. `washing` arma `WASH` (2 s).
5. `after WASH` ejecuta `rinse` y entra en `rinsing`; `after RINSE` ejecuta `spin` y
   entra en `spinning`; `after SPIN` ejecuta `finish`, incrementa `cycles` y entra en
   `done`.

La secuencia es lineal. No hay ninguna transición de `washing` a `spinning`, porque
la configuración no declara ninguna.

## Flujo: iniciar con la puerta abierta

Los candidatos de `START` son:

```ts
START: [
  { guards: 'doorClosed', target: '/washing', actions: 'start' },
  { actions: 'doorBlocked' },
];
```

Si la guarda falla, el fallback permanece en `idle` y escribe un mensaje. La máquina
no entra en `washing` para descubrir después la puerta; la precondición se comprueba
antes de que cambie el estado.

## Flujo: detener

`STOP` lo declaran `washing`, `rinsing` y `spinning`, y siempre apunta a `idle`.
Salir de la fase cancela su temporizador pendiente. El tambor no termina la fase
actual en segundo plano.

## Flujo: la puerta y el reinicio

- `TOGGLE_DOOR` solo se declara en `idle` y `done`. Mientras el tambor funciona, el
  evento no está declarado, así que la puerta no puede abrirse a mitad del ciclo.
- `TOGGLE_DOOR` invierte `doorOpen` y escribe un mensaje basado en el valor anterior.
- `RESET` se declara en `done`; vuelve a `idle` y borra el programa y la bandera de
  la puerta.

## Mecanismos de statechart

### Una secuencia lineal

Las tres fases son hermanas en una cadena, y cada una posee una transición retardada
a la siguiente. La cadena es visible en la configuración y resulta imposible
recorrerla en desorden.

### Una guarda en el evento de entrada

`doorClosed` es un predicado puro sobre el contexto. Convierte una precondición de
hardware en una regla de transición. La página también puede desactivar el botón de
inicio, pero la guarda es la autoridad.

### Un booleano que no crea estados

`doorOpen` es contexto porque la distinción abierta/cerrada solo condiciona `START` y
`TOGGLE_DOOR`. Modelar idle/abierta, idle/cerrada, washing/abierta, washing/cerrada,
etc. multiplicaría el grafo sin añadir comportamiento.

### Etiquetas para las fases

`idle`, `door`, `busy`, `washing`, `rinsing`, `spinning` y `done` permiten que la
página estilice el tambor y la puerta sin enumerar cada estado en cada selector.

## Pruébalo en la página interactiva

- Abre la puerta y pulsa `START`: la máquina se niega y muestra el mensaje.
- Cierra la puerta, inicia un ciclo y observa lavado → aclarado → centrifugado →
  terminado.
- Pulsa `STOP` a mitad del ciclo: el tambor vuelve al reposo y el temporizador
  pendiente se cancela.
- Intenta abrir la puerta mientras el tambor funciona: `TOGGLE_DOOR` no está
  declarado, así que el evento se ignora.

## Lee el código

- [Página interactiva](/machines/washing)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/washing/-machine.ts)
- Conceptos relacionados: [Guardas](/docs/guards), [`after`](/docs/time),
  [Estados](/docs/states)
