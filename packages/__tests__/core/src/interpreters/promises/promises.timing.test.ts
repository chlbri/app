import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { DEFAULT_MAX_TIME_PROMISE } from '@bemedev/app/constants';
import { describe, expect, test, vi } from 'vite-plus/test';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe('#01 => promise actors timing', () => {
  describe('#08 => a source times out into catch after DEFAULT_MAX_TIME_PROMISE', () => {
    beforeAll(() => vi.useFakeTimers());
    afterAll(() => vi.useRealTimers());

    let received: any;

    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: {
            actors: {
              load: {
                then: '/done',
                catch: { target: '/failed', actions: 'onCatch' },
              },
            },
          },
          done: {},
          failed: {},
        },
      },
      {
        actorsMap: type({ promises: { load: { then: 'number', catch: 'string' } } }),
      },
    ).provideOptions(() => ({
      actions: {
        onCatch: {
          'load::catch': ({ payload }) => {
            received = payload;
            return {};
          },
        },
      },
      actors: { promises: { load: () => new Promise<number>(() => {}) } },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => value is loading', () => expect(service.value).toBe('loading'));

    test('#03 => advance timers past the max', async () => {
      await vi.advanceTimersByTimeAsync(DEFAULT_MAX_TIME_PROMISE + 1);
    });

    test('#04 => value is failed', () => expect(service.value).toBe('failed'));

    test('#05 => received is the timeout message', () =>
      expect(received).toBe(`Timed out after ${DEFAULT_MAX_TIME_PROMISE} ms.`));
  });

  describe('#09 => __longRuns: true lets a source outlive DEFAULT_MAX_TIME_PROMISE', () => {
    beforeAll(() => vi.useFakeTimers());
    afterAll(() => vi.useRealTimers());

    let resolveSource!: (value: number) => void;

    const machine = createMachine(
      {
        __longRuns: true,
        initial: 'loading',
        states: { loading: { actors: { load: { then: '/done' } } }, done: {} },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      actors: {
        promises: {
          load: () =>
            new Promise<number>(resolve => {
              resolveSource = resolve;
            }),
        },
      },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => advance timers past the max', async () => {
      await vi.advanceTimersByTimeAsync(DEFAULT_MAX_TIME_PROMISE + 1);
    });

    test('#03 => value is loading', () => expect(service.value).toBe('loading'));

    test('#04 => resolve the source', () => {
      resolveSource(1);
    });

    test('#05 => advance timers by 0', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#06 => value is done', () => expect(service.value).toBe('done'));
  });

  describe('#10 => softReset restarts an initial-state promise and ignores stale settlements', () => {
    const resolvers: ((value: number) => void)[] = [];
    const source = vi.fn(
      () =>
        new Promise<number>(resolve => {
          resolvers.push(resolve);
        }),
    );

    const machine = createMachine(
      {
        initial: 'loading',
        states: { loading: { actors: { load: { then: '/done' } } }, done: {} },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({ actors: { promises: { load: source } } }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => source called once', () => expect(source).toHaveBeenCalledTimes(1));
    test('#03 => softReset', service.softReset);
    test('#04 => value is loading', () => expect(service.value).toBe('loading'));

    test('#05 => source called twice', () =>
      expect(source).toHaveBeenCalledTimes(2));

    test('#06 => resolve the first source', () => {
      resolvers[0](1);
    });

    test('#07 => flush', async () => {
      await flush();
    });

    test('#08 => value is loading', () => expect(service.value).toBe('loading'));

    test('#09 => resolve the second source', () => {
      resolvers[1](2);
    });

    test('#10 => flush', async () => {
      await flush();
    });

    test('#11 => value is done', () => expect(service.value).toBe('done'));
  });

  describe('#11 => repeated softReset restores the initial context and send still works', () => {
    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: { target: '/done', actions: 'set' } } },
          done: { on: { BACK: '/idle' } },
        },
      },
      {
        context: type({ count: 'number' }),
        eventsMap: type({ GO: 'never', BACK: 'never' }),
      },
    ).provideOptions(({ assign }) => ({
      actions: { set: assign('count', () => 5) },
    }));

    const service = interpret(machine, { context: { count: 0 } });

    test('#01 => start', service.start);

    test('#02 => send GO', () => {
      service.send('GO');
    });

    test('#03 => value is done', () => expect(service.value).toBe('done'));
    test('#04 => count is 5', () => expect(service.context.count).toBe(5));
    test('#05 => softReset', service.softReset);
    test('#06 => value is idle', () => expect(service.value).toBe('idle'));
    test('#07 => count is 0', () => expect(service.context.count).toBe(0));

    test('#08 => send GO', () => {
      service.send('GO');
    });

    test('#09 => value is done', () => expect(service.value).toBe('done'));
    test('#10 => count is 5', () => expect(service.context.count).toBe(5));
    test('#11 => softReset', service.softReset);
    test('#12 => count is 0', () => expect(service.context.count).toBe(0));
  });

  describe('#12 => a settlement after stop is ignored', () => {
    let resolveSource!: (value: number) => void;
    const source = vi.fn(
      () =>
        new Promise<number>(resolve => {
          resolveSource = resolve;
        }),
    );

    const machine = createMachine(
      {
        initial: 'loading',
        states: { loading: { actors: { load: { then: '/done' } } }, done: {} },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({ actors: { promises: { load: source } } }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => value is loading', () => expect(service.value).toBe('loading'));
    test('#03 => stop', service.stop);

    test('#04 => resolve the source', () => {
      resolveSource(1);
    });

    test('#05 => flush', async () => {
      await flush();
    });

    test('#06 => value is loading', () => expect(service.value).toBe('loading'));
  });

  describe('#13 => a self-target transition does not restart the promise', () => {
    const source = vi.fn(() => new Promise<number>(() => {}));

    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: {
            actors: { load: { then: '/done' } },
            on: { STAY: '/loading', LEAVE: '/other' },
          },
          other: { on: { BACK: '/loading' } },
          done: {},
        },
      },
      {
        eventsMap: type({ STAY: 'never', LEAVE: 'never', BACK: 'never' }),
        actorsMap: type({ promises: { load: { then: 'number' } } }),
      },
    ).provideOptions(() => ({ actors: { promises: { load: source } } }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => source called once', () => expect(source).toHaveBeenCalledTimes(1));

    test('#03 => send STAY', () => {
      service.send('STAY');
    });

    test('#04 => value is loading', () => expect(service.value).toBe('loading'));

    test('#05 => source is still called once', () =>
      expect(source).toHaveBeenCalledTimes(1));

    test('#06 => send LEAVE', () => {
      service.send('LEAVE');
    });

    test('#07 => send BACK', () => {
      service.send('BACK');
    });

    test('#08 => value is loading', () => expect(service.value).toBe('loading'));

    test('#09 => source called twice', () =>
      expect(source).toHaveBeenCalledTimes(2));

    test('#10 => stop', service.stop);
  });

  describe('#14 => the source receives the current context then assigns its result', () => {
    let seen = 0;

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: { target: '/loading', actions: 'prepare' } } },
          loading: {
            actors: { load: { then: { target: '/done', actions: 'onThen' } } },
          },
          done: {},
        },
      },
      {
        context: type({ value: 'number' }),
        eventsMap: type({ GO: 'never' }),
        actorsMap: type({ promises: { load: { then: 'number' } } }),
      },
    ).provideOptions(({ assign }) => ({
      actions: {
        prepare: assign('value', () => 21),
        onThen: assign('value', { 'load::then': ({ payload }) => payload }),
      },
      actors: {
        promises: {
          load: async state => {
            seen = state.context.value;
            return state.context.value * 2;
          },
        },
      },
    }));

    const service = interpret(machine, { context: { value: 0 } });

    test('#01 => start', service.start);

    test('#02 => send GO then value is loading', () => {
      service.send('GO');
      expect(service.value).toBe('loading');
    });

    test('#03 => flush', async () => {
      await flush();
    });

    test('#04 => seen is 21', () => expect(seen).toBe(21));
    test('#05 => value is done', () => expect(service.value).toBe('done'));
    test('#06 => context value is 42', () => expect(service.context.value).toBe(42));
  });
});
