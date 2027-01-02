import { describe, expect, test } from 'vite-plus/test';

import {
  highlightCode,
  isJson,
  resolveLanguage,
  tokenizeLine,
} from '../content/highlight';

describe('#01 => syntax highlighter', () => {
  const tsTokens = tokenizeLine('const count = 42; // done', 'ts');
  const jsonTokens = tokenizeLine('{"ready": true, "count": 2}', 'json');
  const code = '{\n  "ready": true\n}';
  const highlighted = highlightCode(code, 'json');

  test('#01 => isJson accepts JSON', () => {
    expect(isJson('{"ready": true}')).toBe(true);
  });

  test('#02 => isJson rejects TS', () => {
    expect(isJson('const ready = true')).toBe(false);
  });

  test('#03 => resolveLanguage defaults JSON', () => {
    expect(resolveLanguage(undefined, '{"ready":true}')).toBe('json');
  });

  test('#04 => resolveLanguage defaults TS', () => {
    expect(resolveLanguage(undefined, 'const ready = true')).toBe('ts');
  });

  test('#05 => resolveLanguage keeps typescript', () => {
    expect(resolveLanguage('typescript', 'const ready = true')).toBe('ts');
  });

  test('#06 => resolveLanguage keeps json', () => {
    expect(resolveLanguage('json', '{"ready":true}')).toBe('json');
  });

  test('#07 => resolveLanguage keeps bash', () => {
    expect(resolveLanguage('bash', 'pnpm add @bemedev/app')).toBe('bash');
  });

  test('#08 => resolveLanguage keeps text', () => {
    expect(resolveLanguage('text', 'idle ──▶ running')).toBe('text');
  });

  test('#09 => tokenizes TS keywords', () => {
    expect(tsTokens).toContainEqual({ text: 'const', className: 'tok-keyword' });
  });

  test('#10 => tokenizes TS numbers', () => {
    expect(tsTokens).toContainEqual({ text: '42', className: 'tok-number' });
  });

  test('#11 => tokenizes TS comments', () => {
    expect(tsTokens).toContainEqual({ text: '// done', className: 'tok-comment' });
  });

  test('#12 => tokenizes JSON properties', () => {
    expect(jsonTokens).toContainEqual({
      text: '"ready"',
      className: 'tok-property',
    });
  });

  test('#13 => tokenizes JSON keywords', () => {
    expect(jsonTokens).toContainEqual({ text: 'true', className: 'tok-keyword' });
  });

  test('#14 => tokenizes JSON numbers', () => {
    expect(jsonTokens).toContainEqual({ text: '2', className: 'tok-number' });
  });

  test('#15 => keeps newlines between lines', () => {
    expect(highlighted.map(token => token.text).join('')).toBe(code);
  });
});
