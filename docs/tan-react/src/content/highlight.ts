/**
 * Dependency-free syntax highlighter for the documentation site.
 *
 * The same tokenizer powers two paths:
 *
 * 1. the React code blocks (`CodeBlock`, `InstallTabs`), which render the
 *    tokens as spans;
 * 2. the markdown build (`content-collections.ts`), where the
 *    `rehypeHighlightCode` plugin rewrites every `<code>` element before the
 *    HTML is serialized.
 *
 * TypeScript is the default language: all code tags are highlighted as
 * TypeScript unless their content is valid JSON, or their fence explicitly
 * selects another supported language.
 */

export type CodeLanguage = 'ts' | 'tsx' | 'json' | 'bash' | 'text';

/** One colored piece of a source line. */
export interface SyntaxToken {
  text: string;
  /** CSS class of the token, e.g. `tok-keyword`. */
  className?: string;
}

const COMMENT = /\/\/[^\n]*|\/\*[\s\S]*?\*\//.source;
const STRING = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\\n]|\\.)*`/.source;
const JSON_STRING = /"(?:[^"\\\n]|\\.)*"/.source;
const PACKAGE = /@[\w.-]+\/[\w./-]+/.source;
const TYPE_NAME = /\b[A-Z][A-Za-z0-9_]*\b/.source;
const FUNCTION_CALL = /\b[a-zA-Z_$][\w$]*(?=\s*\()/.source;
const NUMBER = /\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?\b/.source;

const TS_KEYWORDS = [
  'abstract',
  'any',
  'as',
  'asserts',
  'async',
  'await',
  'bigint',
  'boolean',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'declare',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'from',
  'function',
  'get',
  'if',
  'implements',
  'import',
  'in',
  'infer',
  'instanceof',
  'interface',
  'is',
  'keyof',
  'let',
  'module',
  'namespace',
  'never',
  'new',
  'null',
  'number',
  'object',
  'of',
  'out',
  'private',
  'protected',
  'public',
  'readonly',
  'return',
  'satisfies',
  'set',
  'static',
  'string',
  'super',
  'switch',
  'symbol',
  'this',
  'throw',
  'true',
  'try',
  'type',
  'typeof',
  'undefined',
  'unique',
  'unknown',
  'var',
  'void',
  'while',
  'with',
  'yield',
];

const TS_KEYWORD = new RegExp(`\\b(?:${TS_KEYWORDS.join('|')})\\b`).source;

const BASH_COMMANDS = [
  'add',
  'app-cli',
  'bun',
  'bunx',
  'cat',
  'cd',
  'code',
  'cp',
  'deno',
  'echo',
  'exec',
  'export',
  'git',
  'init',
  'install',
  'mkdir',
  'mv',
  'node',
  'npm',
  'npx',
  'pnpm',
  'rm',
  'vp',
  'vpx',
  'yarn',
];

const BASH_COMMAND = new RegExp(`\\b(?:${BASH_COMMANDS.join('|')})\\b`).source;

const TS_PATTERN = new RegExp(
  [
    `(${COMMENT})`,
    `(${STRING})`,
    `(${PACKAGE})`,
    `(${TS_KEYWORD})`,
    `(${TYPE_NAME})`,
    `(${NUMBER})`,
    `(${FUNCTION_CALL})`,
  ].join('|'),
  'g',
);

const JSON_PATTERN = new RegExp(
  [
    `(${COMMENT})`,
    `(${JSON_STRING})(?=\\s*:)`,
    `(${JSON_STRING})`,
    `(${NUMBER})`,
    `(\\b(?:true|false|null)\\b)`,
  ].join('|'),
  'g',
);

const BASH_PATTERN = new RegExp(
  [
    `(#[^\\n]*)`,
    `(${STRING})`,
    `(${PACKAGE})`,
    `(${BASH_COMMAND})`,
    `(--[a-z][a-z0-9-]*)`,
    `(&&|\\|\\||[|;])`,
  ].join('|'),
  'g',
);

interface Tokenizer {
  pattern: RegExp;
  classes: readonly string[];
}

const TOKENIZERS: Record<Exclude<CodeLanguage, 'text'>, Tokenizer> = {
  ts: {
    pattern: TS_PATTERN,
    classes: [
      'tok-comment',
      'tok-string',
      'tok-package',
      'tok-keyword',
      'tok-type',
      'tok-number',
      'tok-function',
    ],
  },
  tsx: {
    pattern: TS_PATTERN,
    classes: [
      'tok-comment',
      'tok-string',
      'tok-package',
      'tok-keyword',
      'tok-type',
      'tok-number',
      'tok-function',
    ],
  },
  json: {
    pattern: JSON_PATTERN,
    classes: [
      'tok-comment',
      'tok-property',
      'tok-string',
      'tok-number',
      'tok-keyword',
    ],
  },
  bash: {
    pattern: BASH_PATTERN,
    classes: [
      'tok-comment',
      'tok-string',
      'tok-package',
      'tok-command',
      'tok-flag',
      'tok-operator',
    ],
  },
};

