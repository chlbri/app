import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';
import { createOptions } from '@bemedev/app-options';

const config = {
  initial: 'idle',
  states: { idle: { on: { SEND: '/done' } }, done: {} },
} as const;

const asyncContract = createContract(config, {
  pContext: type({ token: 'string' }),
});

describe('#01 => guard helper paths', () => {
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

describe('#02 => _for rejects non-positive counts', () => {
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
