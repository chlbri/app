import type { Fn } from '@bemedev/app/bemedev';
import { _toPredicate, toPredicate } from '@bemedev/app/guards';

describe('toPredicate - coverage', () => {
  test('#01 => toPredicate - and', () => {
    const out = toPredicate(
      { and: ['non-exist2', 'non-exist1', { or: ['non-exist1'] }] },
      {},
    );

    expect(out).toStrictEqual({
      errors: [
        'Predicate (non-exist2) is not defined',
        'Predicate (non-exist1) is not defined',
        'Predicate (non-exist1) is not defined',
      ],
    });
  });

  test('#02 => toPredicate - or', () => {
    const out = toPredicate(
      { or: ['non-exist2', 'non-exist1', { and: ['non-exist2'] }] },
      {},
    );

    expect(out).toStrictEqual({
      errors: [
        'Predicate (non-exist2) is not defined',
        'Predicate (non-exist1) is not defined',
        'Predicate (non-exist2) is not defined',
      ],
    });
  });

  describe('#03 => empty logical groups and boolean guards', () => {
    test('#01 => empty and returns only errors', () => {
      expect(_toPredicate({ and: [] }, {})).toStrictEqual({ errors: [] });
    });

    test('#02 => empty or returns only errors', () => {
      expect(_toPredicate({ or: [] }, {})).toStrictEqual({ errors: [] });
    });

    test('#03 => a boolean guard resolves to a constant predicate', () => {
      const { func, errors } = _toPredicate('flag', { flag: true } as any);

      expect(errors).toHaveLength(0);
      expect((func as Fn)()).toBe(true);
    });

    test('#04 => and resolves when a guard exists', () => {
      const { predicate, errors } = toPredicate(
        { and: ['yes'] },
        { yes: () => true },
      );

      expect(errors).toHaveLength(0);
      expect(predicate!({} as any)).toBe(true);
    });

    test('#05 => or resolves when a guard exists', () => {
      const { predicate, errors } = toPredicate(
        { or: ['yes'] },
        { yes: () => true },
      );

      expect(errors).toHaveLength(0);
      expect(predicate!({} as any)).toBe(true);
    });
  });

  describe('#04 => _toPredicate', () => {
    test('#01 => _toPredicate returns structured function tree', () => {
      const { func, errors } = _toPredicate('isTrue', { isTrue: () => true });

      expect(errors).toHaveLength(0);
      expect(typeof func).toBe('function');
      expect((func as Fn)({} as any)).toBe(true);
    });
  });
});
