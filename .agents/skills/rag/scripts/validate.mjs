#!/usr/bin/env node
/**
 * Validates the generated `rag/` documentation.
 *
 * Usage:
 *   node .agents/skills/rag/scripts/validate.mjs [--root <dir>]
 *
 * Checks:
 *   - required files exist and are non-empty
 *   - relative Markdown links resolve to existing files
 *   - fenced code blocks are balanced
 *   - files still contain TODO placeholders (as warnings)
 *
 * Exits with code 1 when any error is found. Uses Node built-ins only.
 */

import { existsSync, readFileSync, statSync } from 'node:fs';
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
const root = path.resolve(getArg('--root', DEFAULT_ROOT));
const docsDir = path.join(root, 'rag');

const REQUIRED = [
  'README.md',
  'monorepo.md',
  'packages.md',
  'root-config.md',
  'dot-folders.md',
  'workflows.md',
];

const errors = [];
const warnings = [];

if (!existsSync(docsDir) || !statSync(docsDir).isDirectory()) {
  errors.push(`Missing documentation folder: ${path.relative(root, docsDir)}`);
}

for (const name of REQUIRED) {
  const file = path.join(docsDir, name);
  if (!existsSync(file)) {
    errors.push(`Missing required file: rag/${name}`);
    continue;
  }
  const text = readFileSync(file, 'utf8');
  if (!text.trim()) {
    errors.push(`Empty file: rag/${name}`);
    continue;
  }

  // Balanced fenced code blocks.
  const fences = text.split(/\r?\n/).filter(line => /^```/.test(line.trim())).length;
  if (fences % 2 !== 0) {
    errors.push(`Unbalanced code fence (${fences} markers): rag/${name}`);
  }

  // Relative markdown links resolve.
  const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
  let m;
  while ((m = linkRe.exec(text)) !== null) {
    let target = m[1].trim();
    if (!target) continue;
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    target = target.split('#')[0];
    if (!target) continue;
    const resolved = path.resolve(path.dirname(file), target);
    if (!existsSync(resolved)) {
      errors.push(
        `Broken link in rag/${name}: "${m[1]}" -> ${path.relative(root, resolved)}`,
      );
    }
  }

  if (text.includes('<!-- TODO:')) {
    warnings.push(`rag/${name} still contains TODO placeholders`);
  }
}

if (warnings.length) {
  console.warn('Warnings:');
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length) {
  console.error('Errors:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `rag/ documentation OK (${REQUIRED.length} files, ${warnings.length} warning(s)).`,
);
