import { isFnMap } from '@bemedev/app';
import { describe, expect, test } from 'vite-plus/test';

describe('TESTS', () => {
  describe('#01 => isFnMap', () => {
    test('#01 => with a single function: returns true', () => {
      expect(isFnMap(() => {})).toBe(true);
    });

    test('#02 => with an object containing only functions: returns true', () => {
      expect(isFnMap({ fn1: () => {}, fn2: () => {} })).toBe(true);
    });

    test('#03 => with null: returns false', () => expect(isFnMap(null)).toBe(false));

    test('#04 => with undefined: returns false', () => {
      expect(isFnMap(undefined)).toBe(false);
    });

    test('#05 => with an array: returns false', () => {
      expect(isFnMap([() => {}, () => {}])).toBe(false);
    });

    test('#06 => with non-function values: returns false', () => {
      expect(isFnMap({ fn1: () => {}, fn2: 'not a function' })).toBe(false);
    });

    test('#07 => with number values: returns false', () => {
      expect(isFnMap({ fn1: () => {}, fn2: 42 })).toBe(false);
    });

    test('#08 => with object values: returns false', () => {
      expect(isFnMap({ fn1: () => {}, fn2: {} })).toBe(false);
    });

    test('#09 => with an empty object: returns true', () =>
      expect(isFnMap({})).toBe(true));

    test('#10 => with a string: returns false', () => {
      expect(isFnMap('not a function')).toBe(false);
    });

    test('#11 => with a number: returns false', () =>
      expect(isFnMap(42)).toBe(false));

    test('#12 => with a boolean: returns false', () =>
      expect(isFnMap(true)).toBe(false));
  });
});
