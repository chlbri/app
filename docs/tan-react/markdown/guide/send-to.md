---
title: 'sendTo'
summary: 'Send an event to a child actor from inside an action.'
group: action-helpers
order: 9
tags:
  - actions
  - actors
  - children
---

## What it does

`sendTo` builds an action that forwards an event to a child actor. It is a curried
helper: the first call optionally receives the child machine, and the second call
receives the function that produces `{ to, event }`.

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

`to` is the key of the actor in the parent's `actors.children` map.

## Type the event against the child

Pass the child machine to check the event against the child's event map:

```ts
machine.provideOptions(({ sendTo }) => ({
  actions: {
    nextStep: sendTo(childMachine)(() => ({ to: 'child', event: 'NEXT' })),
  },
}));
```

With the child machine, `event` is narrowed to the events the child accepts, so a
typo or a missing payload is a compile-time error.

## Async sendTo

On an async machine the function may return a promise. Pass `AsyncOptions` as the
last parameter of the second call to bound it and recover from a rejection:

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

## See also

- [Services](/docs/services) — the parent/child runtime.
- [resend](/docs/resend) — dispatch back to the current machine.
- [forceSend](/docs/force-send) — dispatch regardless of the current state.
