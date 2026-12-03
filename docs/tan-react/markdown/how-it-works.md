---
title: 'How the library works'
summary:
  'The pipeline from contract to app: the 10 libraries, the 3 layers, the CLI code
  generation and the interpreter lifecycle.'
kind: guide
level: intermediate
tags:
  - architecture
  - pipeline
date: '2025-11-30'
author: chlbri
order: 2
---

# How the library works

One idea drives the whole `@bemedev/app*` family:

> **Write machines as pure data, wire implementations separately, generate types
> automatically.**

This document walks that pipeline end to end — from a contract file to a running
React app — and explains how the ten libraries fit together.

---

## 1. The pipeline at a glance

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-hiw" role="img" viewBox="0 0 800 500" style="display:block;width:100%;height:auto">
<title>Library pipeline from contract to app</title>
<style>
#diagram-hiw text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-hiw .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-hiw .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-hiw .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-hiw .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-hiw .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-hiw .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-hiw .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-hiw .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-hiw .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-hiw .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-hiw-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="20" y="20" width="760" height="54" rx="10"/>
<rect class="box" x="20" y="110" width="760" height="54" rx="10"/>
<rect class="box" x="20" y="200" width="760" height="54" rx="10"/>
<rect class="box" x="20" y="290" width="760" height="54" rx="10"/>
<text class="code" x="380" y="47" text-anchor="end" dominant-baseline="central">*.contract.ts</text>
<path class="flow" d="M 400 47 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="47" text-anchor="start" dominant-baseline="central">app.contract.gen.ts</text>
<text class="note" x="440" y="30" text-anchor="middle" dominant-baseline="central">app-cli generate --contract</text>
<text class="code" x="380" y="137" text-anchor="end" dominant-baseline="central">createOptions(contract).use(plugin)(...)</text>
<path class="flow" d="M 400 137 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="137" text-anchor="start" dominant-baseline="central">options (actions, guards, …)</text>
<text class="code" x="380" y="227" text-anchor="end" dominant-baseline="central">createMachine(contract).provideOptions(...)</text>
<path class="flow" d="M 400 227 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="227" text-anchor="start" dominant-baseline="central">machine</text>
<text class="code" x="380" y="317" text-anchor="end" dominant-baseline="central">interpret(machine)</text>
<path class="flow" d="M 400 317 H 476" marker-end="url(#diagram-hiw-arrow)"/>
<text class="accent" x="500" y="317" text-anchor="start" dominant-baseline="central">service</text>
<path class="flow" d="M 400 74 V 106" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 400 164 V 196" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 400 254 V 286" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 400 344 V 384 H 230"/>
<path class="flow" d="M 400 384 H 570"/>
<path class="flow" d="M 230 384 V 410" marker-end="url(#diagram-hiw-arrow)"/>
<path class="flow" d="M 570 384 V 410" marker-end="url(#diagram-hiw-arrow)"/>
<rect class="box" x="80" y="414" width="300" height="46" rx="10"/><text class="small" x="230.0" y="437.0" text-anchor="middle" dominant-baseline="central">React / Solid bindings</text>
<rect class="box" x="420" y="414" width="300" height="46" rx="10"/><text class="small" x="570.0" y="437.0" text-anchor="middle" dominant-baseline="central">Vitest sequences</text></svg>
</figure>

Every arrow is a separate, replaceable step. The contract never imports the runtime;
the options never hard-code the machine; the bindings never touch the config.

---

## 2. The ten published libraries

