---
title: 'action'
summary: 'Ejecuta un efecto secundario sin tocar el contexto.'
group: action-helpers
order: 2
tags:
  - acciones
  - efectos
---

## Qué hace

`action` envuelve un efecto secundario como una acción de la máquina. No devuelve
ninguna actualización del contexto: la función se ejecuta y los datos de la máquina
quedan exactamente como estaban.

Como cada helper, proviene del callback de opciones:

```ts
machine.provideOptions(({ action }) => ({
  actions: {
    logTransition: action(({ event }) => {
      console.log('Event received:', event.type);
    }),
  },
}));
```

Use `action` para logs, analítica, métricas, notificar a un hijo o llamar a un
cliente inyectado. Si el efecto debe cambiar una decisión futura, actualice el
contexto con [`assign`](/docs/assign) en su lugar.

## Mapas indexados por evento

La función puede ser un mapa indexado por tipo de evento, lo que restringe el
payload:

```ts
machine.provideOptions(({ action }) => ({
  actions: {
    report: action({
      SUBMIT: ({ payload }) => sendToAnalytics('submit', payload),
      CANCEL: () => sendToAnalytics('cancel'),
      else: ({ event }) => sendToAnalytics('other', event.type),
    }),
  },
}));
```

## Efectos secundarios asíncronos

En una máquina asíncrona, el manejador puede ser asíncrono. Pase el objeto
`AsyncOptions` opcional cuando el efecto deba esperarse, limitarse con un tiempo de
espera o recuperarse de un rechazo:

```ts
machine.provideOptions(({ action }) => ({
  actions: {
    store: action(
      async ({ context }) => {
        await api.save(context.draft);
      },
      {
        max: 3_000,
        catch: error => action(() => console.error('Save failed', error)),
        then: action(() => console.log('Saved')),
      },
    ),
  },
}));
```

Sin opciones, un manejador asíncrono se inicia pero no se espera. Con `max`, `catch`
o `then`, el runtime lo espera y aplica el comportamiento configurado.

## Siguientes pasos

- [assign](/docs/assign) — el helper que cambia el contexto.
- [batch](/docs/batch) — agrupar varias acciones.
- [sendTo](/docs/send-to) — enviar un evento a un actor hijo.
