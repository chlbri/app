---
title: 'Events & transitions'
summary:
  'Typed events, candidate transitions, guards, actions, targets and the exact order
  in which a send is resolved.'
group: concepts
order: 2
tags:
  - events
  - transitions
---

## Events are the only input

An event is a named signal sent from outside the machine:

```ts
service.send('FETCH');
```

Events are declared by the active state. If the state does not declare the event, the
event is ignored: no exception, no partial action, no side effect. This is a feature,
not a gap. It means an out-of-order click cannot corrupt the flow — it simply has no
legal transition to fire.

Events sent with a payload use an object:

```ts
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

The payload shape is derived from `eventsMap`, so the compiler rejects the wrong
object at the call site.

## Typing the event map

```ts
import { type } from '@bemedev/app-contract/typings';

eventsMap: type({
  FETCH: 'never',
  SELECT: { name: 'string', price: 'number' },
  INSERT: 'number',
});
```

- `'never'` means the event carries no payload. Send it as a bare string.
- A primitive means the payload is that primitive.
- An object schema means the payload is that object.

`eventsMap` is not documentation. It is the type source for `service.send`.

## Transition candidates

A transition connects an event to a target, optionally with guards and actions:

```ts
on: {
  FETCH: {
    guards: 'canFetch',
    target: '/loading',
    actions: 'begin',
  },
}
```

When an event has several possible outcomes, declare an **array** of candidates:

```ts
on: {
  SELECT: [
    {
      guards: 'canAfford',
      target: '/dispensing',
      actions: ['choose', 'charge'],
    },
    { target: '/error', actions: 'insufficient' },
  ],
}
```

Candidates are evaluated **top to bottom**, and the first candidate whose guards pass
is selected. The final candidate has no guard, which makes it the fallback: it always
matches, so the event can never be silently ignored when the array is exhaustive.

This ordering is the whole control flow. There is no implicit priority beyond the
array order, and no hidden specificity rule.

## Targets

A target is an absolute state path:

```ts
target: '/loading'; // root child
target: '/brewing/extracting'; // nested child
```

Omitting `target` keeps the machine in the current state and only runs actions. That
is an **internal transition**. It is how a machine accumulates credit, toggles a door
flag or counts a ping without leaving its state.

A transition can also target its own state explicitly. In this runtime that is
treated as internal: the state is not re-entered, `entry` does not run again, and a
pending `after` timer is not re-armed. This detail is the reason the pomodoro and
media-player machines use twin states; it is covered in
[Time: `after` and `always`](/docs/time).

## The processing order

When you send an event, the runtime performs the same steps every time:

1. **Active candidates.** Collect the transitions for that event from the active
   state and its ancestors.
2. **Guards.** Evaluate candidates in order. The first candidate whose guards all
   pass is selected.
3. **Actions.** Run the transition's actions in array order. Context changes only
   through `assign`.
4. **Exit and entry.** Exit the states that are no longer on the active path, run
   their `exit` actions, then enter the target path and run `entry` actions.
5. **Settle.** Re-evaluate `always`, arm `after` timers and start activities for the
   entered states.
6. **Notify.** Publish the new state to subscribers and React bindings.

Because steps 2–5 are deterministic, a config plus an event sequence always produces
the same result. That is what makes a machine testable without a browser.

## Guards are not conditions on the UI

A guard answers a question about the current state:

```ts
guards: {
  canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
}
```

The UI may ask the same question to disable a button, but the UI's answer is never
the authority. The guard runs again when the event is sent. A stale button — or a
script calling `service.send` directly — still cannot bypass it.

`hooks.can('SELECT')` is structural: it reports whether the active state declares the
event. It does **not** evaluate guards. This is deliberate: guard evaluation can
depend on payload data that the UI does not have yet.

## Root and inherited transitions

A transition declared at the root of the config is available in every state:

```ts
{
  initial: 'idle',
  on: {
    VOLUME_UP: { actions: 'louder' },
    VOLUME_DOWN: { actions: 'quieter' },
  },
  states: { /* … */ },
}
```

A transition declared on a parent state is available to every child. Both are covered
in [Hierarchy & nested states](/docs/hierarchy) and used by the
[media player](/docs/machines/media-player) and [checkout](/docs/machines/checkout)
walkthroughs.

## What a transition does not do

- It does not run on its own because a boolean changed. Only a declared event (or
  `after` / `always`) can move the machine.
- It does not partially apply: guards are evaluated before actions.
- It does not merge with another transition. The first matching candidate wins.
- It does not update context unless an action assigns it.

## Where to go next

- [Context & assign](/docs/context) — the data that rides with the state.
- [Guards](/docs/guards) — candidate selection in detail.
- [Actions](/docs/actions) — the effect boundary.
- [One event, step by step](/docs/flow-event) — the processing model as a flow.
