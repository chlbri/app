---
title: 'sendTo'
summary: 'Envía un evento a un actor hijo desde dentro de una acción.'
group: action-helpers
order: 9
tags:
  - acciones
  - actores
  - hijos
---

## Qué hace

`sendTo` construye una acción que reenvía un evento a un actor hijo. Es un helper
currificado: la primera llamada recibe opcionalmente la máquina hija, y la segunda
recibe la función que produce `{ to, event }`.

```ts
machine.provideOptions(({ sendTo }) => ({
  actions: {
    notifyChild: sendTo()(({ context }) => ({
      to: 'worker',
      event: { type: 'PING', payload: context.id },
    })),
  },
}));
```

`to` es la clave del actor en el mapa `actors.children` del padre.

## Tipar el evento según el hijo

Pasa la máquina hija para comprobar el evento con el mapa de eventos del hijo:

```ts
machine.provideOptions(({ sendTo }) => ({
  actions: {
    nextStep: sendTo(childMachine)(() => ({ to: 'child', event: 'NEXT' })),
  },
}));
```

Con la máquina hija, `event` se restringe a los eventos que acepta el hijo, así que
una errata o un payload ausente es un error en tiempo de compilación.

## sendTo asíncrono

En una máquina async, la función puede devolver una promesa. Pasa `AsyncOptions` como
último parámetro de la segunda llamada para acotarla y recuperarte de un rechazo:

```ts
machine.provideOptions(({ action, sendTo }) => ({
  actions: {
    dispatch: sendTo()(
      async ({ context }) => ({
        to: 'worker',
        event: { type: 'PROCESS', payload: await prepare(context) },
      }),
      {
        max: 3_000,
        catch: error => action(() => console.error('Dispatch failed', error)),
      },
    ),
  },
}));
```

## Siguientes pasos

- [Services](/docs/services) — el runtime padre/hijo.
- [resend](/docs/resend) — reenviar a la máquina actual.
- [forceSend](/docs/force-send) — enviar independientemente del estado actual.