| Package                        | Role                                                                                                                                                       |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@bemedev/app`                 | Core runtime: `createMachine`, `interpret`, actors, emitters, delays, guards. Re-exports the options and plugins APIs.                                     |
| `@bemedev/app-contract`        | The contract: machine config plus typing surface, **no** implementations. Self-contained, shareable with API layers.                                       |
| `@bemedev/app-options`         | `createOptions(contract)` — contract-driven option building without a machine instance. Re-exports the contract.                                           |
| `@bemedev/app-plugins`         | Plugin runtime and built-in addons (`createUtilities`, `same`). Plugins extend the utilities available to `createOptions`.                                 |
| `@bemedev/app-bemedev-plugins` | Optional plugins (currently `swap`), opted in explicitly with `use`.                                                                                       |
| `@bemedev/app-cli`             | CLI and AST `parseTree` parser. Generates `app.gen.ts` / `app.contract.gen.ts`, registering machines and contracts in ambient types (`generate`, `watch`). |
| `@bemedev/app-reactjs`         | React hooks: `useService`, `useState`, `useCan`, `useIsInside`.                                                                                            |
| `@bemedev/app-solidjs`         | Solid primitives: `createService`, `createState`, `createCan`, `createIsInside`.                                                                           |
| `@bemedev/app-valibot`         | Valibot schemas validating machine configs before instantiation.                                                                                           |
| `@bemedev/app-vitest`          | Declarative test-sequence generator (`constructTests`).                                                                                                    |

Two workspace packages support them without being published on their own:

- `@bemedev/interval3` — cancellable interval whose delay is recomputed on every
  pass; backs activities and delays in the interpreter.
- `@bemedev/app-utils-bemedev` — internal type and utility kit (`type` helpers,
  `partialCall`, `toArray`, `trueO`, …), bundled into `@bemedev/app-contract` and
  re-exported from `@bemedev/app-contract/bemedev`.

---

## 3. Three layers, bottom-up

```mermaid
flowchart TD
  subgraph tooling [Tooling and integrations]
    CLI["@bemedev/app-cli"]
    VITEST["@bemedev/app-vitest"]
    VALIBOT["@bemedev/app-valibot"]
    REACT["@bemedev/app-reactjs"]
    SOLID["@bemedev/app-solidjs"]
  end

  subgraph core [Core]
    APP["@bemedev/app"]
    OPTIONS["@bemedev/app-options"]
    PLUGINS["@bemedev/app-plugins"]
    BPLUGINS["@bemedev/app-bemedev-plugins"]
  end

  subgraph foundation [Foundation]
    CONTRACT["@bemedev/app-contract"]
    UTILS["@bemedev/app-utils-bemedev"]
    INTERVAL["@bemedev/interval3"]
  end

  CLI --> APP
  CLI --> CONTRACT
  REACT --> APP
  SOLID --> APP
  VITEST --> APP
  VALIBOT --> CONTRACT
  APP --> OPTIONS
  APP --> CONTRACT
  APP --> INTERVAL
  OPTIONS --> PLUGINS
  OPTIONS --> CONTRACT
  PLUGINS --> CONTRACT
  BPLUGINS --> PLUGINS
  CONTRACT --> UTILS
```

1. **Foundation** — `@bemedev/app-contract` holds the machine config and all derived
   types; `@bemedev/app-utils-bemedev` provides its type utilities;
   `@bemedev/interval3` provides the scheduling primitive.
2. **Core** — `@bemedev/app` interprets machines. Option building lives in
   `@bemedev/app-options`, which composes the plugin runtime from
   `@bemedev/app-plugins` (and optional plugins from `@bemedev/app-bemedev-plugins`).
   Both are re-exported by `@bemedev/app`, which is why a single dependency is enough
   for most projects.
3. **Tooling and integrations** — the CLI generates the ambient registrations
   consumed by the contract and core types, `@bemedev/app-valibot` validates configs,
   `@bemedev/app-vitest` tests services, and the React/Solid bindings expose state to
   component trees.

---

## 4. Step by step, with code

### Step 1 — the contract file

`auth.contract.ts` declares what can happen — states, transitions, event names — plus
the schemas that drive every derived type:

```typescript
import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';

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

The result is frozen: `{ config, types, descriptions, describe }`. No
implementations, no runtime — safe to share with an API layer.

### Step 2 — code generation

The CLI parses `*.contract.ts` files with its AST `parseTree` and writes
`app.contract.gen.ts`, which augments the `Register` interface:

```bash
npx @bemedev/app-cli generate --contract
```

From now on, the **name** `'auth'` resolves to the full typing surface everywhere —
options, events, context, tags, paths — without a single import chain between your
files. Machines work the same way: default-exported `createMachine('name', ...)`
calls in `*.machine.ts` / `*.fsm.ts` files are written to `app.gen.ts` by
`app-cli generate` (the default mode), and `app-cli watch` regenerates on save.

