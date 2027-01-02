# `@bemedev/app-cli`

CLI tool and AST `parseTree` parser for
[`@bemedev/app`](https://github.com/chlbri/app).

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
pnpm add -D @bemedev/app-cli
```

Or using npm / yarn:

```bash
npm install -D @bemedev/app-cli
# or
yarn add -D @bemedev/app-cli
```

---

## CLI Usage

The CLI binary `app-cli` scans your workspace for machine definition files
(`*.machine.ts`, `*.fsm.ts`), parses their configurations using AST traversal, and
generates ambient type definitions registering them into `@bemedev/app-contract`'s
`Register` interface. Both `createMachine` calls from `@bemedev/app` and
`createContract` calls from `@bemedev/app-contract` are discovered in a single pass,
because contracts are incorporated inside `@bemedev/app`. Every entry is written to
`app.gen.ts`.

```bash
npx app-cli <command> [options]
```

### 1. `generate`

Performs a one-time generation of `app.gen.ts` by discovering and parsing all machine
files in the workspace.

#### How it works:

1. **Discovery**: Searches for all files matching `*.machine.ts` and `*.fsm.ts`
   (ignoring excluded directories such as `node_modules`, `dist`, `lib`).
2. **Extraction & AST Analysis**: Uses `ts-morph` and the internal `parseTree`
   utility to extract machine names, initial states, target paths, events, options,
   and context types (`pContext`). Both `createMachine` and `createContract`
   factories are supported. Imported configurations, `satisfies` expressions and
   parenthesized expressions are evaluated, and when a call omits its third `types`
   argument the matching entry from the existing `app.gen.ts` is preserved.
3. **Type Emission**: Generates a strongly typed module declaration in `app.gen.ts`
   augmenting `@bemedev/app-contract`'s `Register` interface, written atomically
   through a temporary file then renamed into place.
4. **Cleanup**: Automatically removes the generated file (`app.gen.ts`) if all
   scanned files are deleted or no valid entries are found.

#### Options:

| Option                 | Short | Description                                                                  | Default                                     |
| ---------------------- | ----- | ---------------------------------------------------------------------------- | ------------------------------------------- |
| `--cwd <path>`         | `-c`  | The directory where machine files are searched.                              | Current working directory (`process.cwd()`) |
| `--excludes <dirs...>` | `-e`  | List of directories or glob patterns to ignore during file discovery.        | `['node_modules', 'dist', 'lib']`           |
| `--dry-run`            | `-d`  | Prints the generated module declaration to `stdout` without writing to disk. | `false`                                     |

#### Examples:

```bash
# One-time generation in current directory
npx app-cli generate

# Custom working directory
npx app-cli generate -c ./src

# Exclude additional folders
npx app-cli generate -e temp coverage

# Dry-run inspection
npx app-cli generate --dry-run
```

---

### 2. `watch` (Alias: `dev`)

Starts a persistent file watcher that monitors machine files and dynamically
regenerates `app.gen.ts` whenever changes occur.

#### How it works:

1. **Initial Build**: Executes an initial full generation on launch.
2. **File Monitoring**: Uses `node-watch` to recursively monitor `*.machine.ts` and
   `*.fsm.ts` files in real-time.
3. **Debounced Regeneration**: Debounces changes (300ms delay) to handle file saving
   sequences smoothly.
4. **Auto-Scaffolding**: Automatically populates newly created empty `.machine.ts`
   and `.fsm.ts` files with starter boilerplate code. The CLI checks whether
   `@bemedev/app` is installed in the nearest `package.json` (at package level, not
   monorepo level): when it is, a `createMachine(...)` starter is written; otherwise
   a `createContract(...)` starter is written.
5. **Clean Shutdown**: Listens for `SIGINT` (`Ctrl+C`) to terminate the watcher
   gracefully.

#### Options:

| Option                 | Short | Description                                            | Default                                     |
| ---------------------- | ----- | ------------------------------------------------------ | ------------------------------------------- |
| `--cwd <path>`         | `-c`  | The directory to watch for machine file modifications. | Current working directory (`process.cwd()`) |
| `--excludes <dirs...>` | `-e`  | List of directories to exclude from watcher events.    | `['node_modules', 'dist', 'lib']`           |

#### Examples:

```bash
# Start watch mode during development
npx app-cli watch

# Use the dev alias
npx app-cli dev

# Watch a specific directory
npx app-cli watch -c ./packages/feature
```

---

## Programmatic API

In addition to CLI commands, `@bemedev/app-cli` exports AST parser utilities for
programmatic integration, plus the `cli` definition itself for embedding the commands
in another `cmd-ts` program:

```typescript
import { cli, parseTree } from '@bemedev/app-cli';
import type { ParseTree_F, ConfigPaths, ParseTreeContext } from '@bemedev/app-cli';

// Extract state paths, targets, and structure from machine config AST nodes
const tree = parseTree(configNode);
```

---

## Registry

The CLI registers both machines and contracts into the single `Register` interface
exported by `@bemedev/app-contract`. Because contracts are incorporated inside
`@bemedev/app`, there is no separate registry to duplicate: generated declarations
always target `@bemedev/app-contract`.

---

## License

[MIT](./LICENSE)
