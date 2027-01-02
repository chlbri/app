# `@bemedev/app-contract`

Lightweight machine contracts for [`@bemedev/app`](https://github.com/chlbri/app).

A contract registers a state machine's JSON config and its types only. It never
contains option implementations (actions, guards, delays, actors), so it can be
shared with API layers and other consumers that only need the machine's typing
surface.

The package is self-contained: every type it needs is vendored inside
`@bemedev/app-contract`, and it does not import or re-export anything from
`@bemedev/app`.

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
pnpm add @bemedev/app-contract
```

---

## Usage

```typescript
// auth.fsm.ts
import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/typings';

export const authContract = createContract(
  {
    initial: 'idle',
    states: {
      idle: { on: { LOGIN: '/authenticated' } },
      authenticated: { initial: 'loading', states: { loading: {} } },
    },
  },
  {
    context: type({ count: 'number' }),
    pContext: type({ token: 'string' }),
    eventsMap: type({ LOGIN: 'undefined' }),
  },
);
```

The signature mirrors `createMachine(config, types)` from `@bemedev/app`, but the
`types` argument only accepts `context`, `pContext`, `eventsMap` and `actorsMap`
(including `promises` for promise actors). There is no `options` argument.

A named form is also available: `createContract('auth', config, types)`. The name is
type-level only — it selects the matching `Register` entry and is not part of the
returned object.

### Reading the contract types

```typescript
import type {
  ContractContextOf,
  ContractEventArgOf,
  ContractEventsOf,
  ContractOptionsOf,
  ContractPathsOf,
  ContractPContextOf,
} from '@bemedev/app-contract';

import { authContract } from './auth.contract';

type Paths = ContractPathsOf<typeof authContract>;
// '/' | '/idle' | '/authenticated' | '/authenticated/loading'

type Context = ContractContextOf<typeof authContract>; // { count: number }
type PrivateContext = ContractPContextOf<typeof authContract>; // { token: string }

type Events = ContractEventsOf<typeof authContract>;
type EventArg = ContractEventArgOf<typeof authContract>;
type Options = ContractOptionsOf<typeof authContract>; // MachineOptions
```

The returned object is frozen and has the shape
`{ config, types, descriptions, describe }`. It does not expose any machine runtime,
option implementation, or interpreter.

### Describing tokens

`describe` attaches human and agent-facing descriptions without polluting the config.
Calls are cumulative, and every category is typed by the contract:

```typescript
import { authContract } from './auth.contract';

authContract.describe({
  general: ['Authenticates a user'],
  states: { '/idle': ['Waits for a login attempt'] },
  actions: { login: ['Calls the auth API'] },
  events: { LOGIN: ['Raised by the login form'] },
});
```

The merged hierarchy is available on `contract.descriptions`, typed by
`DescriptionProps`. Machines created from the contract expose the same method and
return the machine for chaining.

A contract type carries three things: the `config`, the inferred `types` (`events`,
`eventMap`, `actorsMap`, `context`, `pContext`, `tags`, `paths`, and `optionNames`
for named contracts) and the type-only `options` surface returned by `createOptions`
(nothing is emitted at runtime).

There is a single options surface: action and guard signatures are synchronous, and
async work belongs to promise actors.

Named contracts narrow the option keys with the `Register` entry (`actions`,
`guards`, `delays`, `children`, `emitters`, `promises`). The registered identifiers
are also exposed as `optionNames` on the contract types surface.

`ContractOptionNamesOf` reads those identifiers, falling back to `RegisterOptions`
for unnamed contracts.

### Using a contract from a machine

A contract can be passed directly to `createMachine`:

```typescript
import { createMachine } from '@bemedev/app';

import { authContract } from './auth.contract';

export const authMachine = createMachine(authContract).createOptions(
  ({ action }) => ({ actions: { login: action(() => {}) } }),
);
```

The explicit form is still supported, and is useful when the machine is registered
under a name:

```typescript
export const authMachine = createMachine(
  'auth',
  authContract.config,
  authContract.types,
).createOptions(({ action }) => ({ actions: { login: action(() => {}) } }));
```

Contract-driven options are built without a machine instance, using `createOptions`
from `@bemedev/app-options`, then attached to the machine:

```typescript
import { createMachine } from '@bemedev/app';
import { createOptions } from '@bemedev/app-options';

const options = createOptions(authContract)(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));

