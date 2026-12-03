---
title: 'resend'
summary: 'Re-dispatch an event to this machine when it is not blocked.'
group: action-helpers
order: 10
tags:
  - actions
  - events
  - self
---

## What it does

`resend(event)` builds an action that dispatches an event back to the current
machine. Unlike [`forceSend`](/docs/force-send), it respects the machine's blocked
state: when the service is stopped or otherwise cannot process events, the resend is
ignored.

```ts
machine.provideOptions(({ resend }) => ({
  actions: { retryFetch: resend('FETCH') },
}));
```

The argument is the same event argument you would pass to `send`: an event string or
a `{ type, payload }` object.

## When to use it

Use `resend` when an action needs to feed the machine another event and the normal
send rules should apply. A common case is a retry path that only makes sense while
the service is running.

For an unconditional dispatch — for example, a debug action that must run even from a
stopped service — use [`forceSend`](/docs/force-send) instead.

## Beware of loops

A `resend` action that reacts to the event it resends can loop:

```ts
// Do not do this: the action resends the event that triggers it.
on: {
  TICK: { actions: 'resendTick' },
}
```

Keep the resent event distinct from the triggering event, or guard the transition so
the loop terminates.

## See also

- [forceSend](/docs/force-send) — dispatch regardless of state.
- [sendTo](/docs/send-to) — dispatch to a child actor.
- [Events & transitions](/docs/transitions) — the event model.
