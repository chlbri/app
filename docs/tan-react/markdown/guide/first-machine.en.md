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

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-fm" role="img" viewBox="0 0 680 360" style="display:block;width:100%;height:auto">
<title>Request machine: idle, loading, success and error</title>
<style>
#diagram-fm text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-fm .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-fm .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-fm .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-fm .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-fm .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-fm .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-fm .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-fm .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-fm .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-fm .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-fm-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="40" y="40" width="100" height="48" rx="10"/><text class="state" x="90.0" y="64.0" text-anchor="middle" dominant-baseline="central">idle</text>
<rect class="box" x="250" y="40" width="120" height="48" rx="10"/><text class="state" x="310.0" y="64.0" text-anchor="middle" dominant-baseline="central">loading</text>
<rect class="box" x="500" y="40" width="120" height="48" rx="10"/><text class="state" x="560.0" y="64.0" text-anchor="middle" dominant-baseline="central">success</text>
<rect class="box" x="255" y="230" width="110" height="48" rx="10"/><text class="state" x="310.0" y="254.0" text-anchor="middle" dominant-baseline="central">error</text>
<path class="flow" d="M 140 64 H 244" marker-end="url(#diagram-fm-arrow)"/>
<path class="flow" d="M 370 64 H 494" marker-end="url(#diagram-fm-arrow)"/>
<text class="event" x="192" y="50" text-anchor="middle" dominant-baseline="central">FETCH</text>
<text class="event" x="433" y="50" text-anchor="middle" dominant-baseline="central">RESOLVE</text>
<path class="flow" d="M 90 320 V 94" marker-end="url(#diagram-fm-arrow)"/>
<path class="flow" d="M 270 88 V 150 H 90"/>
<text class="event" x="180" y="138" text-anchor="middle" dominant-baseline="central">CANCEL</text>
<path class="flow" d="M 290 230 V 94" marker-end="url(#diagram-fm-arrow)"/>
<text class="event" x="278" y="168" text-anchor="end" dominant-baseline="central">RETRY</text>
<path class="flow" d="M 330 88 V 224" marker-end="url(#diagram-fm-arrow)"/>
<text class="event" x="342" y="168" text-anchor="start" dominant-baseline="central">FAIL</text>
<path class="flow" d="M 255 254 H 90"/>
<text class="event" x="172" y="242" text-anchor="middle" dominant-baseline="central">RESET</text>
<path class="flow" d="M 560 88 V 320 H 90"/>
<text class="event" x="430" y="308" text-anchor="middle" dominant-baseline="central">RESET</text></svg>
</figure>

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