const authMachine = createMachine(authContract);
authMachine.provideOptions(() => options);
```

---

## CLI compatibility

`@bemedev/app-cli` handles both machines and contracts in a single pass. It scans
`*.machine.ts` and `*.fsm.ts` files only, and a default-exported named
`createContract('name', ...)` call is parsed exactly like `createMachine(...)`. Both
register into the `@bemedev/app-contract` `Register` interface and are written to
`app.gen.ts`. The unnamed form is not discoverable, because it carries no name:

```bash
# Registers machines and contracts into app.gen.ts
npx app-cli generate
```

Creating a new empty `*.machine.ts` or `*.fsm.ts` file while `app-cli watch` is
running scaffolds a `createMachine` starter when `@bemedev/app` is installed in the
current package, and a `createContract` starter otherwise. Run `app-cli watch` to
regenerate types on change.

---

## Exports

| Export                   | Kind | Description                                                       |
| ------------------------ | ---- | ----------------------------------------------------------------- |
| `createContract`         | Fn   | Registers a JSON config plus types and returns a frozen contract. |
| `StatePaths`             | Type | Resolves every state path declared by a config.                   |
| `Contract`               | Type | Contract shape.                                                   |
| `CreateContract_F`       | Type | Function signature of `createContract`.                           |
| `CreateContractNamed_F`  | Type | Named signature, resolved through `Register`.                     |
| `CreateContractNoName_F` | Type | Unnamed signature, resolved from the config.                      |
| `Register`               | Type | Registry augmented with pre-resolved contract types.              |
| `RegisterType`           | Type | Full typing surface recorded for each registry entry.             |
| `RegisterOptions`        | Type | Option identifiers available for a registry entry.                |
| `TargetDef`              | Type | Registry path tree node.                                          |
| `ContractSchemas`        | Type | Schema map accepted by `createContract`.                          |
| `DescriptionProps`       | Type | Typed description hierarchy attached to a contract.               |
| `Helper`                 | Type | Description hierarchy for one token category.                     |
| `mergeDescriptions`      | Fn   | Merges a description hierarchy into another.                      |
| `ContractDescriptionsOf` | Type | Description hierarchy of a contract.                              |
| `ContractEventKeysOf`    | Type | Union of event names declared by a contract.                      |
| `ContractTypes`          | Type | Inferred typing surface shape.                                    |
| `MachineOptions`         | Type | Contract-aware machine options surface.                           |
| `AnyMachineOptions`      | Type | Base shape satisfied by every machine options surface.            |
| `MachineOptions2`        | Type | Registered machine options.                                       |
| `SimpleMachineOptions`   | Type | Loose machine options surface.                                    |
| `ContractConfigOf`       | Type | Machine JSON config.                                              |
| `ContractTypesOf`        | Type | Inferred types.                                                   |
| `ContractOptionsOf`      | Type | Machine options surface.                                          |
| `ContractOptionNamesOf`  | Type | Registered option identifiers of a named contract.                |
| `ContractEventsOf`       | Type | Union of typed event objects.                                     |
| `ContractEventTypeOf`    | Type | Union of event names.                                             |
| `ContractEventArgOf`     | Type | Accepted arguments when sending an event.                         |
| `ContractEventsMapOf`    | Type | Raw events map.                                                   |
| `ContractActorsMapOf`    | Type | Raw actors map.                                                   |
| `ContractContextOf`      | Type | Public context.                                                   |
| `ContractPContextOf`     | Type | Private context.                                                  |
| `ContractTagsOf`         | Type | Union of tags declared by the contract.                           |
| `ContractPathsOf`        | Type | Union of state paths.                                             |
| `ContractSyncOf`         | Type | Sync execution flag.                                              |
| `EventListOf`            | Type | Runtime event-name union excluding internal lifecycle events.     |
| `PromisesMap`            | Type | Map of promise names to promise factories.                        |
| `PromiseSourcesMap`      | Type | Promise sources correlated with the promise actor definitions.    |
| `PromiseReturn`          | Type | Resolved value type of a promise actor.                           |
| `PromiseError`           | Type | Rejected value type of a promise actor.                           |
| `SimpleCommonState`      | Type | Contract-agnostic common state fields.                            |
| `SimpleState`            | Type | Contract-agnostic state carrying the current event.               |
| `ExtendedRecord`         | Type | Record accepting registered keys plus arbitrary string keys.      |

The vendored machine types are exported from the same entry point: `CommonConfig2`,
`NodeConfig2`, `TransitionsConfig`, `EventObject`, `EventsMap`, `ActorsConfigMap`,
`PrimitiveObject`, `StandardOutput`, `inferT`, `DelayFunction2`, `DelayFunction3`,
and their supporting helper types. Import them from `@bemedev/app-contract` — no
`@bemedev/app` installation is required.

### Subpath exports

| Subpath                          | Content                                         |
| -------------------------------- | ----------------------------------------------- |
| `@bemedev/app-contract/bemedev`  | Re-exports of `@bemedev/app-utils-bemedev`.     |
| `@bemedev/app-contract/internal` | Internal config, edge and event helpers.        |
| `@bemedev/app-contract/registry` | The augmentable `Register` interface.           |
| `@bemedev/app-contract/typings`  | `@bemedev/typings` and its `helpers` namespace. |
| `@bemedev/app-contract/types`    | Type-only entry of the package.                 |

## License

MIT
