# @bemedev/app-reactjs

ReactJS state hook binding for `@bemedev/app` state machines.

`@bemedev/app-reactjs` provides a lightweight hook to track and select state from a
`@bemedev/app` interpreter service inside ReactJS component trees.

<br/>

## Demo

Check out the live interactive demo on Vercel:
[https://bemedev-app-reactjs.vercel.app](https://bemedev-app-reactjs.vercel.app)

<br/>

## 5.0.0 — Upcoming breaking changes

> **BREAKING CHANGE**: version **5.0.0** of the `@bemedev/app` family introduces the
> following breaking changes. They are **not** part of the 4.5.x line.

- **Async actions become promise actors**: asynchronous actions, guards and child
  factories are replaced by **promise actors** that start when the state is
  **entered**, after all `entry` actions. Async actions, `AsyncOptions` and async
  predicates no longer exist.
- **Unified runtime**: `SyncMachine`/`AsyncMachine` and
  `SyncInterpreter`/`AsyncInterpreter` collapse into one `Machine` and one
  `Interpreter`; `sync: true` is removed and `send` is always synchronous.
- **`register` registers the whole machine type**: the `Register` entry now carries
  `context`, `pContext`, `eventMap`, `actorsMap`, `tags`, `paths`, `events` and
  `options`, so named `createContract('name', config)` /
  `createMachine('name', config)` calls are fully typed without a third argument.
- **Simplified typings**: the typing surface is simplified, so fewer generic
  parameters have to be named explicitly.

---

## 4.0.0 — Previous breaking changes

> **BREAKING CHANGE**: version **4.0.0** of the `@bemedev/app` family removed
> descriptions from machine configs.

| Surface     | 3.x                                                          | 4.0.0         |
| ----------- | ------------------------------------------------------------ | ------------- |
| Actions     | `'fetchUser'` or `{ name: 'fetchUser', description: '...' }` | `'fetchUser'` |
| States      | `description?: string`                                       | removed       |
| Actors      | `description?: string`                                       | removed       |
| Activities  | `description?: string`                                       | removed       |
| Transitions | `description?: string`                                       | removed       |

No token accepts `description` anymore — **including actions** — and the
`{ name, description }` (`Describer`) form is removed. Metadata is attached through
`describe` on contracts and machines, which returns the machine for chaining.

---

## Installation

```bash
npm install @bemedev/app-reactjs
# or
pnpm add @bemedev/app-reactjs
```

> **Requirements:** Node.js ≥ 24 · `@bemedev/app` ^4.1.3 · React ^19.3.1

<br/>

## Quick Start

```typescript
import { interpret } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { myMachine } from './my.machine';

const service = interpret(myMachine, { context: { count: 0 } });
service.start();

function MyComponent() {
  // `useService` returns the `state`, `can`, `isInside`, `effect`, `wrap` and
  // `Wrapper` helpers.
  const hooks = useService(service);

  // 1. Select a specific slice of context
  const count = hooks.state({ selector: s => s.context.count });

  // 2. Or track the active state value
  const stateValue = hooks.state({ selector: s => s.value });

  // 3. Or track the whole state object
  const state = hooks.state();

  // 4. Reactive event and state hierarchy queries
  const canStart = hooks.can('START');
  const isInsideIdle = hooks.isInside('idle');

  return (
    <div>
      <p>Count: {count}</p>
      <p>State: {JSON.stringify(stateValue)}</p>
      <p>Can start: {String(canStart)}</p>
      <p>Inside idle: {String(isInsideIdle)}</p>
    </div>
  );
}
```

<br/>

## Available Hooks

`useService` is the main entry. The package also exposes the standalone hooks
`useState`, `useCan` and `useIsInside`, plus the building blocks used internally.
Every module is reachable through a subpath:

| Import                             | Exports                                               |
| ---------------------------------- | ----------------------------------------------------- |
| `@bemedev/app-reactjs`             | `useService`, `createHooks`, `useState` and types     |
| `@bemedev/app-reactjs/useService`  | `useService`, `createHooks`                           |
| `@bemedev/app-reactjs/useState`    | `useState`                                            |
| `@bemedev/app-reactjs/useCan`      | `useCan`                                              |
| `@bemedev/app-reactjs/useIsInside` | `useIsInside`                                         |
| `@bemedev/app-reactjs/effect`      | `effect`                                              |
| `@bemedev/app-reactjs/wrap`        | `wrap`                                                |
| `@bemedev/app-reactjs/Wrapper`     | `Wrapper` and its prop types                          |
| `@bemedev/app-reactjs/types`       | `UseStateOptions`, `WrapperOptions`, ... (types only) |

The standalone hooks accept the same service object as `useService`:

```typescript
import { useState } from '@bemedev/app-reactjs';
import { useCan } from '@bemedev/app-reactjs/useCan';
import { useIsInside } from '@bemedev/app-reactjs/useIsInside';

const count = useState(service, { selector: state => state.context.count });
const canIncrement = useCan(service)('INCREMENT');
const isInside = useIsInside(service)('some.state');
```

`useCan` and `useIsInside` return a callable helper exposing `.or` and `.and`:

```typescript
const canLoad = useCan(service).or('FETCH', 'RETRY');
const insideLoading = useIsInside(service).and('authenticated', 'loading');
```

All subpath entries are ESM-only (`import` and `types` conditions).

<br/>

## API Reference

### `useService(service)`

Creates the service helpers that re-render whenever the interpreter transitions,
using deep comparison to prevent unnecessary renders.

`useService` is also exported as `createHooks`.

| Property   | Type                                | Description                                                              |
| ---------- | ----------------------------------- | ------------------------------------------------------------------------ |
| `state`    | `(options?: UseStateOptions) => T`  | Selects machine state or a context slice.                                |
| `can`      | `(...events: string[]) => boolean`  | Checks whether the given event(s) can be accepted (`can.or`, `can.and`). |
| `isInside` | `(...states: string[]) => boolean`  | Checks whether the machine is inside the given state hierarchies.        |
| `effect`   | `(selector, fn, options?) => void`  | Subscribes callbacks to the service through React effects.               |
| `wrap`     | `(selector, options?) => Component` | Builds a render-prop component receiving the selected state.             |
| `Wrapper`  | `(props) => ReactNode`              | Renders `children` with the selected state.                              |

### Render-prop helpers

`hooks.wrap(selector, options?)` returns a component whose `children` render function
receives the selected state:

```tsx
function Counter() {
  const hooks = useService(service);
  const Wrap = hooks.wrap(state => state.context.count);

  return <Wrap>{count => <p>Count: {count}</p>}</Wrap>;
}
```

`hooks.Wrapper` renders the same selection directly, without an intermediate
component:

```tsx
function Counter() {
  const hooks = useService(service);

  return hooks.Wrapper({
    selector: state => state.context.count,
    children: count => <p>Count: {count}</p>,
  });
}
```

#### Using hooks inside the render function

React hooks cannot be called from a render callback. With `hooks.Wrapper`, provide a
parameterless custom hook through the `hook` option instead: it runs inside the
component and its return value is forwarded as the **second** argument of the render
function.

```tsx
function Counter() {
  const hooks = useService(service);

  return hooks.Wrapper({
    selector: state => state.context.count,
    hook: () => {
      const [offset] = useState(10);
      return offset;
    },
    children: (count, offset) => <p>Total: {count + offset}</p>,
  });
}
```

When `hook` is omitted, `hooks.Wrapper` keeps a single `(data)` render argument.
`hooks.wrap` and `hooks.wrap.noParams` do not accept a `hook` option.

### `hooks.effect(selector, fn, options?)`

Subscribes a callback to the service through React effects. The `selector` projects
the machine state into a value of type `T`, and both `fn` and the `equals` option
depend on that return type. Selected values are compared with `equals` (defaults to
`deepEqual`), so `fn` only runs when the selected value changes. The subscription is
cleaned up when the component unmounts; the optional `hook` option runs whenever its
reference changes.

| Option        | Type              | Description                                                                          |
| ------------- | ----------------- | ------------------------------------------------------------------------------------ |
| `equals`      | `Dequal_F<T>`     | Equality comparator applied to values returned by `selector`.                        |
| `stateEquals` | `Dequal_F<State>` | Optional equality comparator applied to raw machine states before selection.         |
| `throttle`    | `number`          | Optional maximum call interval in milliseconds (mutually exclusive with `debounce`). |
| `debounce`    | `number`          | Optional inactivity delay in milliseconds (mutually exclusive with `throttle`).      |
| `hook`        | `() => any`       | Parameterless hook executed when its reference changes.                              |

A subscriber registered before the first `service.start()` receives the initial state
once at that start. Afterward it observes only changes that happen **after** the
subscription. Read `service.state` whenever you need the current value without
waiting for a transition.

```tsx
function Tracker() {
  const hooks = useService(service);

  hooks.effect(
    snapshot => snapshot.value,
    value => console.log('next state', value),
  );

  return null;
}
```

### `UseStateOptions`

| Option        | Type                  | Description                                                                                                   |
| ------------- | --------------------- | ------------------------------------------------------------------------------------------------------------- |
| `selector`    | `(state: State) => T` | Optional selector function projecting machine state into a sub-state slice.                                   |
| `equals`      | `Dequal_F<T>`         | Optional equality comparator function comparing previous and next selected state (defaults to `deepEqual`).   |
| `stateEquals` | `Dequal_F<State>`     | Optional equality comparator function comparing raw machine state before selection (defaults to `deepEqual`). |
| `throttle`    | `number`              | Optional maximum call interval in milliseconds (mutually exclusive with `debounce`).                          |
| `debounce`    | `number`              | Optional inactivity delay in milliseconds (mutually exclusive with `throttle`).                               |

Subscriptions created by `useState`, `effect`, `wrap`, `Wrapper` and `useService`
forward `throttle` and `debounce` to the underlying service subscriber. Only one of
the two may be set; non-positive values disable the strategy.

<br/>

## License

MIT
