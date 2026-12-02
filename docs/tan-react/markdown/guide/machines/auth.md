---
title: 'Authentication'
summary:
  'The network is an event source: signing in waits for success or failure, and
  retrying is a guarded loop with a budget.'
group: machines
order: 8
machine: auth
tags:
  - network
  - retries
  - payloads
  - guards
---

## The idea

An authentication flow is often modeled with a `loading` boolean and a `user` object.
That leaves the interesting question unanswered: what happens if the user clicks
"login" again while the first request is in flight? Or after it failed? Or after the
retry budget is exhausted?

This machine answers those questions with states:

- `signingIn` is a state that waits for exactly one of `SUCCESS` or `FAILURE`;
- `error` is a state with a guarded retry loop;
- `signedIn` is a state with a logout transition.

The network is an event source, not a flag.

## The states

| State       | Meaning                  | What can happen next                                  |
| ----------- | ------------------------ | ----------------------------------------------------- |
| `signedOut` | Anonymous.               | `LOGIN` → `signingIn`                                 |
| `signingIn` | A request is in flight.  | `SUCCESS` → `signedIn`; `FAILURE` → `error`; `CANCEL` |
| `signedIn`  | A session token exists.  | `LOGOUT` → `signedOut`                                |
| `error`     | The last attempt failed. | `RETRY`; `CANCEL` → `signedOut`                       |

## The events

| Event     | Payload  | Meaning                               |
| --------- | -------- | ------------------------------------- |
| `LOGIN`   | `string` | Start a sign-in with an email.        |
| `SUCCESS` | none     | The network accepted the credentials. |
| `FAILURE` | none     | The network rejected the credentials. |
| `RETRY`   | none     | Try again if the budget allows it.    |
| `CANCEL`  | none     | Abort the current attempt.            |
| `LOGOUT`  | none     | End the session.                      |

## Flow: signing in

1. `signedOut` receives `LOGIN` with an email. `setEmail` stores it.
2. The machine enters `signingIn`.
3. If `SUCCESS` arrives, `welcome` resets `attempts` and writes a session message,
   then enters `signedIn`.
4. If `FAILURE` arrives, `fail` increments `attempts` and enters `error`.
5. If `CANCEL` arrives, the machine returns to `signedOut` and writes a message.

While the machine is in `signingIn`, `LOGIN` is not declared. A second login click is
ignored rather than starting a second request.

## Flow: the retry budget

`error` declares `RETRY` as two candidates:

```ts
RETRY: [
  { guards: 'canRetry', target: '/signingIn', actions: 'retry' },
  { actions: 'exhausted' },
];
```

`canRetry` requires `attempts > 0 && attempts < 3`. The sequence is:

1. Failure 1 → `attempts: 1`; retry allowed.
2. Failure 2 → `attempts: 2`; retry allowed.
3. Failure 3 → `attempts: 3`; the guard fails, the fallback runs, and the machine
   stays in `error` with an "exhausted" message.

The fallback has no target, so exhaustion does not move the machine. It is still in
`error`; only `CANCEL` (or a fresh login flow) can leave it. This is a deliberate
choice: the UI can show the budget is spent.

## Flow: logout

`LOGOUT` is declared by `signedIn` only. It targets `signedOut` and runs `reset`,
which clears `attempts` and writes a sign-out message. `email` is kept in context so
the form can prefill it; the session token is not part of this demo's public context.

## Statechart mechanisms

### The network is an event source

The machine never waits inside an action. It enters `signingIn` and lets the outside
world send `SUCCESS` or `FAILURE`. This keeps the transition graph inspectable and
makes both outcomes first-class.

### Payload event

`LOGIN` carries the email as a string payload:

```ts
eventsMap: type({ LOGIN: 'string' })
actions: {
  setEmail: assign('email', { LOGIN: ({ payload }) => payload }),
}
```

The same pattern works for a token or a user id: type the payload once and every
callback sees it.

### Guarded retry loop

The retry loop is not a `while` in an action. It is a transition from `error` back to
`signingIn`, guarded by the attempt counter. The machine stays in control of the
policy, and a test can reproduce the exact three-failure sequence.

### A finite budget

The `attempts` counter is context because it does not describe a distinct behavior;
it feeds the guard. The behavior distinction is `error` versus `signedIn`, which are
states.

## Try it on the live page

- Log in with any email, then send `SUCCESS` to reach the signed-in state.
- Send `FAILURE` three times and watch the retry budget run out.
- Press `CANCEL` during `signingIn` or after exhaustion to return to `signedOut`.
- While signing in, try to log in again: the event is not declared, so nothing
  happens.

## Read the code

- [Live page](/machines/auth)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/auth/-machine.ts)
- Related concepts: [Guards](/docs/guards), [Services](/docs/services),
  [The event flow](/docs/flow-event)
