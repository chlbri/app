---
name: rag
description:
  Generate a set of Markdown files that explain how the current repository is
  organized — whether it is a monorepo, how packages and apps relate, how things are
  used, and what each parameter/config folder (.github, .husky, .zed, .vscode,
  .devcontainer, .agents, etc.) is for. Use when asked to document, map or explain
  the repository structure or build a RAG-friendly knowledge base for it.
---

# Repository RAG documentation

Build a multi-file Markdown knowledge base that describes the repository as it
actually is. The goal is a small set of focused `*.md` files that a reader (or a RAG
indexer) can use to understand the repo layout, the packages, their relations, and
the purpose of every configuration/parameter folder.

## Output location

Write the generated files to `rag/` at the repository root. Create the directory if
it does not exist. Do not modify source code, dependencies, or configuration as part
of this task.

Produce at least these files (split further only if the repo is large):

| File                 | Content                                                                                                                          |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `rag/README.md`      | Short overview of the repo + index linking the other files                                                                       |
| `rag/monorepo.md`    | Is it a monorepo? Workspace globs, package graph, inter-package rules                                                            |
| `rag/packages.md`    | One section per package/app: name, role, entry points, deps, scripts                                                             |
| `rag/root-config.md` | Root config files: `package.json`, `tsconfig.json`, `vite.config.ts`, `.size-limit.ts`, `vitest.setup.ts`, `pnpm-workspace.yaml` |
| `rag/dot-folders.md` | Every dot-folder and its purpose (`.github`, `.husky`, `.zed`, `.vscode`, `.devcontainer`, `.agents`, …)                         |
| `rag/workflows.md`   | Root scripts, CI workflow, publish flow, common commands                                                                         |

## Discovery steps (do these before writing)

1. Read `pnpm-workspace.yaml` to get the workspace `packages` globs, the `catalog`,
   and any workspace settings (`nodeLinker`, `overrides`, `skills`).
2. Read the root `package.json` for `name`, `private`, `scripts`, `engines`,
   `packageManager`, and shared `devDependencies`.
3. Read root `tsconfig.json` and `vite.config.ts` (the `fmt`, `lint`, `run.tasks` and
   `test.projects` sections matter most).
4. List `apps/` and `packages/` and read every nested `package.json` and
   `vite.config.ts`. Prefer `find` / `list_directory` over guessing paths.
5. Inspect the package graph: which workspace packages depend on which (look for
   `workspace:` and package names in dependencies). Check whether a dependency uses
   `catalog:` and explain that convention.
6. Enumerate the dot-folders with `ls -la`, then open their files
   (`.github/workflows/*.yml`, `.husky/*`, `.zed/settings.json`, `.vscode/*.json`,
   `.devcontainer/devcontainer.json`, `.agents/skills/*`) and summarize what each one
   actually does.
7. List source files under each package/app `src/` and note entry points (`main`,
   `types`, `exports`, `src/index.ts`).

## Helper scripts

Dependency-free Node scripts live in `scripts/` next to this file. Run them with
plain `node` from the repository root:

```bash
# 1. Inventory the repo (JSON to stdout, or write/save it)
node .agents/skills/rag/scripts/scan.mjs --out /tmp/rag-inventory.json
node .agents/skills/rag/scripts/scan.mjs --md

# 2. Scaffold empty rag/ templates (keeps existing files unless --force)
node .agents/skills/rag/scripts/scaffold.mjs
node .agents/skills/rag/scripts/scaffold.mjs --force

# 3. Validate the generated rag/ docs
node .agents/skills/rag/scripts/validate.mjs
```

- `scan.mjs [--root <dir>] [--out <file>] [--md]` — reads `pnpm-workspace.yaml`
  (workspace globs + catalog), expands workspace members, reads each `package.json`,
  classifies dependencies (`catalog` / `workspace` / `version`), lists `src/` files,
  dot-folders, root files, TODO placeholders and catalog/workspace mismatches. Use
  its JSON or `--md` output as the source of truth before writing prose.
- `scaffold.mjs [--root <dir>] [--force]` — creates `rag/` with the six required
  files filled with section headings and `<!-- TODO: -->` markers.
- `validate.mjs [--root <dir>]` — checks required files exist and are non-empty,
  relative links resolve, code fences are balanced, and reports leftover TODOs as
  warnings; exits non-zero on errors.

## Writing rules

- Describe only what exists in the repository. Do not invent files, scripts or
  dependencies; verify every path, name and command you mention.
- Quote real values (ports, globs, script names, package names) and link related
  files with relative Markdown paths.
- Prefer a short Mermaid diagram for the package relation graph when there are two or
  more packages/apps.
- Explain the "why" of conventions (for example `catalog:` centralizes versions in
  `pnpm-workspace.yaml`; `workspace:^` links local packages).
- Call out placeholders that still need editing (for example TODOs in `package.json`
  names/descriptions/repository URLs).
- Keep each file focused; cross-link instead of duplicating content.
- Use fenced code blocks for commands and snippets.

## Template outline per file

`rag/README.md`

```md
# Repository overview

<one paragraph: what the repo is and its stack>

## Contents

- [Monorepo layout](./monorepo.md)
- [Packages and apps](./packages.md)
- [Root configuration](./root-config.md)
- [Dot-folders](./dot-folders.md)
- [Workflows and commands](./workflows.md)
```

`rag/monorepo.md`

- State whether the repo is a monorepo and how workspaces are declared.
- Table of workspace members with type (library app test) and path.
- Mermaid graph of dependencies.
- Dependency conventions: `catalog:`, `workspace:^`, placeholders to edit.

`rag/packages.md`

- One `##` per member: purpose, entry points, key source files, dependencies,
  scripts, publish status (`private` or not).

`rag/root-config.md`

- Root `package.json` summary (scripts table, engines, packageManager).
- `tsconfig.json` important compiler options.
- `vite.config.ts` — format, lint, tasks, test projects, coverage.
- `.size-limit.ts`, `vitest.setup.ts`, `pnpm-workspace.yaml` settings.

`rag/dot-folders.md`

- One `##` per folder with its files and purpose. Always cover `.github`, `.husky`,
  `.zed`; also cover `.vscode`, `.devcontainer`, `.agents` and any other parameter
  folders present.

`rag/workflows.md`

- Root scripts table, what CI runs, publish branches, and typical command sequences
  (install, check, test, build, release).

## Finish by

1. Re-listing the generated `rag/` files and confirming each links to valid targets.
2. Reporting the list of created files to the user.
