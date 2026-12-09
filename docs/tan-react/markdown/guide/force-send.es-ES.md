---
title: 'forceSend'
summary: 'Reenvía un evento a esta máquina independientemente de su estado actual.'
group: action-helpers
order: 11
tags:
  - acciones
  - eventos
  - propio
---

## Qué hace

`forceSend(event)` construye una acción que reenvía un evento a la máquina actual,
incluso cuando el servicio está detenido o bloqueado. Omite las comprobaciones que
[`resend`](/docs/resend) respeta.

```ts
machine.provideOptions(({ forceSend }) => ({
  actions: { alwaysIncrement: forceSend('INCREMENT') },
}));
```

El argumento es el mismo que pasaría a `send`: una cadena de evento o un objeto
`{ type, payload }`.

## Cuándo usarlo

`forceSend` está pensado para casos en los que la acción debe alimentar la máquina
sin condiciones: iniciar un evento interno desde una acción de entrada, o una acción
de depuración que debe ejecutarse incluso desde un servicio detenido.

Prefiera [`resend`](/docs/resend) en el código habitual. La comprobación del estado
bloqueado es una propiedad de seguridad útil.

## Cuidado con los bucles

Una acción `forceSend` que reacciona al evento que envía puede entrar en un bucle
infinito:

```ts
// Do not do this: the action sends the event that triggers it.
on: {
  TICK: { actions: 'forceTick' },
}
```

Envíe otro evento o añada una guarda que termine deteniendo el ciclo.

## Siguientes pasos

- [resend](/docs/resend) — enviar solo cuando la máquina no está bloqueada.
- [sendTo](/docs/send-to) — enviar a un actor hijo.
- [Eventos y transiciones](/docs/transitions) — el modelo de eventos.
