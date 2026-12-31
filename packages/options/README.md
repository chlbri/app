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

- **Async actions become entry actors**: asynchronous actions are replaced by
  **actors** that start when the state is **entered**, after all `entry` actions.
  Async actions no longer exist.
- **`register` registers the whole machine type**: `register` now registers the full
  machine type instead of only a subset of helper types.
- **Simplified typings**: the typing surface is simplified, so fewer generic
  parameters have to be named explicitly.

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
  {
    context: type({ count: 'number' }),
    eventsMap: type({ INC: 'never' }),
    sync: true,
  },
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

### Sync versus Async

The `sync` flag declared in the contract `types` decides which surface is injected:

| Contract             | Injected helpers | Options type           |
| -------------------- | ---------------- | ---------------------- |
| `sync: true`         | `SyncAddons`     | `SimpleMachineOptions` |
| absent / `undefined` | `AsyncAddons`    | `SimpleMachineOptions` |

Both surfaces expose the same helper names as the machine:

- guards: `isValue`, `isNotValue`, `isDefined`, `isNotDefined`, `guardBatch`
- actions: `assign`, `action`, `batch`, `_for`, `_while`, `_doWhile`, `filter`,
  `erase`, `sendTo`, `resend`, `forceSend`
- activities and timers: `pauseActivity`, `resumeActivity`, `stopActivity`,
  `pauseTimer`, `resumeTimer`, `stopTimer`

Asynchronous helpers additionally accept the `max`, `then` and `catch` options on
`assign`, `action` and `sendTo`.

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

A plugin utility is a pair of `sync` and `async` implementations:

```typescript
const retry = {
  sync: (times: number, action: () => unknown) => () => {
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
  async: async (times: number, action: () => Promise<unknown>) => {
    for (let index = 0; index < times; index++) {
      try {
        return await action();
      } catch {
        /* retry */
      }
    }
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
| `SyncAddons`          | Type | Helper surface of a `sync: true` contract.                  |
| `AsyncAddons`         | Type | Helper surface of an asynchronous contract.                 |
| `OptionsHelpers`      | Type | Alias of `ResolveHelpers`.                                  |
| `SyncOptionsHelpers`  | Type | Deprecated alias of `SyncAddons`.                           |
| `AsyncOptionsHelpers` | Type | Deprecated alias of `AsyncAddons`.                          |
| `OptionsHelper`       | Type | Callback signature, selected from the contract `sync` flag. |
| `AsyncOptions`        | Type | `max`, `then` and `catch` options of async helpers.         |
| `LegacyOptions`       | Type | `_legacy` accessor passed as the second callback argument.  |
| `UtilityPair`         | Type | Synchronous and asynchronous variants of one utility.       |
| `UtilityMap`          | Type | Map of utility names to descriptors.                        |
| `UtilityMode`         | Type | `'sync'` or `'async'`.                                      |
| `ResolveUtilities`    | Type | Projects a descriptor map to one mode.                      |
| _contract exports_    | All  | Every export of `@bemedev/app-contract`, re-exported as-is. |

## License

MIT
