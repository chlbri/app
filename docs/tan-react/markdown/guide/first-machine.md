---
title: 'Your first machine'
summary:
  'Build a request machine from scratch: config, types, options, service, React
  projection and cleanup.'
group: start
order: 4
tags:
  - tutorial
  - getting-started
---

## The machine we are building

We will model a small request flow: an idle screen, a loading phase with a timeout, a
success state, an error state and a retry path.

```text
                  FETCH                  RESOLVE
       idle ───────────────▶ loading ─────────────────▶ success
        ▲                     │  │                     │
        │       CANCEL        │  │ FAIL                │
        ├─────────────────────┘  ▼                     │
                               error                   │
                                │ │                    │
                                │ └─ RETRY ─▶ loading  │
                                │                      │
                                │ RESET                │ RESET
        └───────────────────────┴──────────────────────┘
```

The shape is deliberately small, but it already contains the four ideas we need:
events, context, a guard and a delayed transition.

## 1. The configuration

A machine starts with `createMachine(config, types)`. The first argument is pure
data.

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const requestMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['ready'],
        on: { FETCH: { guards: 'canFetch', target: '/loading', actions: 'begin' } },
      },
      loading: {
        tags: ['busy'],
        after: { RESOLVE: { target: '/success', actions: 'succeed' } },
        on: {
          FAIL: { target: '/error', actions: 'fail' },
          CANCEL: { target: '/idle', actions: 'cancel' },
        },
      },
      success: {
        tags: ['done'],
        on: { RESET: { target: '/idle', actions: 'reset' } },
      },
      error: {
        tags: ['failed'],
        on: {
          RETRY: [
            { guards: 'canRetry', target: '/loading', actions: 'retry' },
            { actions: 'exhausted' },
          ],
          RESET: { target: '/idle', actions: 'reset' },
        },
      },
    },
  },
  {
    context: type({ attempts: 'number', message: 'string' }),
    eventsMap: type({
      FETCH: 'never',
      FAIL: 'never',
      CANCEL: 'never',
      RETRY: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
);
```

Read the config as a list of facts:

- `idle` is the only entry point.
- `FETCH` is declared only by `idle`, so it is ignored while loading.
- `RESOLVE` is not an event we send; it is the name of a **delay**. When the timer
  elapses, the transition fires by itself.
- `RETRY` has two candidates. The first one wins if its guard passes; the second is
  the fallback, which only runs an action and stays in `error`.

## 2. The options

The config names implementations; `provideOptions` supplies them.

```ts
requestMachine.provideOptions(({ assign }) => ({
  actions: {
    begin: assign(({ context }) => ({
      ...context,
      attempts: context.attempts + 1,
      message: 'Request sent…',
    })),
    succeed: assign('message', () => 'Data received.'),
    fail: assign('message', () => 'The server refused the request.'),
    cancel: assign('message', () => 'Cancelled before the deadline.'),
    retry: assign('message', () => 'Retrying…'),
    exhausted: assign('message', () => 'Retry budget exhausted.'),
    reset: assign(({ context }) => ({
      ...context,
      attempts: 0,
      message: 'Back to idle.',
    })),
  },
  guards: {
    canFetch: ({ context }) => context.attempts < 3,
    canRetry: ({ context }) => context.attempts > 0 && context.attempts < 3,
  },
  delays: { RESOLVE: 1_600 },
}));
```

Rules to remember:

- An action that updates context must go through `assign`. Never mutate the object.
- When a keyless `assign` receives a function, that function returns the **whole
  context**, which is why every example spreads `...context`.
- The guard only decides whether a transition may fire. It never changes context.
- The delay is a number of milliseconds — or a function of the current state, covered
  in [Time: `after` and `always`](/docs/time).

## 3. The service

`interpret` creates a session.

```ts
import { interpret } from '@bemedev/app';

import { requestMachine } from './request.machine';

const service = interpret(requestMachine, {
  context: { attempts: 0, message: 'Waiting for a request.' },
});

service.start();
service.send('FETCH');

console.log(service.value); // 'loading'
console.log(service.context.attempts); // 1

// The delayed transition fires after 1.6 s.
setTimeout(() => console.log(service.value), 1_700);
```

A service is not a global singleton. Create one per session — per page, per request,
per test. Each instance owns its own context, timers and subscribers.

## 4. The React projection

The React binding is a thin projection of the service.

```tsx
import { useService } from '@bemedev/app-reactjs';
import { useEffect } from 'react';

import { requestMachine } from './request.machine';

const service = interpret(requestMachine, {
  context: { attempts: 0, message: 'Waiting for a request.' },
});

export function RequestPanel() {
  const hooks = useService(service);
  const state = hooks.state({ selector: snapshot => String(snapshot.value) });
  const message = hooks.state({ selector: snapshot => snapshot.context.message });
  const canFetch = hooks.can('FETCH');

  useEffect(() => {
    service.start();
    return service.stop;
  }, []);

  return (
    <section>
      <p>
        state: <code>{state}</code>
      </p>
      <p>{message}</p>

      <button disabled={!canFetch} onClick={() => service.send('FETCH')}>
        Fetch
      </button>
      <button onClick={() => service.send('FAIL')}>Fail</button>
      <button onClick={() => service.send('RESET')}>Reset</button>
    </section>
  );
}
```

`hooks.can('FETCH')` is a structural hint: it answers whether the active state
declares the event. It does **not** evaluate guards. The guard is evaluated when the
event is actually sent. Disabling the button is a courtesy; the machine remains the
authority.

## 5. Cleanup

`start()` arms timers and activities. `stop()` cancels them and disposes
subscriptions. Always pair them in a component effect:

```tsx
useEffect(() => {
  service.start();
  return service.stop;
}, []);
```

If the service lives at the route level, create it in the route context so navigating
away destroys the session. The machine gallery uses this pattern on every page: the
route owns a fresh interpreter, and the page only renders it.

## 6. What just happened

Follow one `FETCH` end to end:

1. `send('FETCH')` looks at the active state, `idle`.
2. The guard `canFetch` reads `context.attempts` and passes.
3. The action `begin` assigns the next context.
4. The machine exits `idle` and enters `loading`, arming the `RESOLVE` timer.
5. When the timer fires, the delayed transition runs `succeed` and enters `success`.
6. Subscribers — including React — receive the new value, context and tags.

If `FAIL` arrives before the timer, the machine leaves `loading` and the pending
`RESOLVE` timer is cancelled. That cancellation is a property of the runtime, not
something the page has to remember.

## Where to go next

- [States](/docs/states) and [Events & transitions](/docs/transitions) — the two
  halves of the configuration.
- [Context & assign](/docs/context) — typed extended state in depth.
- [One event, step by step](/docs/flow-event) — the complete processing model.
- Pick a [machine walkthrough](/docs/machines) close to your own domain.
