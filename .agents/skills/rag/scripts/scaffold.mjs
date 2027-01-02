#!/usr/bin/env node
/**
 * Scaffolds the `rag/` documentation folder with empty section templates.
 *
 * Usage:
 *   node .agents/skills/rag/scripts/scaffold.mjs [--root <dir>] [--force]
 *
 * Without `--force`, existing files are kept untouched. Uses Node built-ins only.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function findRepoRoot(start) {
  let dir = path.resolve(start);
  while (true) {
    for (const marker of [
      'pnpm-workspace.yaml',
      'pnpm-workspace.yml',
      'lerna.json',
      'rush.json',
      '.git',
    ]) {
      if (existsSync(path.join(dir, marker))) return dir;
    }
    const pkgPath = path.join(dir, 'package.json');
    if (existsSync(pkgPath)) {
      try {
        if (JSON.parse(readFileSync(pkgPath, 'utf8')).workspaces) return dir;
      } catch {
        // Keep walking up.
      }
    }
    const parent = path.dirname(dir);
    if (parent === dir) return path.resolve(start);
    dir = parent;
  }
}

const DEFAULT_ROOT = findRepoRoot(__dirname);

const args = process.argv.slice(2);
function getArg(name, fallback) {
  const i = args.indexOf(name);
  if (i === -1) return fallback;
  return args[i + 1] ?? fallback;
}
const force = args.includes('--force');
const root = path.resolve(getArg('--root', DEFAULT_ROOT));
const outDir = path.join(root, 'rag');

const FILES = {
  'README.md': `# Repository overview

<!-- TODO: one paragraph describing what the repo is and its stack -->

## Contents

- [Monorepo layout and package relations](./monorepo.md)
- [Packages and apps](./packages.md)
- [Root configuration](./root-config.md)
- [Dot-folders and parameter folders](./dot-folders.md)
- [Workflows and commands](./workflows.md)
`,
  'monorepo.md': `# Monorepo layout and package relations

<!-- TODO: is this a monorepo? workspace globs, members, graph, conventions -->

## Workspace members

| Path | Name | Type | Published |
| --- | --- | --- | --- |
|  |  |  |  |

## Relations

<!-- TODO: mermaid graph and explanation of inter-package dependencies -->

## Dependency conventions

<!-- TODO: workspace:, catalog:, overrides, settings (only those actually used) -->

## Placeholders to update

<!-- TODO: TODOs and placeholder names/urls -->
`,
  'packages.md': `# Packages and apps

<!-- TODO: one "##" section per workspace member -->

## package-name

- **Name:**
- **Entry points:**
- **Source:**
- **Scripts:**
- **Dependencies:**
`,
  'root-config.md': `# Root configuration

## \`package.json\`

<!-- TODO: scripts table, packageManager, workspaces -->

## \`tsconfig.json\`

<!-- TODO: important compiler options -->

## Build configuration

<!-- TODO: formatter/linter/bundler config (for example vite.config.ts) -->

## Test configuration

<!-- TODO: test runner and coverage config -->

## Workspace configuration

<!-- TODO: workspace globs and settings (pnpm-workspace.yaml, package.json workspaces, lerna.json, …) -->
`,
  'dot-folders.md': `# Dot-folders and parameter folders

<!-- TODO: one "##" per folder present; remove headings that do not exist -->

## \`.github/\`

## \`.husky/\`

## \`.zed/\`

## \`.vscode/\`

## \`.devcontainer/\`

## \`.agents/\`
`,
  'workflows.md': `# Workflows and commands

## Typical commands

<!-- TODO: copy/paste command blocks -->

## Root scripts

<!-- TODO: table of root scripts and what they do -->

## Git hooks

<!-- TODO: pre-commit and commit-msg behavior -->

## CI workflows

<!-- TODO: CI, publish and release workflows -->

## Commit convention

<!-- TODO: summary of the repository's commit convention, if any -->
`,
};

mkdirSync(outDir, { recursive: true });

const created = [];
const skipped = [];
for (const [name, content] of Object.entries(FILES)) {
  const file = path.join(outDir, name);
  if (existsSync(file) && !force) {
    skipped.push(name);
    continue;
  }
  writeFileSync(file, content, 'utf8');
  created.push(name);
}

console.log(
  `Scaffolded rag/: ${created.length} created${
    created.length ? ` (${created.join(', ')})` : ''
  }, ${skipped.length} skipped${skipped.length ? ` (${skipped.join(', ')})` : ''}.`,
);
