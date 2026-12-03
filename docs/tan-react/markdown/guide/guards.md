---
title: 'Guards'
summary:
  'How candidate transitions are selected, why guard order is control flow, and how
  payload guards keep security in the machine.'
group: concepts
order: 4
tags:
  - guards
  - validation
---

## A question, not an action

A guard is a named predicate that decides whether a transition may fire:

```ts
machine.provideOptions(() => ({
  guards: {
    canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
  },
}));
```

Guard implementations are supplied by the options callback — `provideOptions`,
`addOptions`, or `createOptions` — not imported from the package. The built-in guard
helpers below are injected the same way.

Guards are pure. They read the current context and the event payload, and return a
boolean. They must not assign context, send events or perform side effects. If a
decision needs to change data, it is an action, not a guard.

## First passing candidate wins

When an event has several candidates, they are evaluated top to bottom:

```ts
PIN: [
  { guards: 'pinOk', target: '/menu', actions: 'acceptPin' },
  { guards: 'willLock', target: '/locked', actions: 'lockCard' },
  { target: '/authenticating', actions: 'rejectPin' },
];
```

- A correct PIN matches the first candidate.
- A third wrong PIN matches `willLock` before the fallback.
- Any other wrong PIN falls through to the unguarded candidate.

The order is the specification. Moving `willLock` below the fallback would make the
lockout unreachable, because the fallback would always win first. The
[ATM walkthrough](/docs/machines/atm#the-pin-candidates) follows this exact list.

## Fallbacks keep events total

A final candidate with no guard always matches. It is how a machine models "the event
is legal here, but the outcome is a rejection":

```ts
WITHDRAW: [
  { guards: 'canWithdraw', target: '/dispensing', actions: 'stageWithdrawal' },
  { target: '/menu', actions: 'insufficient' },
];
```

Without the fallback, an invalid withdrawal would be silently ignored. With it, the
machine stays in `menu` and updates the message — the UI can explain what happened.

## Payload guards

The guard map can be keyed by event, which narrows `payload`:

```ts
guards: {
  pinOk: { PIN: ({ payload }) => payload === 1984 },
  canWithdraw: {
    WITHDRAW: ({ context, payload }) => payload > 0 && payload <= context.balance,
  },
}
```

This is the same narrowing mechanism as `assign`. It means a guard can compare a
typed payload without a cast.

## Composing guards

Two candidates cover OR semantics. Within one candidate, `and` and `or` objects
compose predicates:

```ts
on: {
  SUBMIT: {
    guards: { and: ['isAuthenticated', 'isValid'] },
    target: '/success',
  },
  RECOVER: {
    guards: { or: ['isAdmin', 'hasRetries'] },
    target: '/retry',
  },
}
```

The named guards are still plain predicates. Composition is evaluated by the runtime,
not written by hand in a mega-predicate. This keeps individual guards small and
reusable.

## Guard helpers

Four helpers answer the common "is this context value what I expect?" questions, and
one composes guards. They are injected by the options callback, like every other
implementation:

| Helper                                 | Answers                                                          |
| -------------------------------------- | ---------------------------------------------------------------- |
| [`isValue`](/docs/is-value)            | Does the path equal one of the supplied values?                  |
| [`isNotValue`](/docs/is-not-value)     | Does the path equal none of the supplied values?                 |
| [`isDefined`](/docs/is-defined)        | Is the path neither `undefined` nor `null`?                      |
| [`isNotDefined`](/docs/is-not-defined) | Is the path `undefined` or `null`?                               |
| [`guardBatch`](/docs/guard-batch)      | Do all the supplied guards pass, with nested `and` / `or` logic? |

```ts
machine.provideOptions(({ isDefined, isValue, guardBatch }) => ({
  guards: {
    hasToken: isDefined('pContext.token'),
    isAdmin: isValue('context.role', 'admin'),
    canPublish: guardBatch(isDefined('context.draft'), {
      or: [isValue('context.role', 'admin'), isValue('context.role', 'editor')],
    }),
  },
}));
```

Guard helper paths are absolute: `context.count`, `pContext.token`, `events`,
`events.type`, or `events.payload`. This differs from action helpers such as
`assign`, whose keys are relative to the context object.

## Guards versus `can`

These two questions look similar but answer different things:

| Query              | Question                                                | Evaluates guards? |
| ------------------ | ------------------------------------------------------- | ----------------- |
| `hooks.can('PAY')` | Does the active state declare `PAY`?                    | No                |
| sending `PAY`      | Do the guards of the first matching candidate all pass? | Yes               |

`can` is a structural hint for the UI. It is useful for disabling a button when the
event is not declared at all. It is not a security boundary and not a prediction of
whether the guard will pass, because the guard may depend on payload data the UI has
not supplied yet.

## Guards and statecharts

Guards are what let a machine express **conditional behavior without duplicating
states or transitions**. A checkout can share one `NEXT` event between the cart and
the shipping step while guarding the empty-cart case. A door lock can compare a code
without storing a `isCodeCorrect` boolean.

If you find yourself writing a guard that only checks a flag that was set by another
guard, consider whether that flag should be a state. Guards decide; states describe.

## Where to go next

- [Actions](/docs/actions) — what runs after a guard passes.
- [Guard helpers](/docs/is-value) — one reference page per helper.
- [Time: `after` and `always`](/docs/time) — guarded delayed and eventless
  transitions.
- [ATM](/docs/machines/atm) — ordered PIN candidates and a withdrawal guard.
- [Door lock](/docs/machines/door-lock) — payload guards and an attempt budget.
