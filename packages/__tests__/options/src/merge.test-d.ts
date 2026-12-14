import type { MergeOptions } from '@bemedev/app-options/plugins';

describe('#01 => MergeOptions', () => {
  test('#01 => an any-valued index signature does not erase the incoming record', () => {
    type Merged = MergeOptions<
      { plugins: Record<string, any> },
      { plugins: { view: () => string } }
    >;

    expectTypeOf<Merged['plugins']>().toEqualTypeOf<{ view: () => string }>();
  });

  test('#02 => an any-valued index signature does not erase the existing record', () => {
    type Merged = MergeOptions<
      { plugins: { view: () => string } },
      { plugins: Record<string, any> }
    >;

    expectTypeOf<Merged['plugins']>().toEqualTypeOf<{ view: () => string }>();
  });

  test('#03 => two any-valued index signatures stay any', () => {
    type Merged = MergeOptions<
      { plugins: Record<string, any> },
      { plugins: Record<string, any> }
    >;

    expectTypeOf<Merged['plugins']>().toBeAny();
  });

  test('#04 => precise records are still concatenated', () => {
    type Merged = MergeOptions<
      { plugins: { view: () => string } },
      { plugins: { rebatch: () => number } }
    >;

    expectTypeOf<Merged['plugins']>().toExtend<{
      view: () => string;
      rebatch: () => number;
    }>();
  });
});
