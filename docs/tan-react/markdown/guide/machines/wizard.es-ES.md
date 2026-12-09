---
title: 'Asistente de formulario'
summary:
  'Un paso es un estado, la validación es una guarda y el envío solo existe en la
  revisión.'
group: machines
order: 18
machine: wizard
tags:
  - embudo
  - guardas
  - payloads
  - validación
---

## La idea

Un formulario de varios pasos es una máquina de estados escondida a la vista de
todos. Cada paso es un estado; los valores son contexto; avanzar es una transición
con guarda. La máquina no puede saltarse un paso porque `NEXT` se rechaza hasta que
el paso activo es válido, y `SUBMIT` solo se declara en `review`.

## Los estados

| Estado      | Significado                       | Qué puede ocurrir después                             |
| ----------- | --------------------------------- | ----------------------------------------------------- |
| `step1`     | Introducir el nombre.             | `SET_NAME`; `NEXT` si `nameValid` → `step2`           |
| `step2`     | Introducir el correo electrónico. | `SET_EMAIL`; `NEXT` si `emailValid` → `step3`; `BACK` |
| `step3`     | Elegir un rol.                    | `SET_ROLE`; `NEXT` si `roleValid` → `review`; `BACK`  |
| `review`    | Leer el resumen.                  | `SUBMIT` si `allValid` → `submitted`; `BACK`          |
| `submitted` | El perfil se ha enviado.          | `RESET` (raíz) → `step1`                              |

## Los eventos

| Evento      | Payload  | Significado                                  |
| ----------- | -------- | -------------------------------------------- |
| `SET_NAME`  | `string` | Actualizar el campo del nombre.              |
| `SET_EMAIL` | `string` | Actualizar el campo del correo electrónico.  |
| `SET_ROLE`  | `string` | Actualizar el campo del rol.                 |
| `NEXT`      | ninguno  | Avanzar si el paso activo es válido.         |
| `BACK`      | ninguno  | Retroceder un paso.                          |
| `SUBMIT`    | ninguno  | Enviar el perfil (solo en la revisión).      |
| `RESET`     | ninguno  | Borrar el formulario desde cualquier estado. |

## Flujo: paso 1

1. `SET_NAME` guarda el payload en `context.name`. No cambia el estado.
2. `NEXT` comprueba `nameValid`: `name.trim().length >= 2`.
3. Si pasa, la máquina entra en `step2`.

Si el nombre es demasiado corto, `NEXT` no tiene ningún candidato coincidente y se
ignora. El formulario permanece en `step1`; la interfaz puede mostrar la misma regla
como sugerencia.

## Flujo: paso 2

1. `SET_EMAIL` guarda el payload.
2. `NEXT` comprueba `emailValid` con una expresión regular.
3. Si pasa, la máquina entra en `step3`; `BACK` vuelve a `step1`.

Volver atrás no borra el campo. El contexto conserva los valores introducidos, así
que el visitante puede corregir un paso y continuar.

## Flujo: paso 3 y revisión

1. `SET_ROLE` guarda el rol elegido.
2. `NEXT` comprueba `roleValid` (`role !== ''`) y entra en `review`.
3. `review` es el único estado que declara `SUBMIT`.
4. `SUBMIT` vuelve a comprobar `allValid` y entra en `submitted`, ejecutando `stamp`
   para escribir el mensaje de envío.

La doble validación es deliberada: solo se puede llegar a `review` a través de las
tres guardas de paso, pero `SUBMIT` vuelve a comprobar todo el contexto. Una guarda
en la transición final hace que el invariante sea local y explícito.

## Flujo: retroceder y reiniciar

- `BACK` se declara en `step2`, `step3` y `review`, y cada uno apunta al estado
  anterior.
- `RESET` se declara en la raíz, así que funciona desde todos los estados, incluido
  `submitted`. Devuelve un contexto nuevo con los campos vacíos.

## Mecanismos de statechart

### Los pasos como estados

Cada paso es un estado porque cambia qué transiciones son legales. La página lee el
estado activo para decidir qué panel mostrar; no guarda un número `step` en el estado
local.

### La validación como guardas

`nameValid`, `emailValid`, `roleValid` y `allValid` son predicados puros. Son
reutilizables y testeables de forma aislada. La interfaz puede reflejarlos para
sugerencias en línea, pero la máquina los aplica cuando se envía `NEXT` o `SUBMIT`.

### Eventos con payload

`SET_NAME`, `SET_EMAIL` y `SET_ROLE` transportan cadenas. El mapa de acciones
restringe cada payload a su evento, así que no hace falta ninguna conversión de tipo.

### Un reinicio en la raíz

El `RESET` de la raíz da al formulario una única válvula de escape sin repetir la
transición en cinco estados. Es el mismo patrón que en las máquinas de proceso de
pago y de ticket de Kanban.

## Pruébalo en la página interactiva

- Pulsa `NEXT` con un nombre vacío: no avanza nada.
- Introduce un nombre válido y luego prueba un correo no válido: la máquina se queda
  en el paso 2.
- Avanza hasta la revisión y pulsa `SUBMIT` para ver el sello.
- Pulsa `BACK` desde la revisión y corrige un campo; los valores anteriores siguen
  ahí.

## Lee el código

- [Página interactiva](/machines/wizard)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/wizard/-machine.ts)
- Conceptos relacionados: [Guardas](/docs/guards),
  [Contexto y assign](/docs/context), [Eventos y transiciones](/docs/transitions)
