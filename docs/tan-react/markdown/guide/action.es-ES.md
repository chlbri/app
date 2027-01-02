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

Los manejadores de acciones son síncronos. Cuando un efecto deba esperar a la red,
muévelo a un actor promesa; su `then`, `catch` y `finally` ejecutan acciones
síncronas:

```ts
// config
saving: {
  actors: {
    save: {
      then: { target: '/saved', actions: 'onSaved' },
      catch: { target: '/error', actions: 'onSaveFailed' },
      finally: ['onSettled'],
    },
  },
}

// options
actors: {
  promises: { save: ({ context }) => api.save(context.draft) },
},
actions: {
  onSaved: action(() => console.log('Saved')),
  onSaveFailed: action(({ payload }) => console.error('Save failed', payload)),
  onSettled: action(() => console.log('Settled')),
}
```

`save::then` y `save::catch` llevan el valor resuelto y el motivo del rechazo como
payloads tipados, y `finally` se ejecuta en ambos caminos. El intérprete avisa e
ignora un manejador que devuelva una promesa; consulta [Acciones](/docs/actions) para
el ciclo de vida del actor promesa.

## Siguientes pasos

- [assign](/docs/assign) — el helper que cambia el contexto.
- [batch](/docs/batch) — agrupar varias acciones.
- [sendTo](/docs/send-to) — enviar un evento a un actor hijo.
