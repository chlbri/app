---
title: 'Cajero automático'
summary:
  'Una puerta de seguridad construida con candidatos de PIN ordenados, una guarda de
  saldo y una dispensación retardada.'
group: machines
order: 4
machine: atm
tags:
  - payload-guards
  - seguridad
  - after
---

## La idea

Una sesión de cajero automático tiene tres ideas distintas que no deben confundirse:

- **La autenticación es una puerta.** Se inserta una tarjeta, se comprueba un PIN y
  tres intentos incorrectos bloquean la sesión.
- **El dinero es contexto.** El saldo es un número; no crea un nuevo estado.
- **La dispensación lleva tiempo.** El efectivo no aparece al instante, así que es un
  estado.

Esta máquina es un buen estudio sobre el orden de las guardas. El mismo evento `PIN`
tiene tres candidatos, y su orden es la política de seguridad.

## Los estados

| Estado           | Significado                                                      | Qué puede ocurrir después               |
| ---------------- | ---------------------------------------------------------------- | --------------------------------------- |
| `idle`           | Esperando una tarjeta.                                           | `INSERT_CARD` → `authenticating`        |
| `authenticating` | Hay una tarjeta en la ranura; se espera la introducción del PIN. | Candidatos `PIN`; `CANCEL` → `idle`     |
| `menu`           | Autenticado; operaciones disponibles.                            | `WITHDRAW`; `DEPOSIT`; `EJECT` → `idle` |
| `dispensing`     | Se está preparando el efectivo.                                  | `after DISPENSE` → `menu`               |
| `locked`         | Tres PIN incorrectos; la tarjeta es retenida.                    | `EJECT` / `RESET` → `idle`              |

## Los eventos

| Evento        | Payload  | Significado                                     |
| ------------- | -------- | ----------------------------------------------- |
| `INSERT_CARD` | ninguno  | Iniciar una sesión.                             |
| `PIN`         | `number` | Enviar un código PIN.                           |
| `WITHDRAW`    | `number` | Solicitar un importe.                           |
| `DEPOSIT`     | `number` | Añadir un importe al saldo.                     |
| `CANCEL`      | ninguno  | Abortar la autenticación y expulsar la tarjeta. |
| `EJECT`       | ninguno  | Finalizar la sesión.                            |
| `RESET`       | ninguno  | Restablecer un terminal bloqueado.              |

## Los candidatos de PIN

Este es el corazón de la máquina:

```ts
PIN: [
  { guards: 'pinOk', target: '/menu', actions: 'acceptPin' },
  { guards: 'willLock', target: '/locked', actions: 'lockCard' },
  { target: '/authenticating', actions: 'rejectPin' },
];
```

El orden implementa la política:

1. **Primero el PIN correcto.** `pinOk` compara el payload con `1984`. Un código
   correcto abre el menú incluso en el tercer intento.
2. **El bloqueo después.** `willLock` comprueba `context.attempts >= 2`. Como
   `attempts` cuenta los fallos anteriores, el tercer envío incorrecto llega a este
   candidato.
3. **El fallback de rechazo.** Cualquier otro PIN incorrecto permanece en
   `authenticating` y ejecuta `rejectPin`, que incrementa `attempts` y escribe el
   mensaje de intentos restantes.

Si el fallback se colocara antes de `willLock`, el bloqueo nunca podría ocurrir. Si
`pinOk` se colocara después de `willLock`, un tercer PIN correcto bloquearía la
tarjeta. El orden del array es la política.

## Flujo: una sesión

1. `idle` recibe `INSERT_CARD` y entra en `authenticating` con `attempts: 0`.
2. Un PIN correcto entra en `menu`.
3. `WITHDRAW` comprueba `payload > 0 && payload <= balance`.
4. Si tiene éxito, `stageWithdrawal` guarda el importe y la máquina entra en
   `dispensing`.
5. Tras 1,1 segundos, `dispense` resta el importe, lo borra, escribe un mensaje y
   vuelve a `menu`.
6. `EJECT` finaliza la sesión y reinicia el contador de intentos.

## Flujo: un retiro rechazado

1. `WITHDRAW` no pasa `canWithdraw`.
2. El fallback sin guarda mantiene la máquina en `menu` y ejecuta `insufficient`.
3. El saldo no se modifica. La página puede mostrar el mensaje y dejar que el
   visitante pruebe otro importe.

Un fallback sin destino es una transición interna: actualiza el contexto sin salir
del menú.

## Flujo: los depósitos

`DEPOSIT` no tiene destino y tiene dos acciones:

```ts
DEPOSIT: { actions: ['depositBalance', 'depositMessage'] },
```

La primera acción añade el payload al saldo; la segunda escribe un mensaje usando el
mismo payload. Ambas se ejecutan en orden. La sesión permanece en `menu`.

## Mecanismos de statechart

### La seguridad es estructural

El estado `locked` no tiene ninguna transición `PIN`. Una vez retenida la tarjeta,
enviar otro PIN no es ilegal en el sentido de lanzar un error: simplemente no está
declarado, así que se ignora. Solo `EJECT` o `RESET` pueden salir de `locked`.

### Guardas de payload

`pinOk` y `canWithdraw` están indexadas por evento, por lo que sus payloads están
tipados. La guarda lee el payload, no un indicador escrito antes por otra acción. No
hay un booleano `isPinCorrect` que pueda quedar obsoleto.

### Una dispensación retardada

`dispensing` posee `after: { DISPENSE: ... }`. El importe se guarda en el contexto
antes de entrar en el estado y la acción retardada lo borra. Salir del estado
cancelaría el temporizador; nada más puede salir de él.

### El contexto como libro mayor

`attempts`, `balance` y `amount` son contexto. No crean estados, pero impulsan las
guardas y los mensajes. El mismo estado `menu` puede representar muchos saldos y
muchas operaciones pendientes.

## Pruébalo en la página interactiva

- Introduce el PIN correcto (`1984`) y retira un importe dentro del saldo.
- Prueba un importe mayor que el saldo: el menú sigue activo y el mensaje explica por
  qué.
- Introduce un PIN incorrecto tres veces: el tercero bloquea la tarjeta.
- Deposita dinero y observa cómo se actualiza el saldo sin salir del menú.

## Lee el código

- [Página interactiva](/machines/atm)
- [Código fuente de la máquina](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/atm/-machine.ts)
- Conceptos relacionados: [Guardas](/docs/guards),
  [Contexto y assign](/docs/context), [Servicios](/docs/services)
