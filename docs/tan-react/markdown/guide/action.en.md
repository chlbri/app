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

Action handlers are synchronous. When a side effect must await the network, move it
into a promise actor; the actor's `then`, `catch` and `finally` run synchronous
actions:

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

`save::then` and `save::catch` carry the resolved value and rejection reason as typed
payloads, and `finally` runs on both paths. The interpreter warns and ignores a
handler that returns a promise; see [Actions](/docs/actions) for the promise actor
lifecycle.

## See also

- [assign](/docs/assign) — the helper that changes context.
- [batch](/docs/batch) — group several actions.
- [sendTo](/docs/send-to) — dispatch an event to a child actor.
