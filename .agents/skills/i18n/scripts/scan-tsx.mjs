#!/usr/bin/env node
/**
 * Inventory user-facing strings in `.tsx` files.
 *
 * This is an aid for the `i18n` skill, not a full extractor. It finds:
 * - JSX text nodes;
 * - string literals and simple expressions rendered as JSX children;
 * - user-facing attributes such as `aria-label`, `alt`, `title` and
 *   `placeholder`.
 *
 * It deliberately skips `<code>`, `<pre>`, `<kbd>`, `<samp>`, `<script>` and
 * `<style>` subtrees, as well as generated/test/story files. The output still
 * needs a human pass: data arrays, route metadata, `document.title` and
 * imperative status strings are not JSX.
 *
 * Usage:
 *   node scan-tsx.mjs [path] [--json]
 */

import { readdir, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';

const argv = process.argv.slice(2);
const flags = new Set(argv.filter(arg => arg.startsWith('--')));
const positional = argv.filter(arg => !arg.startsWith('-'));

if (flags.has('--help') || argv.includes('-h')) {
  process.stdout.write(
    'Usage: node scan-tsx.mjs [path] [--json]\n\n' +
      '  path    Folder or single .tsx file to scan (default: cwd).\n' +
      '  --json  Print a machine-readable inventory.\n',
  );
  process.exit(0);
}

const root = path.resolve(positional[0] ?? process.cwd());
const isSingleFile = root.endsWith('.tsx');
const displayRoot = isSingleFile ? path.dirname(root) : root;
const asJson = flags.has('--json');

const IGNORED_DIRS = new Set([
  '.cache',
  '.git',
  '.next',
  '.output',
  '.tanstack',
  '.vercel',
  'build',
  'coverage',
  'dist',
  'node_modules',
]);

const IGNORED_FILES = [
  /\.gen\.tsx?$/,
  /\.spec\.tsx?$/,
  /\.stories\.tsx?$/,
  /\.test\.tsx?$/,
];

/*
 * Text inside these elements is code or metadata, not UI copy. The scanner
 * still visits their children, but `isInsideSkippedElement` filters the leaves.
 */
const SKIPPED_ELEMENTS = new Set(['code', 'kbd', 'pre', 'samp', 'script', 'style']);

/*
 * Attributes whose string values are shown to users. `className`, `href`, `to`,
 * `id`, `role`, `data-*` and similar are intentionally absent.
 */
const USER_ATTRIBUTES = new Set([
  'alt',
  'aria-description',
  'aria-label',
  'aria-placeholder',
  'aria-roledescription',
  'aria-valuetext',
  'cancelText',
  'confirmText',
  'description',
  'emptyMessage',
  'emptyText',
  'errorMessage',
  'helperText',
  'hint',
  'label',
  'loadingText',
  'placeholder',
  'successMessage',
  'title',
  'tooltip',
]);

/**
 * Loads the TypeScript compiler used by the target project, walking up from the
 * scanned path to the nearest project that has TypeScript installed, then falling
 * back to one resolvable from this script.
 *
 * @returns {typeof import('typescript')}
 */
const loadTypeScript = () => {
  let directory = path.resolve(root);

  while (true) {
    try {
      return createRequire(path.join(directory, 'package.json'))('typescript');
    } catch {
      const parent = path.dirname(directory);
      if (parent === directory) break;
      directory = parent;
    }
  }

  try {
    return createRequire(import.meta.url)('typescript');
  } catch {
    console.error(
      '[scan-tsx] Cannot resolve `typescript`. Run this script from a project that has TypeScript installed.',
    );
    process.exit(2);
  }
};

const ts = loadTypeScript();

/**
 * Recursively yields `.tsx` files, skipping dependency and build directories.
 *
 * @param {string} directory
 * @returns {AsyncGenerator<string>}
 */
async function* walk(directory) {
  let entries;

  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) {
        yield* walk(path.join(directory, entry.name));
      }
      continue;
    }

    if (!entry.isFile() || !entry.name.endsWith('.tsx')) continue;
    if (IGNORED_FILES.some(pattern => pattern.test(entry.name))) continue;

    yield path.join(directory, entry.name);
  }
}

