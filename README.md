# @bemedev/app

A TypeScript monorepo for building **finite state machines** with a fully type-safe,
declarative API. Machines are written as pure data (states, transitions, guards,
actions), implementations are provided separately, and the typing surface is derived
from a **contract** — the single source of truth for the whole family.

The workspace ships nine published libraries, split by responsibility: a core
runtime, a contract layer, option helpers, framework bindings, and tooling for
generation, validation and tests.

## The 9 libraries

| Package                 | Location            | Role                                                                                                                                                |
| ----------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@bemedev/app`          | `packages/app`      | Core library: `createMachine`, `interpret`, actors, emitters, delays, guards. Also re-exports the options API, so most users import from here only. |
| `@bemedev/app-contract` | `packages/contract` | Lightweight contract: machine config plus its typing surface, with **no** implementations. Self-contained and shareable with API layers.            |
| `@bemedev/app-options`  | `packages/options`  | Contract-driven option helpers for `@bemedev/app` — option builders re-exported by the core library.                                                |
| `@bemedev/app-cli`      | `packages/cli`      | CLI and AST `parseTree` parser. Generates `app.gen.ts`, registering machines and contracts in ambient types (`generate`, `watch`).                  |
| `@bemedev/app-reactjs`  | `packages/reactjs`  | React hooks binding an interpreter service to components: `useService`, `useState`, `useCan`, `useIsInside`.                                        |
| `@bemedev/app-solidjs`  | `packages/solidjs`  | SolidJS primitives mirroring the hooks as signals: `createService`, `createState`, `createCan`, `createIsInside`.                                   |
| `@bemedev/app-valibot`  | `packages/valibot`  | Valibot schemas validating machine configs (targets, node kinds, transitions, actions, guards, actors) before instantiation.                        |
| `@bemedev/app-vitest`   | `packages/vitest`   | Declarative test-sequence generator for Vitest (`constructTests`), removing manual `await`/tick/assert boilerplate.                                 |
| `@bemedev/machines`     | `packages/machines` | Custom state machines built with `@bemedev/app` — 21 subpaths and a `machines` bin.                                                                 |

Two additional workspace packages support the nine above and are not published on
their own:

- `@bemedev/interval3` (`packages/interval3`) — cancellable interval whose delay is
  recomputed on every pass. It backs activities and delays in the `@bemedev/app`
  interpreter.
- `@bemedev/app-utils-bemedev` (`packages/utils/bemedev`) — internal type and helper
  kit (type helpers, `partialCall`, `toArray`, `trueO`, …). It is bundled into
  `@bemedev/app-contract` and re-exported from `@bemedev/app-contract/bemedev`.

## How they relate

Arrows mean "depends on / is built on top of":

```mermaid
flowchart TD
  subgraph tooling [Tooling and integrations]
    CLI["@bemedev/app-cli"]
    VITEST["@bemedev/app-vitest"]
    VALIBOT["@bemedev/app-valibot"]
    REACT["@bemedev/app-reactjs"]
    SOLID["@bemedev/app-solidjs"]
    MACHINES["@bemedev/machines"]
  end

  subgraph core [Core]
    APP["@bemedev/app"]
    OPTIONS["@bemedev/app-options"]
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
  MACHINES --> APP
  MACHINES --> CONTRACT
  MACHINES --> OPTIONS
  APP --> OPTIONS
  APP --> CONTRACT
  APP --> INTERVAL
  OPTIONS --> CONTRACT
  CONTRACT --> UTILS
```

Read bottom-up, the stack has three layers:

1. **Foundation** — `@bemedev/app-contract` holds the machine config and all derived
   types; `@bemedev/app-utils-bemedev` provides its type helpers and
   `@bemedev/interval3` provides the scheduling primitive.
2. **Core** — `@bemedev/app` interprets machines, while option building lives in
   `@bemedev/app-options`. Both are re-exported by `@bemedev/app`, which is why a
   single dependency is enough for most projects.
3. **Tooling and integrations** — the CLI generates the ambient registrations
   consumed by the contract and core types, `@bemedev/machines` catalogs ready-made
   example machines, `@bemedev/app-valibot` validates configs, `@bemedev/app-vitest`
   tests services, and the React/Solid bindings expose state to component trees.

A typical flow:

```text
*.machine.ts  ──(app-cli generate)──▶  app.gen.ts
      │
      ▼
createOptions(contract)(...)   ──▶  options (actions, guards, …)
      │
      ▼
createMachine(config, types).provideOptions(...)  ──▶  machine
      │
      ▼
interpret(machine)  ──▶  service  ──▶  React / Solid bindings
                                    └─▶  Vitest sequences
```

## Repository layout

- `packages/` — the nine published libraries, the internal `interval3` and
  `utils/bemedev` packages, and the `__tests__/` integration suites.
- `apps/` — `reactjs` and `solidjs` demos, `editor`, and `graph-app` for visualising
  machines.
- `docs/tan-react` — the TanStack Start documentation site.
- `vite.config.ts`, `vite.tasks.ts` — workspace-wide build, lint and test tasks, run
  through Vite+ (`vp`).

## Development

```bash
vp install          # install workspace dependencies
vp run pretest      # build the libraries
vp test             # run the test suites
vp check            # format, lint and type check
vp run ci           # full CI pipeline (install, pretest, lint, test, size)
```

Each package is built with `vp pack`; `vp run -r pack` builds them all.

## License

MIT
