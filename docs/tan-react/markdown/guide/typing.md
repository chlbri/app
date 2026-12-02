---
title: 'Typing & contracts'
summary:
  'Type schemas, event maps, inferred options, ambient registration and the optional
  contract/CLI pipeline.'
group: concepts
order: 9
tags:
  - typescript
  - contracts
---

## Types are part of the machine

`createMachine` takes a second argument that describes the data around the config:

```ts
import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export const machine = createMachine(config, {
  context: type({ count: 'number', message: 'string' }),
  eventsMap: type({ START: 'never', SELECT: { name: 'string', price: 'number' } }),
  sync: true,
});
```

That argument is not a cosmetic annotation. It is the source from which the machine
derives:

- the context type used by actions and guards;
- the payload type of every event;
- the legal event names and state paths;
- the tags available to selectors;
- the return type of `send` (sync or async).

Nothing is declared twice. Adding a key to `context` immediately changes every
callback that reads it.

## The schema vocabulary

The `type` helper comes from `@bemedev/app-contract/typings` (re-exported from
`@bemedev/typings`). The common forms:

| Form                  | Meaning                           |
| --------------------- | --------------------------------- |
| `'string'`            | A primitive string                |
| `'number'`            | A primitive number                |
| `'boolean'`           | A primitive boolean               |
| `'never'`             | No payload                        |
| `'undefined'`         | An undefined payload              |
| `{ key: 'string' }`   | A strict object                   |
| `array('string')`     | An array of strings               |
| `record('number')`    | A string-keyed map of numbers     |
| `partial({ … })`      | An object whose keys are optional |
| `union(...)`          | A union of schemas                |
| `litterals('a', 'b')` | A literal union                   |

Schemas compose. A payload can contain arrays, nested objects and unions; the
resulting `payload` type in a guard or action follows automatically.

## Events are typed at the call site

```ts
service.send('START'); // ok
service.send({ type: 'SELECT', payload: { name: 'Cola', price: 1.5 } }); // ok

// @ts-expect-error — SELECT requires a payload
service.send('SELECT');

// @ts-expect-error — price must be a number
service.send({ type: 'SELECT', payload: { name: 'Cola', price: '1.5' } });
```

The compiler catches both the missing payload and the wrong field type. This is the
main reason to define `eventsMap` even when the runtime itself does not need the
schema.

## Options are checked against the config

The `provideOptions` callback is typed by the machine's config. A guard or action
name that does not appear in the config is rejected, and a config name without an
implementation is surfaced as a type error.

```ts
machine.provideOptions(({ assign }) => ({
  actions: {
    // The key is checked against every action name used in the config.
    increment: assign('count', ({ context }) => context.count + 1),
  },
  guards: { canStart: ({ context }) => context.count < 3 },
}));
```

The same applies to delays. This is the practical meaning of "the contract is the
single source of truth": there is no second list of names to maintain.

## Sync versus async types

The `sync` flag is part of the type surface:

```ts
const syncMachine = createMachine(config, { /* … */, sync: true });
const syncService = interpret(syncMachine, { context });
syncService.send('START'); // returns void

const asyncMachine = createMachine(config, { /* … */ });
const asyncService = interpret(asyncMachine, { context });
await asyncService.send('START'); // returns a promise
```

The compiler prevents you from awaiting a synchronous `send`, and prevents you from
treating an asynchronous `send` as instantaneous. Framework bindings follow the same
split.

## Contracts and the CLI

The core runtime accepts the config and the schema directly, as in every gallery
page. For a larger project, the contract layer makes the same definition shareable
with layers that must not import the runtime:

```ts
import { createContract } from '@bemedev/app-contract';

export const authContract = createContract(config, {
  context: type({ count: 'number' }),
  eventsMap: type({ LOGIN: 'undefined' }),
});
```

The CLI can then parse `*.contract.ts` files and generate ambient registrations:

```bash
app-cli generate --contract   # writes app.contract.gen.ts
app-cli generate              # writes app.gen.ts for machine files
app-cli watch                 # regenerates on save
```

The generated files augment the `Register` interface, so a name such as `'auth'`
resolves to its full typing surface everywhere — options, events, context, tags and
paths — without an import chain between files. The contract itself remains free of
implementations and safe to share with an API layer.

This is optional. The small machines in this guide use the direct form because it has
fewer moving parts; the contract pipeline is there when a codebase needs generated
registration and cross-package type sharing.

## Reading type errors

Most type errors in this library are one of four things:

1. **An event payload mismatch.** The `eventsMap` schema and the `send` call
   disagree. Fix the schema or the call, not the machine.
2. **A missing context key.** `interpret` requires every key declared by `context`.
3. **An unknown action/guard/delay name.** The config references a name that
   `provideOptions` does not implement, or vice versa.
4. **A sync/async mismatch.** The machine is async but the action returns a promise
   inside a sync config, or the page treats `send` as synchronous.

The compiler message points at the config name in most cases. Start by checking the
schema; the implementation usually follows.

## Where to go next

- [Services](/docs/services) — the runtime types in action.
- [React bindings](/docs/react) — typed selectors and hooks.
- [Installation](/docs/installation) — the packages behind each import.
