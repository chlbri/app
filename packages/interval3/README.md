# `@bemedev/interval3`

<br/>

A cancellable interval for Node.js whose delay is **recomputed on every pass**.
Instead of scheduling a native `setInterval` once and for all, `@bemedev/interval3`
arms a single `setTimeout` per pass: it calls the `interval` function, waits for the
returned number of milliseconds, then performs the action and arms the next pass.

It also provides `Timeout3`, a cancellable one-shot timer built on the same `Timer3`
lifecycle: start it, pause it to cancel the pending timeout, resume it to arm a fresh
one, or dispose it.

<br/>

## Installation

```bash
# Using npm
npm install @bemedev/interval3
```

```bash
# Using bun
bun add @bemedev/interval3
```

```bash
# Using pnpm
pnpm add @bemedev/interval3
```

```bash
# Using yarn
yarn add @bemedev/interval3
```

<br/>

## Difference with `@bemedev/interval2`

| Concern    | `@bemedev/interval2`                   | `@bemedev/interval3`                          |
| ---------- | -------------------------------------- | --------------------------------------------- |
| `interval` | A `number` of milliseconds             | A `() => number` function                     |
| `timeout`  | A `number` of milliseconds             | A `() => number` function                     |
| Scheduling | `setInterval` handle                   | Chained `setTimeout`, one pass at a time      |
| Delay      | Fixed once at creation                 | Recomputed on every pass                      |
| Pause      | Clears the handle, keeps the remainder | Clears the pending timeout, no remainder kept |

Because the delay is computed just before each pass is armed, the interval can follow
a changing environment (backoff, adaptive polling, a signal, metrics, …).

<br/>

## Timeout3

`Timeout3` shares the `Timer3` lifecycle but fires its callback at most once per
start. A single timeout is armed on every start, pausing cancels it and keeps the
duration left, and resume arms a timeout for that remainder. The duration is computed
by a `() => number` function invoked on every fresh start. Once the callback has run,
the state returns to `'idle'` so the timeout can be started again. An optional
`pauser` predicate can prevent a timeout from being armed.

<br/>

## Usage

```typescript
import { createInterval3 } from '@bemedev/interval3';

const random = () => Math.ceil(Math.random() * 1_000);

const interval = createInterval3({
  id: 'my-interval',
  // Called on every pass, right before the pass is armed.
  interval: random,
  callback: () => {
    console.log('Interval executed');
  },
});

interval.start();
interval.pause();
interval.resume();

const renewed = interval.renew({ interval: () => 2_000 });

interval.dispose();
```

### Timeout

```typescript
import { createTimeout3 } from '@bemedev/interval3';

const timeout = createTimeout3({
  id: 'my-timeout',
  // Called when a fresh timeout is armed, defaults to () => 1_000.
  timeout: () => 2_000,
  callback: () => {
    console.log('Timeout executed');
  },
});

timeout.start();
timeout.pause(); // Cancels the pending timeout and keeps the remaining duration.
timeout.resume(); // Arms a timeout for the remaining duration.

const renewed = timeout.renew({ timeout: () => 500 });

timeout.dispose();
```

<br/>

## API Reference

### `createInterval3(params)` / `createInterval(params)` / `create(params)`

All three names reference the same factory.

#### `IntervalParams`

- **`id`** (`string`, mandatory): unique identifier of the instance.
- **`callback`** (`Cb`, mandatory): action performed after each delay.
- **`interval`** (`TimerFn`, mandatory): function returning the delay in
  milliseconds, invoked on every pass.
- **`maxTicks`** (`number`, optional): maximum tick count before an automatic pause,
  defaults to `10_000` and is clamped to at least `1`.
- **`pauser`** (`PauserListener`, optional): predicate
  `({ state, ticks, interval }) => boolean`, returning `true` pauses the interval.

#### Instance members

- **`start()`**: starts or resumes the interval, returns the current `TimerState`.
- **`pause()`**: pauses the interval, returns the current `TimerState`. The pending
  pass is cancelled, it is not performed.
- **`resume()`**: alias for `start()`.
- **`renew(params: RenewIntervalParams)`**: returns a new instance, only `id` is
  required and the other options default to the current ones.
- **`subscribe(listener: IntervalListener)`**: listens to `(state, ticks)` changes
  and returns an unsubscribe function.
- **`dispose()`** / **`[Symbol.dispose]()`** / **`[Symbol.asyncDispose]()`**: marks
  the instance as `'disposed'` and clears subscribers.
- **`state`**: `'idle' | 'active' | 'paused' | 'disposed'`.
- **`ticks`**: number of executed callbacks.
- **`interval`**: the current delay computer.
- **`maxTicks`**: the configured tick limit.
- **`pauser`**: the configured pauser, if any.
- **`subscribed`**: `true` when at least one listener is registered.

<br/>

### `createTimeout3(params)` / `createTimeout(params)`

Both names reference the same factory.

#### `TimeoutParams`

- **`id`** (`string`, mandatory): unique identifier of the instance.
- **`callback`** (`Cb`, mandatory): action performed when the timeout fires.
- **`timeout`** (`TimerFn`, optional): function returning the duration in
  milliseconds, invoked on every fresh start; defaults to `() => 1_000` and is
  clamped to at least `0`.
- **`pauser`** (`TimeoutPauserListener`, optional): predicate
  `({ state, timeout }) => boolean`, returning `true` keeps the timeout paused
  instead of arming it.

#### Instance members

- **`start()`**: starts or resumes the timeout, returns the current `TimerState`.
- **`pause()`**: pauses the timeout, returns the current `TimerState`. The pending
  timeout is cancelled and the remaining duration is kept.
- **`resume()`**: alias for `start()`. The timeout is armed for the duration left
  when it was paused.
- **`renew(params: RenewTimeoutParams)`**: returns a new instance, only `id` is
  required and the other options default to the current ones.
- **`subscribe(listener: TimeoutListener)`**: listens to `state` changes and returns
  an unsubscribe function.
- **`dispose()`** / **`[Symbol.dispose]()`** / **`[Symbol.asyncDispose]()`**: marks
  the instance as `'disposed'`, clears the pending timeout and clears subscribers.
- **`state`**: `'idle' | 'active' | 'paused' | 'disposed'`. It returns to `'idle'`
  after the callback has run.
- **`timeout`**: the configured duration computer.
- **`pauser`**: the configured pauser, if any.
- **`subscribed`**: `true` when at least one listener is registered.

<br/>

## Package exports

| Export Subpath                | Content                                                    |
| ----------------------------- | ---------------------------------------------------------- |
| `@bemedev/interval3`          | Interval and timeout factories and types                   |
| `@bemedev/interval3/interval` | `createInterval3`, `createInterval`, `create`, `Interval3` |
| `@bemedev/interval3/timeout`  | `createTimeout3`, `createTimeout`, `create`, `Timeout3`    |
| `@bemedev/interval3/timer`    | Abstract base class `Timer3`                               |
| `@bemedev/interval3/types`    | TypeScript type definitions                                |
| `@bemedev/interval3/helpers`  | Re-export of `@bemedev/sleep`                              |

<br/>

## Licence

MIT

<br/>

## Author

chlbri (bri_lvi@icloud.com)

[My github](https://github.com/chlbri?tab=repositories)