const NAMED_ENTITIES = {
  amp: '&',
  apos: "'",
  copy: '©',
  gt: '>',
  hellip: '…',
  laquo: '«',
  lt: '<',
  mdash: '—',
  nbsp: ' ',
  ndash: '–',
  quot: '"',
  raquo: '»',
  reg: '®',
  trade: '™',
};

/**
 * Decodes the HTML entities that commonly appear in JSX text.
 *
 * @param {string} text
 * @returns {string}
 */
const decodeEntities = text =>
  text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity) => {
    if (entity.startsWith('#')) {
      const hexadecimal = entity[1]?.toLowerCase() === 'x';
      const code = Number.parseInt(
        entity.slice(hexadecimal ? 2 : 1),
        hexadecimal ? 16 : 10,
      );

      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }

    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });

/**
 * Collapses JSX whitespace the way a browser would render it.
 *
 * @param {string} text
 * @returns {string}
 */
const normalizeText = text => decodeEntities(text).replace(/\s+/g, ' ').trim();

/**
 * Checks that the text contains at least one Unicode letter. Strings made only
 * of punctuation, numbers or whitespace are not UI copy.
 *
 * @param {string} text
 * @returns {boolean}
 */
const hasLetters = text => /\p{L}/u.test(text);

/*
 * Obvious non-copy: URLs, import-style paths, filenames, hex colours and CLI
 * flags. Filters are anchored to the whole string so prose is unaffected.
 */
