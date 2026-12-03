---
title: 'action'
summary: 'Run a side effect without touching context.'
group: action-helpers
order: 2
tags:
  - actions
  - side-effects
---

## What it does

`action` wraps a side effect as a machine action. It returns no context update: the
function runs, and the machine's data is left exactly as it was.

Like every helper, it comes from the options callback:

```ts
machine.provideOptions(({ action }) => ({
  actions: {
    logTransition: action(({ event }) => {
      console.log('Event received:', event.type);
    }),
  },
}));
```

Use `action` for logging, analytics, metrics, notifying a child or calling an
injected client. If the effect must change a future decision, update context with
[`assign`](/docs/assign) instead.

## Event-aware maps

The function can be a map keyed by event type, which narrows the payload:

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

## Async side effects

On an async machine, the handler may be asynchronous. Pass the optional
`AsyncOptions` object when the effect must be awaited, bounded by a timeout, or
recover from a rejection:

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

Without options, an async handler is started but not awaited. With `max`, `catch` or
`then`, the runtime awaits it and applies the configured behavior.

## See also

- [assign](/docs/assign) — the helper that changes context.
- [batch](/docs/batch) — group several actions.
- [sendTo](/docs/send-to) — dispatch an event to a child actor.
