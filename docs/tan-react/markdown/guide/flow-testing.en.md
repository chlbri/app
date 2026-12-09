---
title: 'Testing a flow'
summary:
  'Turn a service into a deterministic Vitest sequence with constructTests, custom
  helpers and fake timers.'
group: flows
order: 5
tags:
  - flow
  - testing
  - vitest
install:
  - '@bemedev/app-vitest'
installDev: true
---

## The service is already testable

Because a machine is pure configuration and its implementations are injected, a test
does not need a browser, a DOM or a snapshot of a component. It needs a service and a
list of events.

The optional `@bemedev/app-vitest` package turns that list into a declarative
sequence.

## Install

Use the installer above to add `@bemedev/app-vitest` as a dev dependency. The package
expects `@bemedev/app` and Vitest in the project. It is designed for the service, not
for a particular framework binding.

## The smallest sequence

```ts
import { interpret } from '@bemedev/app';
import { constructTests } from '@bemedev/app-vitest';
import { describe, test } from 'vitest';

import { counterMachine } from './counter.machine';

describe('counter machine', () => {
  const service = interpret(counterMachine, {
    context: { runs: 0, message: 'Waiting.' },
  });

  const { start, send, useStateValue, stop } = constructTests(service);

  test(...start());
  test(...useStateValue('idle'));
  test(...send('START'));
  test(...useStateValue('running'));
  test(...stop());
});
```

Each helper returns a `[name, callback]` tuple. Spreading it into `test(...)` gives a
normal Vitest test with a descriptive name. The sequence index is what makes the
tests run in order while remaining individually named.

## Asserting context

The built-in helpers assert state values and tags. For context, the `helper` callback
can create a typed assertion:

```ts
const { start, send, useStateValue, checkMessage, stop } = constructTests(
  service,
  ({ contexts }) => ({
    checkMessage: contexts(snapshot => snapshot.context.message, 'message'),
  }),
);

test(...start());
test(...send('START'));
test(...checkMessage('Running…'));
test(...stop());
```

`contexts(selector, name)` compares the selected value with the expected one and
includes the name in the test title.

## Testing delays

A delayed transition needs time. Use Vitest fake timers and the package's `waiter`
helper:

```ts
import { afterAll, describe, test, vi } from 'vitest';

vi.useFakeTimers();

describe('request machine', () => {
  const service = interpret(requestMachine, {
    context: { attempts: 0, message: 'Waiting.' },
  });

  const { start, send, wait, useStateValue, stop } = constructTests(
    service,
    ({ waiter }) => ({ waitResolve: waiter(1_600) }),
  );

  test(...start());
  test(...send('FETCH'));
  test(...useStateValue('loading'));
  test(...waitResolve());
  test(...useStateValue('success'));
  test(...stop());
});

afterAll(() => vi.useRealTimers());
```

When fake timers are active, the waiter advances them instead of sleeping. Without
fake timers, it waits in real time. Both modes execute the same sequence.

## Testing the cancellation path

The most valuable tests are the ones that prove a timer **does not** fire after a
state was left:

```ts
test(...start());
test(...send('FETCH'));
test(...useStateValue('loading'));
test(...send('CANCEL'));
test(...useStateValue('idle'));
test(...waitResolve());
test(...useStateValue('idle')); // still idle: the timer was cancelled
test(...stop());
```

That last assertion is the regression test for the state-lifetime rule described in
[the timer flow](/docs/flow-time). It would fail if leaving the state did not cancel
the pending delay.

## Custom event senders

If a test sends the same payload event repeatedly, a custom sender keeps the sequence
readable:

```ts
const { sendSelect } = constructTests(service, ({ sender }) => ({
  sendSelect: sender('SELECT'),
}));

test(...sendSelect({ name: 'Cola', price: 1.5 }));
```

The sender is typed by the machine's event map, so the payload is checked at compile
time.

## What to assert

A useful service test usually covers five things:

1. **the initial state** — `start()` then `useStateValue('idle')`;
2. **the happy path** — the events that reach the terminal state;
3. **the guarded path** — the same events with a payload or context that fails a
   guard;
4. **the cancellation path** — leaving before a delayed transition fires;
5. **cleanup** — `stop()` so no timer leaks into the next test.

Do not assert implementation details (which action ran, in which order) unless that
order is part of the contract. Assert the observable state, context and tags.

## One service per test file

A service owns timers and subscriptions. Create it once per test file if the sequence
is linear, or once per test if the tests need independent sessions. Never share a
service across test files; Vitest may run them concurrently.

## Where to go next

- [Services](/docs/services) — the lifecycle under test.
- [The timer flow](/docs/flow-time) — the rules the tests protect.
- [Pomodoro](/docs/machines/pomodoro) — the twin-state pattern worth testing
  explicitly.
- [Network handshake](/docs/machines/network) — the timeout-versus-event race.
