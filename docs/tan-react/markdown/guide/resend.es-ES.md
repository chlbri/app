---
title: 'resend'
summary: 'Reenvía un evento a esta máquina cuando no está bloqueada.'
group: action-helpers
order: 10
tags:
  - acciones
  - eventos
  - máquina actual
---

## Qué hace

`resend(event)` construye una acción que reenvía un evento a la máquina actual. A
diferencia de [`forceSend`](/docs/force-send), respeta el estado bloqueado de la
máquina: cuando el servicio está detenido o no puede procesar eventos, el reenvío se
ignora.

```ts
machine.provideOptions(({ resend }) => ({
  actions: { retryFetch: resend('FETCH') },
}));
```

El argumento es el mismo que pasarías a `send`: una cadena de evento o un objeto
`{ type, payload }`.

## Cuándo usarlo

Usa `resend` cuando una acción necesita alimentar la máquina con otro evento y deben
aplicarse las reglas de envío normales. Un caso habitual es una ruta de reintento que
solo tiene sentido mientras el servicio está en ejecución.

Para un envío incondicional — por ejemplo, una acción de depuración que debe
ejecutarse incluso desde un servicio detenido —, usa [`forceSend`](/docs/force-send)
en su lugar.

## Cuidado con los bucles

Una acción `resend` que reacciona al evento que reenvía puede entrar en bucle:

```ts
// Do not do this: the action resends the event that triggers it.
on: {
  TICK: { actions: 'resendTick' },
}
```

Mantén el evento reenviado distinto del evento desencadenante, o añade una guarda a
la transición para que el bucle termine.

## Siguientes pasos

- [forceSend](/docs/force-send) — enviar independientemente del estado.
- [sendTo](/docs/send-to) — enviar a un actor hijo.
- [Eventos y transiciones](/docs/transitions) — el modelo de eventos.
