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

    test('#03 => boolean guard resolves with no errors', () => {
      const { errors } = _toPredicate('flag', { flag: true } as any);

      expect(errors).toHaveLength(0);
    });

    test('#04 => boolean guard func returns true', () => {
      const { func } = _toPredicate('flag', { flag: true } as any);

      expect((func as Fn)()).toBe(true);
    });

    test('#05 => and resolves with no errors', () => {
      const { errors } = toPredicate({ and: ['yes'] }, { yes: () => true });

      expect(errors).toHaveLength(0);
    });

    test('#06 => and predicate returns true', () => {
      const { predicate } = toPredicate({ and: ['yes'] }, { yes: () => true });

      expect(predicate!({} as any)).toBe(true);
    });

    test('#07 => or resolves with no errors', () => {
      const { errors } = toPredicate({ or: ['yes'] }, { yes: () => true });

      expect(errors).toHaveLength(0);
    });

    test('#08 => or predicate returns true', () => {
      const { predicate } = toPredicate({ or: ['yes'] }, { yes: () => true });

      expect(predicate!({} as any)).toBe(true);
    });
  });

  describe('#04 => _toPredicate', () => {
    test('#01 => returns no errors', () => {
      const { errors } = _toPredicate('isTrue', { isTrue: () => true });

      expect(errors).toHaveLength(0);
    });

    test('#02 => returns a function', () => {
      const { func } = _toPredicate('isTrue', { isTrue: () => true });

      expect(typeof func).toBe('function');
    });

    test('#03 => func returns true', () => {
      const { func } = _toPredicate('isTrue', { isTrue: () => true });

      expect((func as Fn)({} as any)).toBe(true);
    });
  });
});
