---
title: 'Services'
summary:
  'The interpreter lifecycle: interpret, start, send, pause, stop, subscribe and the
  ownership rules for a session.'
group: concepts
order: 10
tags:
  - interpreter
  - services
  - lifecycle
---

## The machine is inert; the service is not

A machine is a typed configuration plus an options surface. It does not hold a
current state, a context value or a timer. The service does:

```ts
import { interpret } from '@bemedev/app';

const service = interpret(machine, { context: { count: 0, message: 'Waiting.' } });
```

`interpret` creates a **session**. Each call is independent: its own context, its own
current state, its own timers, its own subscribers. This is why a route can create a
fresh service for every visit, and why two tests do not contaminate each other.

## Lifecycle

| Call                              | What happens                                                                                             |
| --------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `interpret(machine, { context })` | Creates the service. State is readable; the machine does not react yet.                                  |
| `start()`                         | Enters the initial path, runs entry actions, arms `after` timers, starts activities, evaluates `always`. |
| `send(event)`                     | Processes one event through the transition model.                                                        |
| `pause()`                         | Pauses timers and activities without disposing the state.                                                |
| `resume()`                        | Resumes them from the paused position.                                                                   |
| `stop()`                          | Cancels timers and activities and disposes subscriptions. The state remains readable.                    |
| `dispose()`                       | The structured disposal path (`Symbol.dispose` / `Symbol.asyncDispose`).                                 |

Before `start()`, `send()` does nothing. This is intentional: a machine that has not
entered its initial state has no legal transitions yet.

## Reading the state

The service exposes the current snapshot through a few properties:

```ts
service.value; // active state value
service.context; // current public context
service.tags; // tags carried by the active configuration
service.status; // runtime status: idle, starting, started, paused, working, sending, stopped or busy
service.state; // the complete snapshot used by subscribers and bindings
```

Pages should prefer the complete snapshot through React selectors. Scripts and tests
can read the properties directly.

## Sending events

```ts
service.send('START');
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } });
```

The service checks the active state, evaluates guards in order, runs actions if a
candidate matches, and settles into the target. If no candidate matches, nothing
happens — no error, no partial action.

`send` is synchronous and returns `void`: state and subscribers are updated before
`send` returns. Asynchronous work happens in **promise actors**, declared on the
state and started after its entry actions; see [Actions](/docs/actions).

## Subscriptions

`subscribe` registers a listener for state changes:

```ts
const subscription = service.subscribe(snapshot => {
  console.log(snapshot.value, snapshot.context);
});

service.start();
service.send('START');

subscription.unsubscribe();
```

Subscribers receive the new snapshot after every transition and every internal
context update. The React binding uses the same channel, with deep comparison to
avoid unnecessary renders.

A subscriber registered **before** `start()` receives the initial state once at
start. After that, it observes changes that happen after the subscription. If you
need the current value without waiting for a transition, read `service.state`.

## Pause and resume

`pause()` is useful for a machine that should hold its timers while a tab is hidden
or a modal is open. The machine keeps its value and context; it simply stops
processing time until `resume()`.

Pausing is not the same as a paused **state**. A paused state is part of the
machine's behavior (the pomodoro's `paused` state preserves the phase and remaining
time). The service `pause()` is a runtime concern that applies to the whole session.

## Ownership

A service is a resource. Decide who owns it and when it dies:

- **Component-owned** — create it in the component, start it in an effect, stop it in
  the effect cleanup.
- **Route-owned** — create it in the route context, so navigation creates a new
  session and leaving destroys the old one. Every gallery page uses this pattern.
- **Test-owned** — create it in the test, start it, assert, stop it.

Never create a service in a module-level singleton unless the application genuinely
needs one shared session. A singleton makes tests order-dependent and makes two
mounted pages fight over one state.

## A complete session

```ts
import { interpret } from '@bemedev/app';

const service = interpret(machine, { context: { count: 0, message: 'Waiting.' } });

const unsubscribe = service.subscribe(snapshot => {
  console.log('next', snapshot.value);
});

service.start();
service.send('START');

// Later, when the page or the test ends:
unsubscribe.unsubscribe();
service.stop();
```

## Where to go next

- [React bindings](/docs/react) — projecting the service into components.
- [From service to screen](/docs/flow-react) — the rendering flow in detail.
- [Testing a flow](/docs/flow-testing) — service sequences with Vitest.