const TECHNICAL_PATTERNS = [
  /^(?:https?:\/\/|www\.)/i,
  /^[@./~#][\w@./~#-]*$/,
  /^[\w.-]+\.(?:[cm]?[jt]sx?|json|mdx?|css|html?|svg|png|jpe?g|webp|gif|ico|woff2?|ttf)$/i,
  /^[\w.-]+\.(?:com|org|net|io|dev|app|ai|co|fr|de|es|uk|us)$/i,
  /^#[0-9a-f]{3,8}$/i,
  /^--?[a-z][\w-]*$/i,
];

/**
 * Filters values that are clearly identifiers rather than UI copy.
 *
 * @param {string} text
 * @returns {boolean}
 */
const looksTechnical = text =>
  TECHNICAL_PATTERNS.some(pattern => pattern.test(text));

/**
 * Returns the tag name of a JSX element node.
 *
 * @param {any} node
 * @param {any} sourceFile
 * @returns {string}
 */
const tagNameOf = (node, sourceFile) => {
  if (!node || !ts.isJsxElement(node)) return '';
  return node.openingElement.tagName.getText(sourceFile);
};

/**
 * Walks up the tree to detect text inside `<code>`, `<pre>` and similar
 * non-UI containers.
 *
 * @param {any} node
 * @param {any} sourceFile
 * @returns {boolean}
 */
const isInsideSkippedElement = (node, sourceFile) => {
  let current = node.parent;

  while (current) {
    if (SKIPPED_ELEMENTS.has(tagNameOf(current, sourceFile))) return true;
    current = current.parent;
  }

  return false;
};

/**
 * Extracts text-like strings from an expression used as a JSX child or a
 * user-facing attribute value.
 *
 * @param {any} expression
 * @param {any} sourceFile
 * @param {(node: any, kind: string, text: string, extra?: Record<string, unknown>) => void} add
 * @param {string} kind
 */
const collectExpression = (expression, sourceFile, add, kind) => {
  if (!expression) return;

  if (
    ts.isStringLiteral(expression) ||
    ts.isNoSubstitutionTemplateLiteral(expression)
  ) {
    add(expression, kind, expression.text);
    return;
  }

  if (ts.isTemplateExpression(expression)) {
    let text = expression.head.text;

    for (const span of expression.templateSpans) {
      text += `\${${span.expression.getText(sourceFile)}}`;
      text += span.literal.text;
    }

    add(expression, `${kind}:dynamic`, text, { dynamic: true });
    return;
  }

  if (ts.isConditionalExpression(expression)) {
    collectExpression(expression.whenTrue, sourceFile, add, kind);
    collectExpression(expression.whenFalse, sourceFile, add, kind);
    return;
  }

  if (
    ts.isParenthesizedExpression(expression) ||
    ts.isAsExpression(expression) ||
    ts.isSatisfiesExpression(expression) ||
    ts.isNonNullExpression(expression)
  ) {
    collectExpression(expression.expression, sourceFile, add, kind);
    return;
  }

  if (
    ts.isBinaryExpression(expression) &&
    expression.operatorToken.kind === ts.SyntaxKind.PlusToken
  ) {
    collectExpression(expression.left, sourceFile, add, `${kind}:concat`);
    collectExpression(expression.right, sourceFile, add, `${kind}:concat`);
    return;
  }

  if (
    ts.isBinaryExpression(expression) &&
    (expression.operatorToken.kind === ts.SyntaxKind.BarBarToken ||
      expression.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken)
  ) {
    collectExpression(expression.right, sourceFile, add, `${kind}:fallback`);
  }
};

/**
 * Scans a single `.tsx` source file.
 *
 * @param {string} filePath
 * @returns {Promise<Array<Record<string, unknown>>>}
 */
const scanFile = async filePath => {
  const source = await readFile(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    filePath,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );

  const items = [];
  const relativeFile = path.relative(displayRoot, filePath);

  /**
   * Records one candidate.
   *
   * @param {any} node
   * @param {string} kind
   * @param {string} text
   * @param {Record<string, unknown>} [extra]
   */
  const add = (node, kind, text, extra = {}) => {
    const normalized = normalizeText(text);
    if (!normalized || !hasLetters(normalized)) return;
    if (looksTechnical(normalized)) return;

    const { line, character } = sourceFile.getLineAndCharacterOfPosition(
      node.getStart(sourceFile),
    );

    items.push({
      file: relativeFile,
      line: line + 1,
      column: character + 1,
      kind,
      text: normalized,
      ...extra,
    });
  };

  /**
   * @param {any} node
   */
  const visit = node => {
    if (ts.isJsxText(node)) {
      if (!isInsideSkippedElement(node, sourceFile)) {
        add(node, 'text', node.text);
      }
    } else if (ts.isJsxAttribute(node)) {
      const name = node.name.getText(sourceFile);

      if (USER_ATTRIBUTES.has(name) && node.initializer) {
        const initializer = node.initializer;

        if (
          ts.isStringLiteral(initializer) ||
          ts.isNoSubstitutionTemplateLiteral(initializer)
        ) {
          add(initializer, `attr:${name}`, initializer.text);
        } else if (ts.isJsxExpression(initializer) && initializer.expression) {
          collectExpression(initializer.expression, sourceFile, add, `attr:${name}`);
        }
      }
    } else if (ts.isJsxExpression(node)) {
      const parentIsChild =
        ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent);

      if (
        parentIsChild &&
        node.expression &&
        !isInsideSkippedElement(node, sourceFile)
      ) {
        collectExpression(node.expression, sourceFile, add, 'expr');
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);

  return items;
};

const files = [];

if (isSingleFile) {
  files.push(root);
} else {
  for await (const file of walk(root)) files.push(file);
}

const items = [];

for (const file of files.sort()) {
  items.push(...(await scanFile(file)));
}

items.sort(
  (a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.column - b.column,
);

if (asJson) {
  process.stdout.write(
    `${JSON.stringify(
      { root, files: files.length, count: items.length, items },
      null,
      2,
    )}\n`,
  );
} else {
  let currentFile = '';

  for (const item of items) {
    if (item.file !== currentFile) {
      currentFile = item.file;
      process.stdout.write(`\n${currentFile}\n`);
    }

    const location = `${String(item.line).padStart(4)}:${String(
      item.column,
    ).padStart(3)}`;
    const kind = String(item.kind).padEnd(18);
    const dynamic = item.dynamic ? ' [dynamic]' : '';

    process.stdout.write(`  ${location}  ${kind} ${item.text}${dynamic}\n`);
  }

  process.stdout.write(
    `\n${items.length} candidate(s) in ${files.length} .tsx file(s) under ${root}\n`,
  );
}
