import { describe, expect, test } from 'vite-plus/test';

import {
  highlightCode,
  isJson,
  resolveLanguage,
  tokenizeLine,
} from '../content/highlight';

describe('syntax highlighter', () => {
  test('detects JSON content and defaults to TypeScript', () => {
    expect(isJson('{"ready": true}')).toBe(true);
    expect(isJson('const ready = true')).toBe(false);
    expect(resolveLanguage(undefined, '{"ready":true}')).toBe('json');
    expect(resolveLanguage(undefined, 'const ready = true')).toBe('ts');
  });

  test('honours explicit fence languages', () => {
    expect(resolveLanguage('typescript', 'const ready = true')).toBe('ts');
    expect(resolveLanguage('json', '{"ready":true}')).toBe('json');
    expect(resolveLanguage('bash', 'pnpm add @bemedev/app')).toBe('bash');
    expect(resolveLanguage('text', 'idle ──▶ running')).toBe('text');
  });

  test('tokenizes TypeScript keywords, numbers and comments', () => {
    const tokens = tokenizeLine('const count = 42; // done', 'ts');

    expect(tokens).toContainEqual({ text: 'const', className: 'tok-keyword' });
    expect(tokens).toContainEqual({ text: '42', className: 'tok-number' });
    expect(tokens).toContainEqual({ text: '// done', className: 'tok-comment' });
  });

  test('tokenizes JSON properties and values', () => {
    const tokens = tokenizeLine('{"ready": true, "count": 2}', 'json');

    expect(tokens).toContainEqual({ text: '"ready"', className: 'tok-property' });
    expect(tokens).toContainEqual({ text: 'true', className: 'tok-keyword' });
    expect(tokens).toContainEqual({ text: '2', className: 'tok-number' });
  });

  test('keeps the newlines between highlighted lines', () => {
    const code = '{\n  "ready": true\n}';
    const tokens = highlightCode(code, 'json');

    expect(tokens.map(token => token.text).join('')).toBe(code);
  });
});
