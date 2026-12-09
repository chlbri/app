---
title: 'Autenticación'
summary:
  'La red es una fuente de eventos: iniciar sesión espera un éxito o un fallo, y
  reintentar es un bucle con guardas y un presupuesto.'
group: machines
order: 8
machine: auth
tags:
  - red
  - reintentos
  - payloads
  - guardas
---

## La idea

Un flujo de autenticación se modela a menudo con un booleano `loading` y un objeto
`user`. Eso deja sin respuesta la pregunta interesante: ¿qué ocurre si el usuario
vuelve a hacer clic en «login» mientras la primera petición está en curso? ¿O después
de que falle? ¿O cuando se agota el presupuesto de reintentos?

Esta máquina responde a esas preguntas con estados:

- `signingIn` es un estado que espera exactamente uno de `SUCCESS` o `FAILURE`;
- `error` es un estado con un bucle de reintentos con guardas;
- `signedIn` es un estado con una transición de cierre de sesión.

La red es una fuente de eventos, no un indicador.

## Los estados

| Estado      | Significado                   | Qué puede ocurrir después                             |
| ----------- | ----------------------------- | ----------------------------------------------------- |
| `signedOut` | Anónimo.                      | `LOGIN` → `signingIn`                                 |
| `signingIn` | Hay una petición en curso.    | `SUCCESS` → `signedIn`; `FAILURE` → `error`; `CANCEL` |
| `signedIn`  | Existe un token de sesión.    | `LOGOUT` → `signedOut`                                |
| `error`     | El último intento ha fallado. | `RETRY`; `CANCEL` → `signedOut`                       |

## Los eventos

| Evento    | Payload  | Significado                                   |
| --------- | -------- | --------------------------------------------- |
| `LOGIN`   | `string` | Iniciar una sesión con un correo electrónico. |
| `SUCCESS` | ninguno  | La red ha aceptado las credenciales.          |
| `FAILURE` | ninguno  | La red ha rechazado las credenciales.         |
| `RETRY`   | ninguno  | Reintentar si el presupuesto lo permite.      |
| `CANCEL`  | ninguno  | Abortar el intento actual.                    |
| `LOGOUT`  | ninguno  | Finalizar la sesión.                          |

## Flujo: iniciar sesión

1. `signedOut` recibe `LOGIN` con un correo electrónico. `setEmail` lo guarda.
2. La máquina entra en `signingIn`.
3. Si llega `SUCCESS`, `welcome` reinicia `attempts` y escribe un mensaje de sesión,
   y luego entra en `signedIn`.
4. Si llega `FAILURE`, `fail` incrementa `attempts` y entra en `error`.
5. Si llega `CANCEL`, la máquina vuelve a `signedOut` y escribe un mensaje.

Mientras la máquina está en `signingIn`, `LOGIN` no está declarado. Un segundo clic
en login se ignora en lugar de iniciar una segunda petición.

## Flujo: el presupuesto de reintentos

`error` declara `RETRY` como dos candidatos:

```ts
RETRY: [
  { guards: 'canRetry', target: '/signingIn', actions: 'retry' },
  { actions: 'exhausted' },
];
```

`canRetry` exige `attempts > 0 && attempts < 3`. La secuencia es:

1. Fallo 1 → `attempts: 1`; reintento permitido.
2. Fallo 2 → `attempts: 2`; reintento permitido.
3. Fallo 3 → `attempts: 3`; la guarda falla, se ejecuta el fallback y la máquina
   permanece en `error` con un mensaje de «agotado».

El fallback no tiene destino, así que el agotamiento no mueve la máquina. Sigue en
`error`; solo `CANCEL` (o un nuevo flujo de inicio de sesión) puede sacarla. Es una
decisión deliberada: la interfaz puede mostrar que el presupuesto se ha agotado.

## Flujo: cerrar sesión

`LOGOUT` solo lo declara `signedIn`. Tiene como destino `signedOut` y ejecuta
`reset`, que borra `attempts` y escribe un mensaje de cierre de sesión. `email` se
conserva en el contexto para que el formulario pueda prerrellenarlo; el token de
sesión no forma parte del contexto público de esta demo.

## Mecanismos de statechart

### La red es una fuente de eventos

La máquina nunca espera dentro de una acción. Entra en `signingIn` y deja que el
mundo exterior envíe `SUCCESS` o `FAILURE`. Esto mantiene inspeccionable el grafo de
transiciones y hace que ambos desenlaces sean de primera clase.

### Evento con payload

`LOGIN` transporta el correo electrónico como payload de tipo cadena:

```ts
eventsMap: type({ LOGIN: 'string' })
actions: {
  setEmail: assign('email', { LOGIN: ({ payload }) => payload }),
}
```

El mismo patrón funciona para un token o un id de usuario: tipa el payload una vez y
cada callback lo ve.

### Bucle de reintentos con guardas

El bucle de reintentos no es un `while` dentro de una acción. Es una transición de
`error` de vuelta a `signingIn`, protegida por el contador de intentos. La máquina
mantiene el control de la política, y una prueba puede reproducir la secuencia exacta
de tres fallos.

### Un presupuesto finito

El contador `attempts` es contexto porque no describe un comportamiento distinto;
alimenta a la guarda. La distinción de comportamiento es `error` frente a `signedIn`,
que son estados.

## Pruébalo en la página interactiva

- Inicia sesión con cualquier correo electrónico y luego envía `SUCCESS` para llegar
  al estado autenticado.
- Envía `FAILURE` tres veces y observa cómo se agota el presupuesto de reintentos.
- Pulsa `CANCEL` durante `signingIn` o tras el agotamiento para volver a `signedOut`.
- Mientras inicias sesión, intenta iniciarla de nuevo: el evento no está declarado,
  así que no ocurre nada.

## Lee el código

- [Página interactiva](/machines/auth)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/auth/-machine.ts)
- Conceptos relacionados: [Guardas](/docs/guards), [Servicios](/docs/services),
  [El flujo de eventos](/docs/flow-event)
