---
title: 'Packages and dependencies'
summary:
  'The complete inventory of the workspace: the public packages, the internal support
  libraries, apps and test fixtures, plus every external peer or production
  dependency and the role it plays.'
kind: guide
level: advanced
tags:
  - reference
  - architecture
  - dependencies
date: '2025-11-30'
author: chlbri
order: 5
---

# Packages and dependencies

This article is the inventory of the monorepo. It answers two questions:

1. Which packages live inside the repository, and which ones belong to the public
   `@bemedev/app*` surface?
2. Which external libraries do those packages rely on at runtime, and why?

The source of truth is always the `package.json` files plus the pnpm catalog in
[`pnpm-workspace.yaml`](../../../pnpm-workspace.yaml). This page explains how those
declarations are organized, so a dependency added or removed later can be placed in
the right category.

---

## 1. The workspace at a glance

The workspace contains four kinds of projects:

| Kind                  | Count | Purpose                                                               |
| --------------------- | ----: | --------------------------------------------------------------------- |
| Public packages       |    10 | The published `@bemedev/app*` family.                                 |
| Internal support      |     2 | Packages bundled into a public package, never imported directly.      |
| Internal products     |     4 | The graph app, the React and Solid demos, and the documentation site. |
| Test fixture packages |     7 | Isolated workspaces exercising the public packages end to end.        |

### The ten public packages

| Package                        | Path                       | Role                                                                |
| ------------------------------ | -------------------------- | ------------------------------------------------------------------- |
| `@bemedev/app`                 | `packages/app`             | Core runtime: machines, interpreters, actors, actions and emitters. |
| `@bemedev/app-contract`        | `packages/contract`        | Machine config plus the derived typing surface, with no runtime.    |
| `@bemedev/app-options`         | `packages/options`         | `createOptions(contract)` and the implementation helpers.           |
| `@bemedev/app-plugins`         | `packages/plugins/core`    | Plugin runtime and the built-in utilities (`createUtilities`).      |
| `@bemedev/app-bemedev-plugins` | `packages/plugins/bemedev` | Optional plugins, currently the `swap` helper.                      |
| `@bemedev/app-cli`             | `packages/cli`             | CLI and AST parser generating ambient machine and contract types.   |
| `@bemedev/app-reactjs`         | `packages/reactjs`         | React hooks: `useService`, `useState`, `useCan`, `useIsInside`.     |
| `@bemedev/app-solidjs`         | `packages/solidjs`         | Solid primitives mirroring the React hooks.                         |
| `@bemedev/app-valibot`         | `packages/valibot`         | Valibot schemas validating machine configs.                         |
| `@bemedev/app-vitest`          | `packages/vitest`          | Declarative test sequences built with `constructTests`.             |

The dependency layers between them are described in
[`how-it-works.md`](./how-it-works.md).

---

## 2. Internal packages

"Internal" here means **not part of the public API a consumer installs directly**.
Some are bundled into a public package, some are applications, and some are test
fixtures.

### 2.1 Bundled support libraries