### Step 3 — the options

Implementations are built **from the contract alone**, so they can live next to your
API layer, be unit-tested, and be swapped without touching the config:

```typescript
import { createOptions } from '@bemedev/app-options';

const options = createOptions(authContract)(({ assign }) => ({
  actions: { login: assign('count', ({ context }) => context.count + 1) },
}));
```

Plugins extend the helper surface inside the factory: `.use(swapPlugin)` adds the
`swap` utility, for example.

### Step 4 — the machine

`createMachine` accepts the contract directly and attaches the options:

```typescript
import { createMachine } from '@bemedev/app';

export const authMachine = createMachine(authContract).addOptions(() => options);
```

Because `types.sync` was not set, this is an `AsyncMachine`. With `sync: true` you
get a `SyncMachine` whose `send` is synchronous. The machine is still inert — it is a
typed config holder plus an options surface.

### Step 5 — the interpreter

`interpret` brings the machine to life:

```typescript
import { interpret } from '@bemedev/app';

const service = interpret(authMachine, { context: { count: 0 } });
service.start();
await service.send('LOGIN');
service.value; // → 'authenticated'
```

The service owns the context, processes events, schedules `after` timers and
activities, subscribes to actors, notifies `subscribe(...)` listeners, and disposes
cleanly via `Symbol.asyncDispose`.

### Step 6 — the app

Framework bindings project the service into the render tree:

```tsx
import { useService } from '@bemedev/app-reactjs';

function LoginButton({ service }) {
  const hooks = useService(service);
  const value = hooks.state({ selector: s => s.value });
  const canLogin = hooks.can('LOGIN');
  return <button disabled={!canLogin}>Login ({value})</button>;
}
```

Solid mirrors this with `createService` / `createState` / `createCan` /
`createIsInside`. And the same service, unmodified, feeds the test suite:

```typescript
import { constructTests } from '@bemedev/app-vitest';
```

---

## 5. The interpreter lifecycle

1. **`interpret(machine, { context })`** — creates the service with fresh context.
   Status is `idle`; state is readable but the machine does not react yet.
2. **`start()`** — enters the initial path: entry actions run, state-scoped actors
   and activities start, `after` timers arm, `always` transitions are evaluated.
3. **`send(event, payload?)`** — the only way to trigger work. Guards and actions run
   synchronously (sync machines) or as a promise chain (async machines).
4. **`stop()`** — cancels timers and activities, disposes actors. The state remains
   readable; `start()` can bring the service back.
5. **`Symbol.asyncDispose`** — the structured way to end a service inside `using` /
   `await using` blocks.

During all of this, `subscribe(...)` listeners (and the React/Solid bindings) receive
every state change, with **deep comparison** preventing useless re-renders.

---

## 6. The design rules

These rules hold across every package and explain most API decisions:

1. **Configs are pure data.** Serialisable, clonable, diffable — a machine config
   never imports side-effects.
2. **Names, not references.** Actions, guards, delays and actors are strings in the
   config, so implementations are swappable and the CLI can statically extract every
   name to generate precise types.
3. **The contract is the single source of truth.** Every machine and interpreter
   class is parameterized by the contract only — no class declares its own `Events`,
   `Tags` or context type parameter.
4. **Sync is opt-in.** Async is the default runtime; `sync: true` trades async actors
   and awaits for instantaneous, synchronous event processing.
5. **Descriptions are metadata, not config.** Since 4.0.0, `describe(...)` attaches
   human- and agent-facing prose without polluting the pure data — the family's focus
   on AI agents as first-class consumers of machine definitions.

---

## 7. Where to go next

- Live machines, running inside the documentation site:
  [`../tan-react`](../tan-react) — see the **roadmap** section of the home page for
  this pipeline rendered as an animated, interactive machine.
- Concept reference: [`statechart.md`](./statechart.md)
- Terms reference: [`glossary.md`](./glossary.md)
- Questions: [`faq.md`](./faq.md)
