import { valueToNodeConfig } from '@bemedev/app/states';

describe('valueToNode - coverage', () => {
  test('#01 => from not inside keys of body', () => {
    const out = valueToNodeConfig({}, 'state1');
    expect(out).toStrictEqual({});
  });

  test('#02 => cannotContinue=true: skips redundant initial child when deeper path already in flatFrom', () => {
    // decomposeSV({ a: 'b' }) = ['a', 'a.b'] → flatFrom = ['/a', '/a/b']
    // For key1='/a': initial='b', cannotContinue=true because '/a/b' starts with '/a/'
    // Line 81: the `if (cannotContinue) return` branch is taken
    const body = {
      initial: 'a',
      states: { a: { initial: 'b', states: { b: {} } } },
    };

    const out = valueToNodeConfig(body as any, { a: 'b' });

    expect(out).toStrictEqual({
      initial: 'a',
      states: { a: { initial: 'b', states: { b: {} } } },
    });
  });

  test('#03 => cannotContinue=false: adds initial child when no deeper path exists in flatFrom', () => {
    // decomposeSV({ a: {} }) = ['a'] → flatFrom = ['/a']
    // For key1='/a': initial='b', cannotContinue=false (no key starts with '/a/')
    // Lines 82-83: out1['/a/b'] is set
    const body = {
      initial: 'a',
      states: { a: { initial: 'b', states: { b: {} } } },
    };

    const out = valueToNodeConfig(body as any, { a: {} } as any);

    expect(out).toStrictEqual({
      initial: 'a',
      states: { a: { initial: 'b', states: { b: {} } } },
    });
  });

  test('#04 => string value inside the body selects the target and seeds sibling regions', () => {
    const body = {
      type: 'parallel',
      states: {
        target: { initial: 'a', states: { a: {}, b: {} } },
        sibling: { initial: 's', states: { s: {} } },
      },
    };

    const out = valueToNodeConfig(body as any, '/target/a');

    expect(out).toStrictEqual({
      type: 'parallel',
      states: {
        target: { states: { a: {} }, initial: 'a' },
        sibling: { initial: 's', states: { s: {} } },
      },
    });
  });

  test('#05 => string value seeds nested parallel siblings and stops on a missing initial', () => {
    const body = {
      type: 'parallel',
      states: {
        target: { initial: 'a', states: { a: {}, b: {} } },
        nested: {
          type: 'parallel',
          states: {
            kept: { initial: 'x', states: { x: {} } },
            parallelChild: {
              type: 'parallel',
              states: { leaf: { initial: 'z', states: { z: {} } } },
            },
          },
        },
        broken: { initial: 'missing' },
      },
    };

    const out = valueToNodeConfig(body as any, '/target/a');

    expect(out).toStrictEqual({
      type: 'parallel',
      states: {
        target: { states: { a: {} }, initial: 'a' },
        nested: {
          type: 'parallel',
          states: {
            kept: { initial: 'x', states: { x: {} } },
            parallelChild: {
              type: 'parallel',
              states: { leaf: { initial: 'z', states: { z: {} } } },
            },
          },
        },
        broken: { initial: 'missing' },
      },
    });
  });

  test('#06 => string value inside a nested parallel region seeds its sibling region', () => {
    const body = {
      type: 'parallel',
      states: {
        nested: {
          type: 'parallel',
          states: {
            kept: { initial: 'x', states: { x: {} } },
            other: { initial: 'y', states: { y: {} } },
          },
        },
      },
    };

    const out = valueToNodeConfig(body as any, '/nested/kept/x');

    expect(out).toStrictEqual({
      type: 'parallel',
      states: {
        nested: {
          type: 'parallel',
          states: {
            kept: { initial: 'x', states: { x: {} } },
            other: { initial: 'y', states: { y: {} } },
          },
        },
      },
    });
  });
});
