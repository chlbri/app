---
title: 'Recorridos por máquinas'
summary:
  'Una explicación profunda por cada máquina de ejemplo, agrupada por familia y
  vinculada con la página interactiva y el archivo fuente.'
group: machines
order: 0
tags:
  - ejemplos
  - galería
---

## Qué son estos recorridos

La [galería interactiva](/machines) contiene veinte máquinas, cada una ejecutándose
en su propia página con su propio intérprete. Estos recorridos explican el **porqué**
de cada una:

- la frase de dominio que codifica la máquina;
- el papel de cada estado;
- el payload y la intención de cada evento;
- los flujos que importan, paso a paso;
- los mecanismos de statechart que demuestra la máquina;
- qué probar en la página interactiva.

No son páginas de referencia de la API. Son guías de lectura para las configuraciones
de `packages/machines/src/machines/<slug>/<slug>.fsm.ts`.

## Cómo leer un recorrido

Cada página sigue la misma forma:

1. **La idea**: el invariante en un párrafo.
2. **Los estados**: una tabla de lo que significa cada estado y lo que puede ocurrir
   después.
3. **Los eventos**: las entradas tipadas que la página puede enviar.
4. **Los flujos**: las secuencias importantes, incluidos los caminos de fallo y
   cancelación.
5. **Los mecanismos de statechart**: por qué esta máquina está en la galería.
6. **Pruébalo**: las interacciones que hacen visible el comportamiento.
7. **Lee el código**: enlaces a la página interactiva y al archivo fuente.

Si estás aprendiendo la biblioteca, lee una máquina por concepto: el semáforo para
`after`, la máquina expendedora para las guardas de payload, la cafetera para la
jerarquía, el pomodoro para los estados gemelos.

## Movimiento e infraestructura

Cosas que se mueven. Su filosofía es el tiempo, la dirección y las precondiciones
físicas.

| Máquina                                        | Enseña                                                               | Página interactiva               |
| ---------------------------------------------- | -------------------------------------------------------------------- | -------------------------------- |
| [Semáforo](/docs/machines/traffic-light)       | Ciclo temporizado, etiquetas, rama de emergencia                     | [Abrir](/machines/traffic-light) |
| [Ascensor](/docs/machines/elevator)            | La dirección como estado, el cambio de destino, la llegada retardada | [Abrir](/machines/elevator)      |
| [Puerta de garaje](/docs/machines/garage-door) | La inversión a mitad de recorrido, los comandos idempotentes         | [Abrir](/machines/garage-door)   |
| [Lanzamiento de cohete](/docs/machines/rocket) | Actividades, cuenta atrás, preparación con guardas                   | [Abrir](/machines/rocket)        |

## Comercio

Cosas que comercian. Cada paso tiene un precio, una guarda y un recibo.

| Máquina                                         | Enseña                                                     | Página interactiva          |
| ----------------------------------------------- | ---------------------------------------------------------- | --------------------------- |
| [Máquina expendedora](/docs/machines/vending)   | Contexto de crédito, guardas de payload, entrega retardada | [Abrir](/machines/vending)  |
| [Cajero automático](/docs/machines/atm)         | Candidatos de PIN ordenados, guarda de saldo, dispensación | [Abrir](/machines/atm)      |
| [Proceso de pago](/docs/machines/checkout)      | Embudo, pasos con guardas, carrera de procesamiento        | [Abrir](/machines/checkout) |
| [Cumplimiento de pedidos](/docs/machines/order) | Pipeline, progresión automática, retrocesos                | [Abrir](/machines/order)    |

## Hogar y hardware

Electrodomésticos y habitaciones. Lo interesante es la secuencia segura que hay
debajo.

| Máquina                                           | Enseña                                                         | Página interactiva            |
| ------------------------------------------------- | -------------------------------------------------------------- | ----------------------------- |
| [Cafetera](/docs/machines/coffee)                 | Recorrido de preparación compuesto, cancelación desde el padre | [Abrir](/machines/coffee)     |
| [Termostato](/docs/machines/thermostat)           | Dos temperaturas, calefacción/refrigeración explícitas         | [Abrir](/machines/thermostat) |
| [Cerradura de puerta](/docs/machines/door-lock)   | Búfer del teclado, guardas de payload, bloqueo                 | [Abrir](/machines/door-lock)  |
| [Lavadora](/docs/machines/washing)                | Programa lineal, guarda de puerta                              | [Abrir](/machines/washing)    |
| [Lámpara de escritorio](/docs/machines/desk-lamp) | Un ciclo de cinco estados                                      | [Abrir](/machines/desk-lamp)  |

## Software

Sesiones, sockets, reproductores y formularios. La máquina es el protocolo.

| Máquina                                               | Enseña                                                               | Página interactiva              |
| ----------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------- |
| [Autenticación](/docs/machines/auth)                  | La red como fuente de eventos, presupuesto de reintentos con guardas | [Abrir](/machines/auth)         |
| [Reproductor multimedia](/docs/machines/media-player) | Estados de transporte, retardos dinámicos, estado gemelo             | [Abrir](/machines/media-player) |
| [Handshake de red](/docs/machines/network)            | Carrera de timeout, cancelación, reintentos                          | [Abrir](/machines/network)      |
| [Asistente de formulario](/docs/machines/wizard)      | Pasos como estados, validación como guardas                          | [Abrir](/machines/wizard)       |
| [Ticket de Kanban](/docs/machines/kanban)             | Mapa de flujo de trabajo, puerta de revisión, rama bloqueante        | [Abrir](/machines/kanban)       |

## Tiempo y juego

Temporizadores y personajes. El comportamiento tiene ritmo, resistencia y
consecuencias.

| Máquina                                        | Enseña                                                     | Página interactiva           |
| ---------------------------------------------- | ---------------------------------------------------------- | ---------------------------- |
| [Pomodoro](/docs/machines/pomodoro)            | Cuenta atrás de estados gemelos, `always`, estado de pausa | [Abrir](/machines/pomodoro)  |
| [Personaje de juego](/docs/machines/character) | Jerarquía, `HIT` heredado, acciones de entrada             | [Abrir](/machines/character) |

## Mecanismos transversales

| Mecanismo                  | Recorridos                                                             | Capítulo conceptual                         |
| -------------------------- | ---------------------------------------------------------------------- | ------------------------------------------- |
| Transiciones retardadas    | Semáforo, ascensor, proceso de pago, red                               | [`after`](/docs/time)                       |
| Estabilización sin eventos | Pomodoro, reproductor multimedia                                       | [`always`](/docs/time)                      |
| Candidatos con guardas     | Cajero automático, cerradura de puerta, proceso de pago                | [Guardas](/docs/guards)                     |
| Estados compuestos         | Cafetera, personaje de juego                                           | [Jerarquía](/docs/hierarchy)                |
| Eventos con payload        | Máquina expendedora, cajero automático, cerradura de puerta, asistente | [Contexto y assign](/docs/context)          |
| Transiciones en la raíz    | Proceso de pago, pedido, asistente, kanban, reproductor multimedia     | [Eventos y transiciones](/docs/transitions) |
| Actividades                | Cohete                                                                 | [Tiempo: `after` y `always`](/docs/time)    |

## Más allá de la galería

La [sección roadmap](/#roadmap) de la página de inicio representa el pipeline de
creación en sí mismo como una máquina animada. Es un buen complemento de estos
recorridos: las máquinas de aquí modelan dominios, mientras que la roadmap modela el
propio flujo de build de la biblioteca.
