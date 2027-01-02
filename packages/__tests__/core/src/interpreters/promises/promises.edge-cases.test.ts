import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { DEFAULT_MAX_TIME_PROMISE } from '@bemedev/app/constants';
import { describe, expect, test, vi } from 'vite-plus/test';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe('#01 => promise actors edge cases', () => {
  describe('#15 => a synchronous throw from the source is routed to catch', () => {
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
      actors: {
        promises: {
          load: () => {
            throw 'sync';
          },
        },
      },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => flush', async () => {
      await flush();
    });

    test('#03 => value is failed', () => expect(service.value).toBe('failed'));
    test('#04 => received is sync', () => expect(received).toBe('sync'));
  });

  describe('#16 => a settlement while paused is ignored and not replayed on resume', () => {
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
    test('#03 => pause', service.pause);

    test('#04 => resolve the source', () => {
      resolveSource(1);
    });

    test('#05 => flush', async () => {
      await flush();
    });

    test('#06 => value is loading', () => expect(service.value).toBe('loading'));
    test('#07 => resume', service.resume);
    test('#08 => value is loading', () => expect(service.value).toBe('loading'));
  });

  describe('#17 => leaving the state aborts a pending source and cancels its timeout', () => {
    beforeAll(() => vi.useFakeTimers());
    afterAll(() => vi.useRealTimers());

    let caught = 0;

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
            on: { CANCEL: '/other' },
          },
          done: {},
          failed: {},
          other: {},
        },
      },
      {
        eventsMap: type({ CANCEL: 'never' }),
        actorsMap: type({ promises: { load: { then: 'number', catch: 'string' } } }),
      },
    ).provideOptions(() => ({
      actions: {
        onCatch: () => {
          caught++;
          return {};
        },
      },
      actors: { promises: { load: () => new Promise<number>(() => {}) } },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => value is loading', () => expect(service.value).toBe('loading'));

    test('#03 => send CANCEL', () => {
      service.send('CANCEL');
    });

    test('#04 => value is other', () => expect(service.value).toBe('other'));

    test('#05 => advance timers by 0', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#06 => timer count is 0', () => expect(vi.getTimerCount()).toBe(0));

    test('#07 => advance timers past the max', async () => {
      await vi.advanceTimersByTimeAsync(DEFAULT_MAX_TIME_PROMISE + 1);
    });

    test('#08 => value is other', () => expect(service.value).toBe('other'));
    test('#09 => caught is 0', () => expect(caught).toBe(0));
  });

  describe('#18 => two promise actors run independently and stale settlement is ignored', () => {
    const resolvers: ((value: number) => void)[] = [];
    const source = () =>
      new Promise<number>(resolve => {
        resolvers.push(resolve);
      });

    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: { actors: { a: { then: '/doneA' }, b: { then: '/doneB' } } },
          doneA: {},
          doneB: {},
        },
      },
      {
        actorsMap: type({
          promises: { a: { then: 'number' }, b: { then: 'number' } },
        }),
      },
    ).provideOptions(() => ({ actors: { promises: { a: source, b: source } } }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => value is loading', () => expect(service.value).toBe('loading'));
    test('#03 => resolvers has length 2', () => expect(resolvers).toHaveLength(2));

    test('#04 => resolve the first actor', () => {
      resolvers[0](1);
    });

    test('#05 => flush', async () => {
      await flush();
    });

    test('#06 => value is doneA', () => expect(service.value).toBe('doneA'));

    test('#07 => resolve the second actor', () => {
      resolvers[1](2);
    });

    test('#08 => flush', async () => {
      await flush();
    });

    test('#09 => value stays doneA', () => expect(service.value).toBe('doneA'));
  });

  describe('#19 => a catch-only promise routes a rejection to catch', () => {
    let received: any;

    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: {
            actors: { load: { catch: { target: '/failed', actions: 'onCatch' } } },
          },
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
      actors: {
        promises: {
          load: async (): Promise<number> => {
            throw 'nope';
          },
        },
      },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => flush', async () => {
      await flush();
    });

    test('#03 => value is failed', () => expect(service.value).toBe('failed'));
    test('#04 => received is nope', () => expect(received).toBe('nope'));
  });

  describe('#20 => an aborted sibling entry is skipped when a later entry settles', () => {
    const resolvers: Record<string, (value: number) => void> = {};
    const source = (id: string) => () =>
      new Promise<number>(resolve => {
        resolvers[id] = resolve;
      });

    const machine = createMachine(
      {
        initial: 'parent',
        states: {
          parent: {
            initial: 'a',
            actors: {
              first: { then: '/parent/b' },
              second: { then: '/done' },
              third: { then: '/done' },
            },
            states: {
              a: { on: { SWAP: '/parent/b' } },
              b: { on: { SWAP: '/parent/a' } },
            },
          },
          done: {},
        },
      },
      {
        eventsMap: type({ SWAP: 'never' }),
        actorsMap: type({
          promises: {
            first: { then: 'number' },
            second: { then: 'number' },
            third: { then: 'number' },
          },
        }),
      },
    ).provideOptions(() => ({
      actors: { promises: { first: source('first'), second: source('second') } },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => value is parent a', () =>
      expect(service.value).toStrictEqual({ parent: 'a' }));

    test('#03 => first and second started', () =>
      expect(Object.keys(resolvers).sort()).toStrictEqual(['first', 'second']));

    test('#04 => resolve first', () => {
      resolvers.first(1);
    });

    test('#05 => flush', async () => {
      await flush();
    });

    test('#06 => value is parent b', () =>
      expect(service.value).toStrictEqual({ parent: 'b' }));

    test('#07 => provide third promise source', () => {
      service.provideOptions(() => ({
        actors: { promises: { third: source('third') } },
      }));
    });

    test('#08 => send SWAP', () => {
      service.send('SWAP');
    });

    test('#09 => value is parent a', () =>
      expect(service.value).toStrictEqual({ parent: 'a' }));

    test('#10 => third started', () =>
      expect(typeof resolvers.third).toBe('function'));

    test('#11 => resolve third', () => {
      resolvers.third(3);
    });

    test('#12 => flush', async () => {
      await flush();
    });

    test('#13 => value is done', () => expect(service.value).toBe('done'));
  });
});
