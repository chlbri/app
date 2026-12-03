---
title: 'forceSend'
summary: 'Re-dispatch an event to this machine regardless of its current state.'
group: action-helpers
order: 11
tags:
  - actions
  - events
  - self
---

## What it does

`forceSend(event)` builds an action that dispatches an event back to the current
machine, even when the service is stopped or blocked. It bypasses the checks that
[`resend`](/docs/resend) respects.

```ts
machine.provideOptions(({ forceSend }) => ({
  actions: { alwaysIncrement: forceSend('INCREMENT') },
}));
```

The argument is the same event argument you would pass to `send`: an event string or
a `{ type, payload }` object.

## When to use it

`forceSend` is for cases where the action must feed the machine unconditionally:
bootstrapping an internal event from an entry action, or a debug action that should
run even from a stopped service.

Prefer [`resend`](/docs/resend) in ordinary code. The blocked-state check is a useful
safety property.

## Beware of loops

A `forceSend` action that reacts to the event it sends can loop forever:

```ts
// Do not do this: the action sends the event that triggers it.
on: {
  TICK: { actions: 'forceTick' },
}
```

Send a different event, or add a guard that eventually stops the cycle.

## See also

- [resend](/docs/resend) — dispatch only when the machine is not blocked.
- [sendTo](/docs/send-to) — dispatch to a child actor.
- [Events & transitions](/docs/transitions) — the event model.
