# `@bemedev/app-options`

Contract-driven option helpers for [`@bemedev/app`](https://github.com/chlbri/app).

`@bemedev/app-options` builds the object returned by `machine.createOptions` straight
from a [`@bemedev/app-contract`](../contract) contract. No machine instance is
needed: the contract already carries the JSON config and the type schemas, which is
everything the helpers require.

The package exposes one API:

- `createOptions` builds the object returned by `machine.createOptions`.

Plugins are plain records carried by the machine options, so there is no
library-level registry and two calls never leak utilities into each other. The plugin
types, including `AnyMachine`, `MergeOptions`, `UtilityPair` and the `Addons` map of
the default helpers, are exposed from `@bemedev/app-options/plugins`.

Both machine flavors are covered by the same API; the contract's `sync` flag selects
the synchronous or the asynchronous surface.

Every export of `@bemedev/app-contract` is also re-exported from the package root, so
a single import path covers the options and the contract surface.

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
pnpm add @bemedev/app-options @bemedev/app-contract
```

`@bemedev/app-contract` is a peer dependency, because contracts are shared between
libraries and the package re-exports its runtime.

## Breaking changes

`createUtility` and its builder (`add`, `use`, `build`, `resolve`) are removed. The
default helpers are implemented by `createOptions` itself. Plugins are plain records
carried by the machine options, so there is no plugin factory or plugin cache. The
`UtilityPlugin`, `UtilityBuilder`, `UtilityBuilderContext`, `UtilityInstance` and
`UtilityContext` types are gone.

---

## Usage

```typescript
// counter.fsm.ts
import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/typings';

export const counterContract = createContract(
  { initial: 'idle', states: { idle: { on: { INC: '/idle' } } } },
  { context: type({ count: 'number' }), eventsMap: type({ INC: 'never' }) },
);
```

```typescript
// counter.options.ts
import { createOptions } from '@bemedev/app-options';

import { counterContract } from './counter.contract';

export const counterOptions = createOptions(counterContract)(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));
```

`createOptions` is curried: `createOptions(contract)` returns the options callback
binder, exactly like `machine.createOptions(helper)`.

### A single helper surface

There is no mode split: the old `sync` flag is removed and every helper is
synchronous. The callback injects the same helper names as the machine:

- guards: `isValue`, `isNotValue`, `isDefined`, `isNotDefined`, `guardBatch`
- actions: `assign`, `action`, `batch`, `_for`, `_while`, `_doWhile`, `filter`,
  `erase`, `sendTo`, `resend`, `forceSend`
- activities and timers: `pauseActivity`, `resumeActivity`, `stopActivity`,
  `pauseTimer`, `resumeTimer`, `stopTimer`

Action helpers no longer accept async functions or the `AsyncOptions` (`max`, `then`,
`catch`) object; asynchronous work belongs to promise actors (`actors.promises`).
`SyncAddons`/`AsyncAddons` and `UtilityPair`, `UtilityMode`, `ResolveUtilities` are
kept as deprecated type aliases only.

### Applying the options

The produced object is the machine options surface, so it can be attached to a
machine created from the same contract:

```typescript
import { createMachine } from '@bemedev/app';

import { counterContract } from './counter.contract';
import { counterOptions } from './counter.options';

const machine = createMachine(counterContract);
machine.addOptions(() => counterOptions);
```

---

## Plugins

Plugins are part of the machine options, not of this package: pass them through the
`plugins` record carried by `MachineOptions<context>`. The engine builds the default
helpers only, with no plugin registry and no plugin cache.

A plugin utility is a plain map of helper implementations:

```typescript
const retry = {
  retry: (times: number, action: () => unknown) => () => {
    let last: unknown;
    for (let index = 0; index < times; index++) {
      try {
        return action();
      } catch (error) {
        last = error;
      }
    }
    throw last;
  },
};

const options = createOptions(contract)(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
  plugins: { retry },
}));
```

---

## Subpath exports

The runtime dependencies of the helpers are re-exported, so consumers of
`createOptions` do not need to install them directly:

| Subpath                                  | Re-exports                      |
| ---------------------------------------- | ------------------------------- |
| `@bemedev/app-options/contract`          | `@bemedev/app-contract`         |
| `@bemedev/app-options/bemedev`           | `@bemedev/app-contract/bemedev` |
| `@bemedev/app-options/decompose`         | `@bemedev/decompose`            |
| `@bemedev/app-options/boolean-recursive` | `@bemedev/boolean-recursive`    |
| `@bemedev/app-options/better-promise`    | `@bemedev/better-promise`       |

---

## Exports

| Export                | Kind | Description                                                 |
| --------------------- | ---- | ----------------------------------------------------------- |
| `createOptions`       | Fn   | Curried contract options factory.                           |
| `CreateOptions_F`     | Type | Function signature of `createOptions`.                      |
| `CreateOptionsWith`   | Type | Curried callable accumulating the provided options.         |
| `Addons`              | Type | Built-in helper map, re-exported from `./plugins/addons`.   |
| `SyncAddons`          | Type | Deprecated alias of `Addons`.                               |
| `AsyncAddons`         | Type | Deprecated alias of `Addons`.                               |
| `OptionsHelpers`      | Type | Alias of `ResolveHelpers`.                                  |
| `SyncOptionsHelpers`  | Type | Deprecated alias of `Addons`.                               |
| `AsyncOptionsHelpers` | Type | Deprecated alias of `Addons`.                               |
| `OptionsHelper`       | Type | Callback signature of the options helpers.                  |
| `LegacyOptions`       | Type | `_legacy` accessor passed as the second callback argument.  |
| `UtilityPair`         | Type | Deprecated pair type (sync/async helpers are identical).    |
| `UtilityMap`          | Type | Map of utility names to descriptors.                        |
| `UtilityMode`         | Type | Deprecated `'sync'                                          | 'async'` mode alias. |
| `ResolveUtilities`    | Type | Deprecated alias returning the helper map directly.         |
| _contract exports_    | All  | Every export of `@bemedev/app-contract`, re-exported as-is. |

## License

MIT
