#!/usr/bin/env node
/**
 * Repository inventory scanner for the `rag` skill.
 *
 * Usage:
 *   node .agents/skills/rag/scripts/scan.mjs [--root <dir>] [--out <file>] [--md]
 *
 * Produces a JSON inventory (workspace members, package metadata, dependency
 * classification, catalog names, dot-folders, root files and warnings) that the
 * agent can read before writing the `rag/*.md` files. Uses Node built-ins only.
 */

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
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
const hasFlag = name => args.includes(name);

const root = path.resolve(getArg('--root', DEFAULT_ROOT));
const outPath = getArg('--out', null);
const asMarkdown = hasFlag('--md');

const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  '.pnpm-store',
  '.coverage',
  'dist',
  'build',
  'lib',
  '.output',
  '.nitro',
  '.tanstack',
  '.DS_Store',
]);

const DEP_GROUPS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
];

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function readText(file) {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return null;
  }
}

function readJson(file) {
  const text = readText(file);
  if (text == null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Return the pnpm workspace file and its contents when present. */
function readPnpmWorkspace() {
  for (const name of ['pnpm-workspace.yaml', 'pnpm-workspace.yml']) {
    const text = readText(path.join(root, name));
    if (text != null) return { name, text };
  }
  return null;
}

/** Extract the `packages:` glob list from a pnpm workspace file. */
function parsePnpmGlobs(text) {
  const globs = [];
  let inPackages = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (/^packages:\s*$/.test(line)) {
      inPackages = true;
      continue;
    }
    if (/^packages:\s*\[/.test(line)) {
      line
        .replace(/^packages:\s*\[|\]\s*$/g, '')
        .split(',')
        .map(item => item.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean)
        .forEach(item => globs.push(item));
      inPackages = false;
      continue;
    }
    if (!inPackages) continue;
    if (line.startsWith('-')) {
      globs.push(
        line
          .slice(1)
          .trim()
          .replace(/^['"]|['"]$/g, ''),
      );
    } else if (/^[^\s][^:]*:/.test(line)) {
      inPackages = false;
    }
  }
  return globs;
}

/**
 * Read workspace globs from any common workspace layout:
 * pnpm-workspace.yaml/yml, package.json `workspaces` (npm/yarn/bun), or lerna.json.
 */
function readWorkspaceInfo() {
  const pnpm = readPnpmWorkspace();
  if (pnpm) {
    const globs = parsePnpmGlobs(pnpm.text);
    if (globs.length) return { source: pnpm.name, globs };
  }

  const rootPkg = readJson(path.join(root, 'package.json'));
  if (rootPkg) {
    const workspaces = rootPkg.workspaces;
    const globs = Array.isArray(workspaces)
      ? workspaces
      : Array.isArray(workspaces?.packages)
        ? workspaces.packages
        : [];
    if (globs.length) return { source: 'package.json workspaces', globs };
  }

  const lerna = readJson(path.join(root, 'lerna.json'));
  if (lerna && Array.isArray(lerna.packages) && lerna.packages.length) {
    return { source: 'lerna.json', globs: lerna.packages };
  }

  return { source: null, globs: [] };
}

/** Extract catalog dependency names from pnpm-workspace.yaml. */
function readCatalogNames() {
  const pnpm = readPnpmWorkspace();
  if (!pnpm) return [];
  const text = pnpm.text;
  const names = [];
  let inCatalog = false;
  for (const raw of text.split(/\r?\n/)) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (/^catalog:\s*$/.test(trimmed)) {
      inCatalog = true;
      continue;
    }
    if (!inCatalog) continue;
    if (!/^[\s]/.test(raw)) {
      inCatalog = false;
      continue;
    }
    const m = raw.match(/^\s+(['"]?)([^'":]+)\1\s*:/);
    if (m) names.push(m[2].trim());
  }
  return names;
}

/** Extract a handful of top-level scalar settings from pnpm-workspace.yaml. */
function readWorkspaceSettings() {
  const pnpm = readPnpmWorkspace();
  if (!pnpm) return {};
  const text = pnpm.text;
  const settings = {};
  for (const key of [
    'nodeLinker',
    'minimumReleaseAge',
    'packageManager',
    'saveExact',
  ]) {
    const m = text.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
    if (m) settings[key] = m[1].trim().replace(/^['"]|['"]$/g, '');
  }
  return settings;
}

function isDir(p) {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
}

/** Expand a simple workspace glob (supports `*` and `**`). */
function expandPattern(pattern) {
  const segments = pattern.split('/').filter(Boolean);
  let current = [''];
  for (const seg of segments) {
    const next = [];
    for (const base of current) {
      const abs = path.join(root, base);
      if (!isDir(abs)) continue;
      if (seg === '**') {
        for (const d of walkDirs(abs)) {
          next.push(toPosix(path.relative(root, d)));
        }
      } else if (seg.includes('*')) {
        const re = new RegExp(
          '^' + seg.split('*').map(escapeRegExp).join('.*') + '$',
        );
        for (const e of readdirSync(abs, { withFileTypes: true })) {
          if (e.isDirectory() && re.test(e.name)) {
            next.push(path.join(base, e.name));
          }
        }
      } else {
        const candidate = path.join(base, seg);
        if (isDir(candidate)) next.push(path.join(base, seg));
      }
    }
    current = next;
  }
  return current;
}

function walkDirs(dir, acc = []) {
  acc.push(dir);
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const e of entries) {
    if (!e.isDirectory() || SKIP_DIRS.has(e.name)) continue;
    walkDirs(path.join(dir, e.name), acc);
  }
  return acc;
}

function walkFiles(dir, { maxDepth = 8, skip = SKIP_DIRS } = {}) {
  const out = [];
  const stack = [{ dir, depth: 0 }];
  while (stack.length) {
    const { dir: d, depth } = stack.pop();
    if (depth > maxDepth) continue;
    let entries = [];
    try {
      entries = readdirSync(d, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (skip.has(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) stack.push({ dir: p, depth: depth + 1 });
      else out.push(p);
    }
  }
  return out.sort();
}

function classifyDeps(pkg) {
  const out = [];
  for (const group of DEP_GROUPS) {
    for (const [name, range] of Object.entries(pkg[group] ?? {})) {
      const specifier =
        range === 'catalog:'
          ? 'catalog'
          : typeof range === 'string' && range.startsWith('workspace:')
            ? 'workspace'
            : 'version';
      out.push({ name, range, specifier, group });
    }
  }
  return out;
}

const workspaceInfo = readWorkspaceInfo();
const workspaceGlobs = workspaceInfo.globs;
const workspaceSource = workspaceInfo.source;
const catalogNames = new Set(readCatalogNames());

const memberDirs = workspaceGlobs.length
  ? [...new Set(workspaceGlobs.flatMap(g => expandPattern(g)))].sort()
  : walkDirs(root)
      .map(d => toPosix(path.relative(root, d)) || '.')
      .filter(rel => existsSync(path.join(root, rel, 'package.json')))
      .sort();

const members = [];
const memberNames = new Set();

for (const relDir of memberDirs) {
  const absDir = path.join(root, relDir);
  const pkg = readJson(path.join(absDir, 'package.json'));
  if (!pkg) continue;
  memberNames.add(pkg.name);

  const srcDir = path.join(absDir, 'src');
  const srcFiles = isDir(srcDir)
    ? walkFiles(srcDir, { maxDepth: 8 }).map(f => toPosix(path.relative(absDir, f)))
    : [];

  const topFiles = (() => {
    try {
      return readdirSync(absDir, { withFileTypes: true })
        .filter(e => e.isFile())
        .map(e => e.name)
        .sort();
    } catch {
      return [];
    }
  })();

  members.push({
    path: relDir,
    name: pkg.name,
    version: pkg.version ?? null,
    private: Boolean(pkg.private),
    type: pkg.type ?? null,
    description: pkg.description ?? null,
    main: pkg.main ?? null,
    module: pkg.module ?? null,
    types: pkg.types ?? null,
    exports: pkg.exports ?? null,
    bin: pkg.bin ?? null,
    files: pkg.files ?? null,
    scripts: pkg.scripts ?? {},
    deps: classifyDeps(pkg),
    sizeLimit: pkg['size-limit'] ?? null,
    hasTsconfig: existsSync(path.join(absDir, 'tsconfig.json')),
    hasViteConfig: existsSync(path.join(absDir, 'vite.config.ts')),
    topFiles,
    srcFiles,
  });
}

const warnings = [];

for (const member of members) {
  for (const dep of member.deps) {
    if (dep.specifier === 'catalog' && !catalogNames.has(dep.name)) {
      warnings.push(
        `${member.path} uses "catalog:" for ${dep.name} but it is missing from the workspace catalog`,
      );
    }
    if (dep.specifier === 'workspace' && !memberNames.has(dep.name)) {
      warnings.push(
        `${member.path} depends on workspace package ${dep.name} but no workspace member has that name`,
      );
    }
  }
}

// Placeholder metadata (TODO markers, "no-exist" paths, name-to-change).
function findPlaceholders() {
  const hits = [];
  const files = [
    ...members.map(m => path.join(root, m.path, 'package.json')),
    path.join(root, 'package.json'),
  ];
  for (const file of files) {
    const text = readText(file);
    if (text == null) continue;
    const lines = text.split(/\r?\n/);
    lines.forEach((line, i) => {
      if (/TODO|no-exist|name-to-change|CHNAGE|CHANGE ALL/i.test(line)) {
        hits.push({
          file: toPosix(path.relative(root, file)),
          line: i + 1,
          text: line.trim(),
        });
      }
    });
  }
  for (const wf of walkFiles(path.join(root, '.github'), { maxDepth: 4 })) {
    const text = readText(wf);
    if (text == null) continue;
    text.split(/\r?\n/).forEach((line, i) => {
      if (/TODO|no-exist/i.test(line)) {
        hits.push({
          file: toPosix(path.relative(root, wf)),
          line: i + 1,
          text: line.trim(),
        });
      }
    });
  }
  return hits;
}

function listDotFolders() {
  const entries = readdirSync(root, { withFileTypes: true });
  const folders = [];
  for (const e of entries) {
    if (!e.isDirectory() || !e.name.startsWith('.')) continue;
    if (['.git', '.DS_Store', '.pnpm-store', '.coverage'].includes(e.name)) {
      continue;
    }
    const abs = path.join(root, e.name);
    const files = walkFiles(abs, {
      maxDepth: 3,
      skip: new Set([...SKIP_DIRS, '.DS_Store']),
    })
      .slice(0, 200)
      .map(f => toPosix(path.relative(root, f)));
    folders.push({ path: e.name, files });
  }
  return folders.sort((a, b) => a.path.localeCompare(b.path));
}

const rootPkg = readJson(path.join(root, 'package.json')) ?? {};

const inventory = {
  root,
  generatedAt: new Date().toISOString(),
  workspaceSource,
  workspaceGlobs,
  workspaceSettings: readWorkspaceSettings(),
  catalogDependencyCount: catalogNames.size,
  rootPackage: {
    name: rootPkg.name ?? null,
    private: Boolean(rootPkg.private),
    packageManager: rootPkg.packageManager ?? null,
    engines: rootPkg.engines ?? null,
    scripts: rootPkg.scripts ?? {},
    deps: classifyDeps(rootPkg),
  },
  rootFiles: (() => {
    try {
      return readdirSync(root, { withFileTypes: true })
        .filter(e => e.isFile() && !e.name.startsWith('.'))
        .map(e => e.name)
        .sort();
    } catch {
      return [];
    }
  })(),
  dotFolders: listDotFolders(),
  members,
  placeholders: findPlaceholders(),
  warnings,
};

function toMarkdown(inv) {
  const lines = [];
  lines.push(`# Inventory of \`${path.basename(inv.root)}\``);
  lines.push('');
  lines.push(`Generated: ${inv.generatedAt}`);
  lines.push('');
  lines.push('## Workspace');
  lines.push('');
  lines.push(
    `- Source: ${inv.workspaceSource ?? '(none - single package or directory scan)'}`,
  );
  lines.push(
    `- Globs: ${inv.workspaceGlobs.map(g => `\`${g}\``).join(', ') || '(none)'}`,
  );
  lines.push(
    `- Settings: ${
      Object.entries(inv.workspaceSettings)
        .map(([k, v]) => `\`${k}=${v}\``)
        .join(', ') || '(none)'
    }`,
  );
  lines.push(`- Catalog entries: ${inv.catalogDependencyCount}`);
  lines.push('');
  lines.push('## Members');
  lines.push('');
  for (const m of inv.members) {
    lines.push(`### \`${m.name}\` — \`${m.path}\``);
    lines.push('');
    lines.push(
      `- private: ${m.private}, version: ${m.version ?? 'n/a'}, main: ${m.main ?? 'n/a'}`,
    );
    lines.push(`- scripts: ${Object.keys(m.scripts).join(', ') || '(none)'}`);
    if (m.deps.length) {
      lines.push('- deps:');
      for (const d of m.deps) {
        lines.push(`  - ${d.name}: \`${d.range}\` (${d.specifier}, ${d.group})`);
      }
    }
    if (m.srcFiles.length) {
      lines.push(`- src files: ${m.srcFiles.map(f => `\`${f}\``).join(', ')}`);
    }
    lines.push('');
  }
  lines.push('## Dot-folders');
  lines.push('');
  for (const d of inv.dotFolders) {
    lines.push(`### \`${d.path}\``);
    lines.push('');
    for (const f of d.files.slice(0, 50)) lines.push(`- \`${f}\``);
    if (d.files.length > 50) lines.push(`- … ${d.files.length - 50} more`);
    lines.push('');
  }
  if (inv.placeholders.length) {
    lines.push('## Placeholders / TODOs');
    lines.push('');
    for (const p of inv.placeholders) {
      lines.push(`- \`${p.file}:${p.line}\` — ${p.text}`);
    }
    lines.push('');
  }
  if (inv.warnings.length) {
    lines.push('## Warnings');
    lines.push('');
    for (const w of inv.warnings) lines.push(`- ${w}`);
    lines.push('');
  }
  return lines.join('\n');
}

const output = asMarkdown
  ? toMarkdown(inventory)
  : JSON.stringify(inventory, null, 2) + '\n';

if (outPath) {
  const abs = path.resolve(outPath);
  mkdirSync(path.dirname(abs), { recursive: true });
  writeFileSync(abs, output, 'utf8');
  console.error(`Inventory written to ${abs}`);
} else {
  process.stdout.write(output);
}