const TS_LANGUAGES = new Set([
  'cjs',
  'cts',
  'js',
  'jsx',
  'javascript',
  'mjs',
  'mts',
  'ts',
  'tsx',
  'typescript',
]);

const JSON_LANGUAGES = new Set(['json', 'json5', 'jsonc']);

const BASH_LANGUAGES = new Set(['bash', 'console', 'sh', 'shell', 'zsh']);

const TEXT_LANGUAGES = new Set([
  'markdown',
  'md',
  'mermaid',
  'plain',
  'plaintext',
  'text',
  'txt',
]);

/**
 * Whether the trimmed content is a complete JSON value.
 *
 * @param code - Source to test.
 *
 * @returns `true` when `JSON.parse` accepts the whole source.
 */
export const isJson = (code: string): boolean => {
  const value = code.trim();

  if (!value) return false;
  if (!/^[[{"\d\-tfn]/.test(value)) return false;

  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
};

/**
 * Resolves the language to use for a code tag.
 *
 * Explicit fence languages win. Unlabelled or unrecognized content falls back
 * to JSON when it parses as JSON, and to TypeScript otherwise.
 *
 * @param language - Fence language, without the `language-` prefix.
 * @param code - Source of the code tag.
 *
 * @returns The tokenizer to apply.
 */
export const resolveLanguage = (
  language: string | undefined,
  code: string,
): CodeLanguage => {
  const id = (language ?? '').trim().toLowerCase();

  if (TS_LANGUAGES.has(id)) return 'ts';
  if (JSON_LANGUAGES.has(id)) return 'json';
  if (BASH_LANGUAGES.has(id)) return 'bash';
  if (TEXT_LANGUAGES.has(id)) return 'text';

  return isJson(code) ? 'json' : 'ts';
};

/**
 * Tokenizes a single line of source.
 *
 * @param line - Line without its trailing newline.
 * @param language - Tokenizer to apply.
 *
 * @returns The ordered tokens of the line, including plain runs.
 */
export const tokenizeLine = (
  line: string,
  language: CodeLanguage = 'ts',
): SyntaxToken[] => {
  if (language === 'text') return [{ text: line }];

  const { pattern, classes } = TOKENIZERS[language];
  pattern.lastIndex = 0;

  const tokens: SyntaxToken[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(line)) !== null) {
    if (!match[0]) {
      pattern.lastIndex += 1;
      continue;
    }

    if (match.index > last) {
      tokens.push({ text: line.slice(last, match.index) });
    }

    const groupIndex = match.slice(1).findIndex(value => value !== undefined);

    tokens.push({
      text: match[0],
      className: groupIndex >= 0 ? classes[groupIndex] : undefined,
    });

    last = match.index + match[0].length;
  }

  if (last < line.length) {
    tokens.push({ text: line.slice(last) });
  }

  return tokens;
};

/**
 * Tokenizes a whole source, preserving the newlines between lines.
 *
 * @param code - Source to highlight.
 * @param language - Fence language, without the `language-` prefix.
 *
 * @returns The ordered tokens of the source.
 */
export const highlightCode = (code: string, language?: string): SyntaxToken[] => {
  const resolved = resolveLanguage(language, code);

  return code.split('\n').flatMap((line, index) => {
    const tokens = tokenizeLine(line, resolved);
    return index === 0 ? tokens : [{ text: '\n' }, ...tokens];
  });
};

/*
 * Minimal HAST shape, so the rehype plugin below stays dependency-free.
 */
interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const isElement = (
  node: HastNode,
): node is HastNode & { type: 'element'; tagName: string } =>
  node.type === 'element' && typeof node.tagName === 'string';

const classNames = (properties?: Record<string, unknown>) => {
  const value = properties?.className;

  if (Array.isArray(value)) return value.map(String).join(' ');
  return typeof value === 'string' ? value : '';
};

const languageOf = (node: HastNode) => {
  const match = /(?:^|\s)language-([\w-]+)/.exec(classNames(node.properties));
  return match?.[1];
};

const toHast = (tokens: SyntaxToken[]): HastNode[] =>
  tokens.map(token =>
    token.className
      ? {
          type: 'element',
          tagName: 'span',
          properties: { className: token.className.split(' ') },
          children: [{ type: 'text', value: token.text }],
        }
      : { type: 'text', value: token.text },
  );

const highlightElement = (node: HastNode) => {
  const children = node.children;

  if (!children?.length) return;
  if (children.some(child => child.type !== 'text')) return;

  const code = children.map(child => child.value ?? '').join('');
  node.children = toHast(highlightCode(code, languageOf(node)));
};

/**
 * Rehype plugin that highlights every `<code>` element of a markdown tree.
 *
 * Fenced blocks carry a `language-*` class, inline code does not; both are
 * handled, so the documentation has no plain code left behind.
 *
 * @returns The rehype transformer.
 */
export const rehypeHighlightCode = () => (tree: HastNode) => {
  const walk = (node: HastNode) => {
    if (!node.children) return;

    for (const child of node.children) {
      if (isElement(child) && child.tagName === 'code') {
        highlightElement(child);
      } else {
        walk(child);
      }
    }
  };

  walk(tree);
};
