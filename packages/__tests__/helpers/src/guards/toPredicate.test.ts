import type { Fn } from '@bemedev/app/bemedev';
import { _toPredicate, toPredicate } from '@bemedev/app/guards';
import { sleep } from '@bemedev/sleep';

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

  describe('#03 => toPredicate.async', () => {
    test('#01 => toPredicateAsync - and', () => {
      const out = toPredicate.async(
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

    test('#02 => toPredicateAsync - or', () => {
      const out = toPredicate.async(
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

    describe('#03 => resolves sync predicates', () => {
      const { predicate, errors } = toPredicate.async('isTrue', {
        isTrue: () => true,
      });

      test('#01 => errors is empty', () => expect(errors).toHaveLength(0));

      test('#02 => predicate resolves to true', async () => {
        const res = await predicate!({} as any);
        expect(res).toBe(true);
      });
    });

    describe('#04 => resolves async predicates', () => {
      const { predicate, errors } = toPredicate.async('isTrueAsync', {
        isTrueAsync: async () => {
          await sleep(0);
          return true;
        },
      });

      test('#01 => errors is empty', () => expect(errors).toHaveLength(0));

      test('#02 => predicate resolves to true', async () => {
        const res = await predicate!({} as any);
        expect(res).toBe(true);
      });
    });

    describe('#05 => returns false if a sync predicate throws', () => {
      const { predicate, errors } = toPredicate.async('throwsSync', {
        throwsSync: () => {
          throw new Error('sync failure');
        },
      });

      test('#01 => errors is empty', () => expect(errors).toHaveLength(0));

      test('#02 => predicate resolves to false', async () => {
        const res = await predicate!({} as any);
        expect(res).toBe(false);
      });
    });

    describe('#06 => returns false if an async predicate rejects', () => {
      const { predicate, errors } = toPredicate.async('rejectsAsync', {
        rejectsAsync: async () => {
          await sleep(0);
          throw new Error('async failure');
        },
      });

      test('#01 => errors is empty', () => expect(errors).toHaveLength(0));

      test('#02 => predicate resolves to false', async () => {
        const res = await predicate!({} as any);
        expect(res).toBe(false);
      });
    });
  });

  describe('#05 => empty logical groups and boolean guards', () => {
    test('#01 => sync empty and returns only errors', () => {
      expect(_toPredicate({ and: [] }, {})).toStrictEqual({ errors: [] });
    });

    test('#02 => sync empty or returns only errors', () => {
      expect(_toPredicate({ or: [] }, {})).toStrictEqual({ errors: [] });
    });

    test('#03 => async empty or returns only errors', () => {
      expect(_toPredicate.async({ or: [] }, {})).toStrictEqual({ errors: [] });
    });

    test('#04 => a boolean guard resolves to a constant predicate', () => {
      const { func, errors } = _toPredicate.async('flag', { flag: true } as any);

      expect(errors).toHaveLength(0);
      expect((func as Fn)()).toBe(true);
    });

    test('#05 => sync and resolves when a guard exists', () => {
      const { predicate, errors } = toPredicate(
        { and: ['yes'] },
        { yes: () => true },
      );

      expect(errors).toHaveLength(0);
      expect(predicate!({} as any)).toBe(true);
    });

    test('#06 => sync or resolves when a guard exists', () => {
      const { predicate, errors } = toPredicate(
        { or: ['yes'] },
        { yes: () => true },
      );

      expect(errors).toHaveLength(0);
      expect(predicate!({} as any)).toBe(true);
    });

    test('#07 => async or resolves when a guard exists', async () => {
      const { predicate, errors } = toPredicate.async(
        { or: ['yes'] },
        { yes: () => true },
      );

      expect(errors).toHaveLength(0);
      expect(await predicate!({} as any)).toBe(true);
    });

    test('#08 => a sync boolean guard resolves to a constant predicate', () => {
      const { func, errors } = _toPredicate('flag', { flag: true } as any);

      expect(errors).toHaveLength(0);
      expect((func as Fn)()).toBe(true);
    });

    test('#09 => async empty and returns only errors', () => {
      expect(_toPredicate.async({ and: [] }, {})).toStrictEqual({ errors: [] });
    });

    test('#10 => async and resolves when a guard exists', async () => {
      const { predicate, errors } = toPredicate.async(
        { and: ['yes'] },
        { yes: () => true },
      );

      expect(errors).toHaveLength(0);
      expect(await predicate!({} as any)).toBe(true);
    });
  });

  describe('#04 => _toPredicate & _toPredicate.async', () => {
    describe('#01 => _toPredicate returns structured function tree', () => {
      const { func, errors } = _toPredicate('isTrue', { isTrue: () => true });

      test('#01 => errors is empty', () => expect(errors).toHaveLength(0));

      test('#02 => func is a function', () => {
        expect(typeof func).toBe('function');
      });

      test('#03 => func returns true', () => {
        expect((func as Fn)({} as any)).toBe(true);
      });
    });

    describe('#02 => _toPredicate.async returns structured function tree for async predicates', () => {
      const { func, errors } = _toPredicate.async('isTrueAsync', {
        isTrueAsync: async () => {
          await sleep(0);
          return true;
        },
      });

      test('#01 => errors is empty', () => expect(errors).toHaveLength(0));

      test('#02 => func is a function', () => {
        expect(typeof func).toBe('function');
      });

      test('#03 => func resolves to true', async () => {
        const res = await (func as Fn)({} as any);
        expect(res).toBe(true);
      });
    });
  });
});