| Package                      | Path                     | Why it is internal                                                                                                                                                                    |
| ---------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@bemedev/interval3`         | `packages/interval3`     | Cancellable interval and timeout primitives. It is listed in `bundleDependencies` of `@bemedev/app` and re-exported through `@bemedev/app/bemedev`.                                   |
| `@bemedev/app-utils-bemedev` | `packages/utils/bemedev` | Internal type and utility kit (`toArray`, `partialCall`, `trueO`, `expandFn`, …). It is bundled into `@bemedev/app-contract` and re-exported through `@bemedev/app-contract/bemedev`. |

Both packages are built and versioned in the workspace, but consumers normally reach
their APIs through the public package that bundles them:

```typescript
// shared helpers, through the contract package
import { expandFn, toArray } from '@bemedev/app-contract/bemedev';
// interval3 primitives, through the core package
import { createInterval3 } from '@bemedev/app/bemedev';
```

`@bemedev/interval3` also keeps a standalone README and public export map, so it can
be used on its own. Because `@bemedev/app` bundles it, a consumer normally reaches
the timer lifecycle through the core package.

### 2.2 Applications and documentation

These projects consume the public packages but are never published:

| Project          | Package name                | Stack                                                | Role                                                             |
| ---------------- | --------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------- |
| `apps/graph-app` | `graph-app`                 | React, TanStack Start, React Flow                    | Interactive topology and graph editor built on React Flow.       |
| `apps/reactjs`   | `@bemedev/app-reactjs-demo` | React, TanStack Start, Faker, virtual lists          | Full React demo of the hooks and machine behavior.               |
| `apps/solidjs`   | `@bemedev/app-solidjs-demo` | Solid, TanStack Solid Start, Valibot                 | Full Solid demo of the primitives and machine behavior.          |
| `docs/tan-react` | `@bemedev/app-docs`         | React, TanStack Start, Tailwind, Content Collections | The documentation website that compiles this `markdown/` folder. |

The demos and the documentation site are integration consumers: they exercise the
same public entry points as an external application, which makes them useful as smoke
tests for packaging and peer-dependency changes.

### 2.3 Test fixture packages

The `packages/__tests__/*` workspaces are isolated fixture projects. They are not
part of the published family, even though most do not set `"private": true`; they use
generic names and version `0.0.1`.

| Fixture                        | Focus                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------- |
| `packages/__tests__/async`     | Async interpreters: children, composition, filter/erase, legacy options, subscribers. |
| `packages/__tests__/sync`      | Sync interpreters: the same scenarios plus assign maps and sync-only behavior.        |
| `packages/__tests__/contract`  | Contract creation, `app.contract.gen.ts` generation and CLI contract tests.           |
| `packages/__tests__/options`   | `createOptions`, plugin composition, sync/async modes and timers.                     |
| `packages/__tests__/utilities` | `createUtilities`, utility maps and option type-level assertions.                     |
| `packages/__tests__/helpers`   | Shared helper behavior and type tests (`*.test-d.ts`).                                |
| `packages/__tests__/valibot`   | Config validation against Valibot schemas.                                            |

Each fixture declares its own `app-cli generate` step in `pretest`, so these
workspaces also verify the generated ambient types in a realistic project.

### 2.4 Dependency direction

```mermaid
flowchart TD
  subgraph public [Public packages]
    APP["@bemedev/app"]
    CONTRACT["@bemedev/app-contract"]
    OPTIONS["@bemedev/app-options"]
    PLUGINS["@bemedev/app-plugins"]
    BPLUGINS["@bemedev/app-bemedev-plugins"]
    CLI["@bemedev/app-cli"]
    REACT["@bemedev/app-reactjs"]
    SOLID["@bemedev/app-solidjs"]
    VALIBOT["@bemedev/app-valibot"]
    VITEST["@bemedev/app-vitest"]
  end

  subgraph support [Bundled support]
    INTERVAL["@bemedev/interval3"]
    UTILS["@bemedev/app-utils-bemedev"]
  end

  subgraph products [Internal products]
    GRAPH["apps/graph-app"]
    REACTDEMO["apps/reactjs"]
    SOLIDDEMO["apps/solidjs"]
    DOCS["docs/tan-react"]
  end

  subgraph fixtures [Test fixtures]
    FIXTURES["packages/__tests__/*"]
  end

  APP --> OPTIONS
  APP --> CONTRACT
  APP --> INTERVAL
  OPTIONS --> PLUGINS
  OPTIONS --> CONTRACT
  PLUGINS --> CONTRACT
  BPLUGINS --> PLUGINS
  CONTRACT --> UTILS
  CLI --> APP
  CLI --> CONTRACT
  REACT --> APP
  SOLID --> APP
  VALIBOT --> CONTRACT
  VITEST --> APP
  GRAPH --> APP
  GRAPH --> REACT
  REACTDEMO --> APP
  REACTDEMO --> REACT
  SOLIDDEMO --> APP
  SOLIDDEMO --> SOLID
  DOCS --> APP
  DOCS --> REACT
  FIXTURES --> APP
  FIXTURES --> CLI
  FIXTURES --> VALIBOT
  FIXTURES --> VITEST
```

---

## 3. External dependencies of the published packages

The public packages distinguish two dependency kinds:

- **`dependencies` (prod)** — installed transitively with the package; the code needs
  them at runtime.
- **`peerDependencies` (peer)** — supplied by the host project. Peers express
  compatibility and prevent duplicate copies of a runtime the host already owns
  (React, Solid, Vitest, Valibot) or of a shared type/runtime kit.

In the table below, package names are shortened: `app` is `@bemedev/app`, `contract`
is `@bemedev/app-contract`, and so on. Ranges come from the pnpm catalog.

| External library             | Catalog range | Declared as                                                                                     | Role                                                                                                |
| ---------------------------- | ------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `@bemedev/better-promise`    | `^0.1.1`      | prod in `options`; peer in `app`                                                                | Promise helpers such as `withTimeout` and `anyPromises`, used by options and the async interpreter. |
| `@bemedev/better-set`        | `^0.2.1`      | prod in `cli`, `valibot`                                                                        | Set helper used by AST reducers and by config validation.                                           |
| `@bemedev/boolean-recursive` | `^0.0.3`      | prod in `options`; peer in `app`                                                                | Recursive boolean evaluation for sync and async option checks.                                      |
| `@bemedev/decompose`         | `^2.3.0`      | prod in `plugins`, `cli`; peer in `app`, `options`, `bemedev-plugins`, `reactjs`, `solidjs`     | State-path decomposition and recomposition used across config handling and bindings.                |
| `@bemedev/function-swap`     | `^0.2.5`      | prod in `bemedev-plugins`                                                                       | Argument remapping behind the optional `swap` plugin.                                               |
| `@bemedev/hook-wrapper`      | `^1.2.0`      | prod in `reactjs`                                                                               | Hook and render-prop adaptation used by `wrap` and `Wrapper`.                                       |
| `@bemedev/pipe`              | `^1.6.1`      | prod in `cli`                                                                                   | Pipeline composition used by the CLI reducers.                                                      |
| `@bemedev/react-sync`        | `^0.1.1`      | prod in `reactjs`                                                                               | `useSync` bridge between service subscriptions and React.                                           |
| `@bemedev/scheduler`         | `^1.2.1`      | prod in `app`                                                                                   | Scheduler created by the async interpreter.                                                         |
| `@bemedev/sleep`             | `^0.2.2`      | prod in `app`, `cli`; peer in `vitest`                                                          | Sleep helper re-exported by `app/bemedev` and used by CLI and test sequences.                       |
| `@bemedev/typings`           | `^1.5.0`      | prod in `contract`; peer in `app`, `options`, `plugins`, `bemedev-plugins`, `valibot`, `vitest` | Primitive-object and inference type kit exported through `contract/typings`.                        |
| `cmd-ts`                     | `^0.15.0`     | prod in `cli`                                                                                   | Command and subcommand parser and runner.                                                           |
| `fast-deep-equal`            | `^3.1.3`      | prod in `app`                                                                                   | Deep equality used to skip duplicate subscriber notifications and state updates.                    |
| `fast-glob`                  | `^3.3.3`      | prod in `cli`                                                                                   | Scans contract and machine source files.                                                            |
| `node-watch`                 | `^0.7.4`      | prod in `cli`                                                                                   | File watcher behind `app-cli watch`.                                                                |
| `ts-morph`                   | `^28.0.0`     | prod in `cli`                                                                                   | TypeScript AST parsing and code generation.                                                         |
| `react`                      | `^19.3.1`     | peer in `reactjs`                                                                               | The host React runtime.                                                                             |
| `solid-js`                   | `^1.9.19`     | peer in `solidjs`                                                                               | The host Solid runtime.                                                                             |
| `valibot`                    | `^1.5.0`      | peer in `valibot`                                                                               | Schema validation runtime.                                                                          |
| `vitest`                     | `5.1.2`       | peer in `vitest`                                                                                | Test runner used by `constructTests`.                                                               |

Two workspace packages are dependencies of public packages without appearing in this
table because they are **internal**: `@bemedev/app-options` is a prod dependency of
`@bemedev/app`, and `@bemedev/app-plugins` is a prod dependency of
`@bemedev/app-options` and `@bemedev/app-bemedev-plugins`. They are already part of
the published family.

### Why some libraries are peers

`@bemedev/decompose`, `@bemedev/boolean-recursive`, `@bemedev/better-promise` and
`@bemedev/typings` are peers of `@bemedev/app` because the core and its siblings must
share a single copy of those helpers at the type and runtime level.

Framework runtimes (`react`, `solid-js`), validation (`valibot`) and the test runner
(`vitest`) are peers for the same reason: the host application owns them, and a
second nested copy would break contexts, hooks or test discovery.

---

## 4. External dependencies of the internal products

The apps and the documentation site use a web stack that **never reaches a consumer
installing the library**. They are listed here to keep the workspace inventory
complete.

### 4.1 Routing, rendering and framework bindings

| External library                  | Catalog range | Used by                     | Role                                       |
| --------------------------------- | ------------- | --------------------------- | ------------------------------------------ |
| `@tanstack/react-router`          | `latest`      | graph app, React demo, docs | File-based routing for the React projects. |
| `@tanstack/react-start`           | `latest`      | graph app, React demo, docs | Server rendering and server functions.     |
| `@tanstack/react-devtools`        | `latest`      | graph app, React demo, docs | Development panel for the TanStack stack.  |
| `@tanstack/react-router-devtools` | `latest`      | graph app, React demo, docs | Route-tree inspector.                      |
| `@tanstack/solid-router`          | `1.170.43`    | Solid demo                  | File-based routing for Solid.              |
| `@tanstack/solid-start`           | `1.170.0`     | Solid demo                  | Server rendering for Solid.                |
| `react`                           | `^19.3.1`     | graph app, React demo, docs | React runtime.                             |
| `react-dom`                       | `^19.3.1`     | graph app, React demo, docs | React DOM renderer.                        |
| `solid-js`                        | `^1.9.19`     | Solid demo                  | Solid runtime.                             |
| `reactflow`                       | `11.11.4`     | graph app                   | Canvas rendering machine graphs and edges. |
| `react-virtuoso`                  | `^4.18.24`    | React demo                  | Virtualized lists.                         |
| `react-window`                    | `^2.5.4`      | React demo                  | Windowed list rendering.                   |
| `@faker-js/faker`                 | `^10.6.0`     | React demo                  | Mock data for the demo scenarios.          |
| `@solid-primitives/storage`       | `^5.0.1`      | Solid demo                  | Persistent storage primitive.              |
| `lucide-react`                    | `^1.84.0`     | graph app, React demo, docs | Icon set for React.                        |
| `lucide-solid`                    | `^1.84.0`     | Solid demo                  | Icon set for Solid.                        |

### 4.2 Styling and class composition

| External library           | Catalog range | Used by                     | Role                                                                  |
| -------------------------- | ------------- | --------------------------- | --------------------------------------------------------------------- |
| `tailwindcss`              | `^4.3.5`      | all apps and docs           | Utility-first CSS.                                                    |
| `@tailwindcss/vite`        | `^4.3.5`      | all apps and docs           | Tailwind integration for Vite.                                        |
| `tailwind-merge`           | `^3.7.1`      | all apps and docs           | Resolves conflicting Tailwind classes.                                |
| `clsx`                     | `^2.1.1`      | all apps and docs           | Conditional class-name composition.                                   |
| `cn`                       | `^0.5.2`      | graph app, React demo, docs | Compiled class-name merging, a drop-in for `clsx` + `tailwind-merge`. |
| `class-variance-authority` | `^0.7.1`      | graph app, React demo, docs | Variant-driven component class definitions.                           |

### 4.3 Server and build runtimes

| External library | Catalog range                               | Used by           | Role                                                       |
| ---------------- | ------------------------------------------- | ----------------- | ---------------------------------------------------------- |
| `nitro`          | `3.0.261103-rc`                             | all apps and docs | Server build and runtime for TanStack Start.               |
| `vinxi`          | `0.5.11`                                    | Solid demo        | Bundler and server runner for Solid Start.                 |
| `vite`           | `npm:@voidzero-dev/vite-plus-core@8.3.8001` | Solid demo        | Vite Plus core, declared as a production dependency there. |

Two external libraries are shared with the published packages rather than being
app-specific: `@bemedev/decompose` is also a prod dependency of the Solid demo, and
`@bemedev/hook-wrapper` is also a prod dependency of the React demo and the
documentation site. The apps also declare `@bemedev/typings` as a peer, matching the
type kit used by the public packages.

---

## 5. What a consumer actually installs

| Goal                          | Install                                              | Notes                                                                 |
| ----------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------- |
| Run machines                  | `@bemedev/app`                                       | Re-exports options and plugins; most projects need only this package. |
| Share a contract with an API  | `@bemedev/app-contract`                              | Pair it with `@bemedev/app` where machines are interpreted.           |
| Build options separately      | `@bemedev/app-options`                               | Brings `@bemedev/app-plugins` and the contract.                       |
| React bindings                | `@bemedev/app` + `@bemedev/app-reactjs` + `react`    | `react` is a peer.                                                    |
| Solid bindings                | `@bemedev/app` + `@bemedev/app-solidjs` + `solid-js` | `solid-js` is a peer.                                                 |
| Generate ambient types        | `@bemedev/app-cli`                                   | Install as a dev dependency; it peers on `app` and `contract`.        |
| Validate configs              | `@bemedev/app-valibot` + `valibot`                   | `valibot` is a peer.                                                  |
| Test machines                 | `@bemedev/app-vitest` + `vitest`                     | `vitest` is a peer.                                                   |
| Opt into optional plugins     | `@bemedev/app-bemedev-plugins`                       | Adds helpers such as `swap` on top of the plugin runtime.             |
| Timer primitives on their own | `@bemedev/interval3`                                 | Optional: `@bemedev/app` already bundles it.                          |
| Shared helper kit on its own  | `@bemedev/app-utils-bemedev`                         | Optional: `@bemedev/app-contract/bemedev` already exposes it.         |

---

## 6. How versions are managed

- **One catalog, many manifests.** Every external range lives in the `catalog:` block
  of `pnpm-workspace.yaml`. Packages reference it with `"catalog:"`, so a single edit
  moves the whole workspace.
- **Workspace links.** Internal packages use `"workspace:^"`. pnpm replaces that with
  the matching semver range when a package is published.
- **Bundled internals.** `@bemedev/app` lists `@bemedev/interval3` in
  `bundleDependencies`, and `@bemedev/app-contract` lists
  `@bemedev/app-utils-bemedev`. Their files ship inside the public tarball, so a
  consumer does not need to install the support package explicitly.
- **Peer flexibility.** The `overrides` block in `pnpm-workspace.yaml` (using the
  `:peer` selector) accepts any `vite` and `vitest` version, keeping the workspace
  testable against the current toolchain.
- **Freshness guard.** `minimumReleaseAge` delays most new releases by five minutes,
  while the `@bemedev/*`, Vite Plus, Oxlint, Oxfmt and Vitest scopes are excluded so
  the family can move immediately.

When you add an external dependency:

1. Add or update its range in the `catalog:` block.
2. Reference it as `"catalog:"` in the package manifest.
3. Decide whether it is a runtime dependency or a host-provided peer.
4. Update the relevant table in this article.

---

## 7. Where to go next

- Architecture and package layering: [`how-it-works.md`](./how-it-works.md)
- Terms such as `peer dependency`, `plugin` and `bundle`:
  [`glossary.md`](./glossary.md)
- Installation and peer-dependency questions: [`faq.md`](./faq.md)
- Per-package API references: the READMEs linked from the
  [documentation index](./README.md)
