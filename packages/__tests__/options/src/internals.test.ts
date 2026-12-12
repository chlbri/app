import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';
import { buildHelpers, createOptions, same } from '@bemedev/app-options';

const config = {
  initial: 'idle',
  states: { idle: { on: { SEND: '/done' } }, done: {} },
} as const;

const syncContract = createContract(config, { sync: true });
const asyncContract = createContract(config, {
  pContext: type({ token: 'string' }),
});

describe('#01 => buildHelpers plugins', () => {
  test('#01 => applies a pair plugin', () => {
    const helpers = buildHelpers({
      contract: syncContract,
      plugins: [{ doubled: same((value: number) => value * 2) }] as any,
    }) as any;

    expect(helpers.doubled(2)).toBe(4);
  });

  test('#02 => a function plugin receives the contract and current helpers', () => {
    const plugin = vi.fn(({ contract, utilities }: any) => ({
      syncFlag: same(() => ({
        isSync: contract.types?.sync === true,
        hasAssign: 'assign' in utilities,
      })),
    }));

    const helpers = buildHelpers({
      contract: syncContract,
      plugins: [plugin] as any,
    }) as any;

    expect(helpers.syncFlag()).toStrictEqual({ isSync: true, hasAssign: true });
  });

  test('#03 => normalizes every plugin descriptor shape', () => {
    const fn = () => 1;
    const plugin = {
      plain: fn,
      falsy: undefined,
      onlySync: { sync: fn },
      onlyAsync: { async: fn },
      weird: { foo: 1 },
    };

    expect(() =>
      buildHelpers({ contract: asyncContract, plugins: [plugin] as any }),
    ).not.toThrow();
  });

  test('#04 => rejects overriding a default helper', () => {
    expect(() =>
      buildHelpers({
        contract: syncContract,
        plugins: [{ assign: same(() => 0) }] as any,
      }),
    ).toThrow('A plugin cannot override the default utility "assign"');
  });

  test('#05 => caches the helper surface by plugin identity', () => {
    const plugin = { doubled: same((value: number) => value * 2) };

    const first = buildHelpers({ contract: syncContract, plugins: [plugin] as any });
    const second = buildHelpers({
      contract: syncContract,
      plugins: [plugin] as any,
    });

    expect(first).toBe(second);
  });
});

describe('#02 => guard helper paths', () => {
  const state = {
    pContext: { token: 'token' },
    context: { count: 1 },
    event: { type: 'SEND', payload: {} },
  };

  const options = createOptions(asyncContract)(({ isValue }) => ({
    guards: {
      events: isValue('events', state.event),
      pContext: isValue('pContext.token', 'token'),
      fallback: isValue('events.type', 'SEND'),
    },
  }));

  test('#01 => the events path compares the whole event', () => {
    expect(options.guards!.events!(state as any)).toBe(true);
  });

  test('#02 => the pContext path is resolved', () => {
    expect(options.guards!.pContext!(state as any)).toBe(true);
  });

  test('#03 => an unknown path falls back to the event lookup', () => {
    expect(options.guards!.fallback!(state as any)).toBe(true);
  });
});

describe('#03 => _for rejects non-positive counts', () => {
  const options = createOptions(asyncContract)(({ _for }) => ({
    actions: {
      zero: _for(0, (() => ({})) as any),
      negative: _for(-3, (() => ({})) as any),
      notANumber: _for(NaN, (() => ({})) as any),
      infinite: _for(Infinity, (() => ({})) as any),
      positive: _for(2, (() => ({})) as any),
    },
  }));

  test('#01 => zero count is a no-op', async () => {
    await expect(options.actions!.zero!({} as any)).resolves.toStrictEqual({
      mergers: [],
    });
  });

  test('#02 => negative count is a no-op', async () => {
    await expect(options.actions!.negative!({} as any)).resolves.toStrictEqual({
      mergers: [],
    });
  });

  test('#03 => NaN count is a no-op', async () => {
    await expect(options.actions!.notANumber!({} as any)).resolves.toStrictEqual({
      mergers: [],
    });
  });

  test('#04 => infinite count is a no-op', async () => {
    await expect(options.actions!.infinite!({} as any)).resolves.toStrictEqual({
      mergers: [],
    });
  });

  test('#05 => a positive count runs the action', async () => {
    await expect(options.actions!.positive!({} as any)).resolves.toStrictEqual({
      mergers: [],
    });
  });
});
