import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { DEFAULT_MAX_TIME_PROMISE } from '@bemedev/app/constants';
import { describe, expect, test, vi } from 'vite-plus/test';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe('#01 => promise actors', () => {
  describe('#01 => entry actions finish before the source and the promise is non-blocking', () => {
    const order: string[] = [];
    let resolvePromise!: (value: number) => void;
    const promise = new Promise<number>(resolve => {
      resolvePromise = resolve;
    });

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: '/loading' } },
          loading: {
            entry: ['onEnter'],
            actors: {
              fetch: {
                then: { target: '/done', actions: 'onThen' },
                catch: { target: '/failed', actions: 'onCatch' },
                finally: ['onFinally'],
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
        context: type({ value: 'number' }),
        eventsMap: type({ GO: 'never', CANCEL: 'never' }),
        actorsMap: type({
          promises: { fetch: { then: 'number', catch: 'string' } },
        }),
      },
    ).provideOptions(({ action }) => ({
      actions: {
        onEnter: action(() => {
          order.push('entry');
        }),
        onThen: action({
          'fetch::then': ({ payload }) => {
            order.push(`then:${payload}`);
          },
        }),
        onCatch: action({
          'fetch::catch': ({ payload }) => {
            order.push(`catch:${payload}`);
            return {};
          },
        }),
        onFinally: action(() => {
          order.push('finally');
          return {};
        }),
      },
      actors: {
        promises: {
          fetch: () => {
            order.push('source');
            return promise;
          },
        },
      },
    }));

    const service = interpret(machine, { context: { value: 0 } });

    test('#01 => start', service.start);
    test('#02 => order is empty', () => expect(order).toEqual([]));

    test('#03 => send GO', () => {
      service.send('GO');
    });

    test('#04 => value is loading', () => expect(service.value).toBe('loading'));

    test('#05 => order is entry then source', () =>
      expect(order).toEqual(['entry', 'source']));

    test('#06 => send CANCEL', () => {
      service.send('CANCEL');
    });

    test('#07 => value is other', () => expect(service.value).toBe('other'));

    test('#08 => resolve the promise', () => {
      resolvePromise(42);
    });

    test('#09 => flush', async () => {
      await flush();
    });

    test('#10 => value stays other', () => expect(service.value).toBe('other'));

    test('#11 => order is unchanged', () =>
      expect(order).toEqual(['entry', 'source']));
  });

  describe('#02 => then switches state, runs finally and continues _next', () => {
    const order: string[] = [];

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: '/loading' } },
          loading: {
            actors: {
              load: {
                then: { target: '/done', actions: 'onThen' },
                finally: ['onFinally'],
              },
            },
          },
          done: { always: '/final' },
          final: {},
        },
      },
      {
        context: type({ value: 'number' }),
        eventsMap: type({ GO: 'never' }),
        actorsMap: type({ promises: { load: { then: 'number' } } }),
      },
    ).provideOptions(({ assign }) => ({
      actions: {
        onThen: assign('value', { 'load::then': ({ payload }) => payload }),
        onFinally: () => {
          order.push('finally');
          return {};
        },
      },
      actors: { promises: { load: async () => 7 } },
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

    test('#04 => value is final', () => expect(service.value).toBe('final'));
    test('#05 => context value is 7', () => expect(service.context.value).toBe(7));
    test('#06 => order is finally', () => expect(order).toEqual(['finally']));
  });

  describe('#03 => catch switches state, runs finally and carries the rejection payload', () => {
    const order: string[] = [];
    let received: any;

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: '/loading' } },
          loading: {
            actors: {
              load: {
                then: '/done',
                catch: { target: '/failed', actions: 'onCatch' },
                finally: { guards: 'alwaysTrue', actions: 'onFinally' },
              },
            },
          },
          done: {},
          failed: {},
        },
      },
      {
        context: type({ value: 'string' }),
        eventsMap: type({ GO: 'never' }),
        actorsMap: type({ promises: { load: { then: 'number', catch: 'string' } } }),
      },
    ).provideOptions(() => ({
      actions: {
        onCatch: {
          'load::catch': ({ payload }) => {
            received = payload;
            order.push(`catch:${payload}`);
            return {};
          },
        },
        onFinally: () => {
          order.push('finally');
          return {};
        },
      },
      guards: { alwaysTrue: () => true },
      actors: {
        promises: {
          load: async (): Promise<number> => {
            throw 'boom';
          },
        },
      },
    }));

    const service = interpret(machine, { context: { value: '' } });

    test('#01 => start', service.start);

    test('#02 => send GO then value is loading', () => {
      service.send('GO');
      expect(service.value).toBe('loading');
    });

    test('#03 => flush', async () => {
      await flush();
    });

    test('#04 => value is failed', () => expect(service.value).toBe('failed'));
    test('#05 => received is boom', () => expect(received).toBe('boom'));

    test('#06 => order is catch boom then finally', () =>
      expect(order).toEqual(['catch:boom', 'finally']));
  });

  describe('#04 => missing promise source records a warning', () => {
    const machine = createMachine(
      {
        initial: 'idle',
        states: { idle: { actors: { load: { then: '/done' } } }, done: {} },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    );

    const service = interpret(machine, { mode: 'normal' });

    test('#01 => start', service.start);

    test('#02 => warning is recorded', () =>
      expect(Array.from(service._warningsCollector ?? [])).toContain(
        'Promise (load) is not defined',
      ));
  });

  describe('#05 => re-entry restarts the promise', () => {
    const source = vi.fn(async () => 1);

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { actors: { load: { then: '/done' } }, on: { LEAVE: '/other' } },
          other: { on: { BACK: '/idle' } },
          done: {},
        },
      },
      {
        eventsMap: type({ LEAVE: 'never', BACK: 'never' }),
        actorsMap: type({ promises: { load: { then: 'number' } } }),
      },
    ).provideOptions(() => ({ actors: { promises: { load: source } } }));

    const service = interpret(machine);

    test('#01 => leave before the source settles keeps other', async () => {
      service.start();
      expect(source).toHaveBeenCalledTimes(1);
      service.send('LEAVE');
      expect(service.value).toBe('other');
      await flush();
      expect(service.value).toBe('other');
    });

    test('#02 => back restarts the source and resolves to done', async () => {
      service.send('BACK');
      expect(service.value).toBe('idle');
      expect(source).toHaveBeenCalledTimes(2);
      await flush();
      expect(service.value).toBe('done');
    });
  });

  describe('#06 => settlement of a previous entry is ignored after re-entry', () => {
    const resolvers: ((value: number) => void)[] = [];
    const source = vi.fn(
      () =>
        new Promise<number>(resolve => {
          resolvers.push(resolve);
        }),
    );

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { actors: { load: { then: '/done' } }, on: { LEAVE: '/other' } },
          other: { on: { BACK: '/idle' } },
          done: {},
        },
      },
      {
        eventsMap: type({ LEAVE: 'never', BACK: 'never' }),
        actorsMap: type({ promises: { load: { then: 'number' } } }),
      },
    ).provideOptions(() => ({ actors: { promises: { load: source } } }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => send LEAVE', () => {
      service.send('LEAVE');
    });

    test('#03 => send BACK', () => {
      service.send('BACK');
    });

    test('#04 => source called twice', () =>
      expect(source).toHaveBeenCalledTimes(2));

    test('#05 => resolve the first entry', () => {
      resolvers[0](1);
    });

    test('#06 => flush', async () => {
      await flush();
    });

    test('#07 => value is idle', () => expect(service.value).toBe('idle'));

    test('#08 => resolve the second entry', () => {
      resolvers[1](2);
    });

    test('#09 => flush', async () => {
      await flush();
    });

    test('#10 => value is done', () => expect(service.value).toBe('done'));
  });

  describe('#07 => a state left immediately by always does not start its source', () => {
    const skipped = vi.fn(async () => 0);
    const started = vi.fn(async () => 1);

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: '/loading' } },
          loading: { actors: { skipped: { then: '/failed' } }, always: '/ready' },
          ready: { actors: { started: { then: '/done' } } },
          done: {},
          failed: {},
        },
      },
      {
        eventsMap: type({ GO: 'never' }),
        actorsMap: type({
          promises: { skipped: { then: 'number' }, started: { then: 'number' } },
        }),
      },
    ).provideOptions(() => ({ actors: { promises: { skipped, started } } }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => send GO reaches ready without starting skipped', () => {
      service.send('GO');
      expect(service.value).toBe('ready');
      expect(skipped).not.toHaveBeenCalled();
      expect(started).toHaveBeenCalledOnce();
    });

    test('#03 => flush', async () => {
      await flush();
    });

    test('#04 => value is done', () => expect(service.value).toBe('done'));
  });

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

  describe('#20 => a then without target keeps the state and only applies actions', () => {
    const source = vi.fn(async () => 5);

    const machine = createMachine(
      {
        initial: 'loading',
        states: { loading: { actors: { load: { then: { actions: 'onThen' } } } } },
      },
      {
        context: type({ value: 'number' }),
        actorsMap: type({ promises: { load: { then: 'number' } } }),
      },
    ).provideOptions(({ assign }) => ({
      actions: {
        onThen: assign('value', { 'load::then': ({ payload }) => payload }),
      },
      actors: { promises: { load: source } },
    }));

    const service = interpret(machine, { context: { value: 0 } });

    test('#01 => start', service.start);

    test('#02 => flush', async () => {
      await flush();
    });

    test('#03 => value is loading', () => expect(service.value).toBe('loading'));
    test('#04 => context value is 5', () => expect(service.context.value).toBe(5));
    test('#05 => source called once', () => expect(source).toHaveBeenCalledOnce());
  });

  describe('#21 => a catch-less rejection runs finally and keeps the state', () => {
    const order: string[] = [];

    const machine = createMachine(
      {
        initial: 'loading',
        states: { loading: { actors: { load: { finally: 'onFinally' } } } },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      actions: {
        onFinally: () => {
          order.push('finally');
          return {};
        },
      },
      actors: {
        promises: {
          load: async (): Promise<number> => {
            throw 'boom';
          },
        },
      },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => flush', async () => {
      await flush();
    });

    test('#03 => value is loading', () => expect(service.value).toBe('loading'));
    test('#04 => order is finally', () => expect(order).toEqual(['finally']));
  });

  describe('#22 => a finally-only promise runs finally on resolution', () => {
    const order: string[] = [];

    const machine = createMachine(
      {
        initial: 'loading',
        states: { loading: { actors: { load: { finally: 'onFinally' } } } },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      actions: {
        onFinally: () => {
          order.push('finally');
          return {};
        },
      },
      actors: { promises: { load: async () => 1 } },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => flush', async () => {
      await flush();
    });

    test('#03 => value is loading', () => expect(service.value).toBe('loading'));
    test('#04 => order is finally', () => expect(order).toEqual(['finally']));
  });

  describe('#23 => a settlement can enter a state that starts another promise', () => {
    const order: string[] = [];

    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: { actors: { first: { then: '/second' } } },
          second: { actors: { second: { then: '/done' } } },
          done: {},
        },
      },
      {
        actorsMap: type({
          promises: { first: { then: 'number' }, second: { then: 'number' } },
        }),
      },
    ).provideOptions(() => ({
      actors: {
        promises: {
          first: async () => {
            order.push('first');
            return 1;
          },
          second: async () => {
            order.push('second');
            return 2;
          },
        },
      },
    }));

    const service = interpret(machine);

    test('#01 => start then order is first', () => {
      service.start();
      expect(order).toEqual(['first']);
    });

    test('#02 => flush', async () => {
      await flush();
    });

    test('#03 => order is first then second', () =>
      expect(order).toEqual(['first', 'second']));

    test('#04 => value is done', () => expect(service.value).toBe('done'));
  });

  describe('#24 => a nested state promise starts on child entry and aborts on exit', () => {
    const resolvers: ((value: number) => void)[] = [];
    const source = vi.fn(
      () =>
        new Promise<number>(resolve => {
          resolvers.push(resolve);
        }),
    );

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: '/parent/idle' } },
          parent: {
            initial: 'idle',
            states: {
              idle: { on: { NEXT: '/parent/loading' } },
              loading: {
                actors: { load: { then: '/done' } },
                on: { BACK: '/parent/idle' },
              },
            },
          },
          done: {},
        },
      },
      {
        eventsMap: type({ GO: 'never', NEXT: 'never', BACK: 'never' }),
        actorsMap: type({ promises: { load: { then: 'number' } } }),
      },
    ).provideOptions(() => ({ actors: { promises: { load: source } } }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => value is idle', () => expect(service.value).toBe('idle'));
    test('#03 => source is not called', () => expect(source).not.toHaveBeenCalled());

    test('#04 => send GO', () => {
      service.send('GO');
    });

    test('#05 => value is parent idle', () =>
      expect(service.value).toEqual({ parent: 'idle' }));

    test('#06 => source is still not called', () =>
      expect(source).not.toHaveBeenCalled());

    test('#07 => send NEXT', () => {
      service.send('NEXT');
    });

    test('#08 => value is parent loading', () =>
      expect(service.value).toEqual({ parent: 'loading' }));

    test('#09 => source is called once', () =>
      expect(source).toHaveBeenCalledOnce());

    test('#10 => send BACK', () => {
      service.send('BACK');
    });

    test('#11 => value is parent idle', () =>
      expect(service.value).toEqual({ parent: 'idle' }));

    test('#12 => resolve the first source', () => {
      resolvers[0](1);
    });

    test('#13 => flush', async () => {
      await flush();
    });

    test('#14 => value stays parent idle', () =>
      expect(service.value).toEqual({ parent: 'idle' }));

    test('#15 => send NEXT again', () => {
      service.send('NEXT');
    });

    test('#16 => source is called twice', () =>
      expect(source).toHaveBeenCalledTimes(2));

    test('#17 => resolve the second source', () => {
      resolvers[1](2);
    });

    test('#18 => flush', async () => {
      await flush();
    });

    test('#19 => value is done', () => expect(service.value).toBe('done'));
  });

  describe('#25 => multiple promises race and the fastest one wins', () => {
    beforeAll(() => vi.useFakeTimers());
    afterAll(() => vi.useRealTimers());

    const order: string[] = [];
    const source = (name: string, delay: number) =>
      vi.fn(async (_state: any, signal?: AbortSignal) => {
        order.push(`start:${name}`);
        await new Promise<void>(resolve => {
          if (signal?.aborted) return;
          const timer = setTimeout(resolve, delay);
          signal?.addEventListener('abort', () => clearTimeout(timer), {
            once: true,
          });
        });
        order.push(`resolved:${name}`);
        return name;
      });
    const slow = source('slow', 100);
    const fast = source('fast', 10);
    const medium = source('medium', 50);

    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: {
            actors: {
              slow: { then: '/doneSlow' },
              fast: { then: '/doneFast' },
              medium: { then: '/doneMedium' },
            },
          },
          doneSlow: {},
          doneFast: {},
          doneMedium: {},
        },
      },
      {
        actorsMap: type({
          promises: {
            slow: { then: 'string' },
            fast: { then: 'string' },
            medium: { then: 'string' },
          },
        }),
      },
    ).provideOptions(() => ({ actors: { promises: { slow, fast, medium } } }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => value is loading', () => expect(service.value).toBe('loading'));

    test('#03 => slow source is called once', () =>
      expect(slow).toHaveBeenCalledOnce());
    test('#04 => fast source is called once', () =>
      expect(fast).toHaveBeenCalledOnce());
    test('#05 => medium source is called once', () =>
      expect(medium).toHaveBeenCalledOnce());
    test('#06 => all three sources started in order', () =>
      expect(order).toEqual(['start:slow', 'start:fast', 'start:medium']));

    test('#07 => advance timers by 10 ms', async () => {
      await vi.advanceTimersByTimeAsync(10);
    });

    test('#08 => value is doneFast', () => expect(service.value).toBe('doneFast'));
    test('#09 => only the fastest source resolved', () =>
      expect(order).toEqual([
        'start:slow',
        'start:fast',
        'start:medium',
        'resolved:fast',
      ]));

    test('#10 => advance timers by 200 ms', async () => {
      await vi.advanceTimersByTimeAsync(200);
    });

    test('#11 => value stays doneFast', () =>
      expect(service.value).toBe('doneFast'));

    test('#12 => only the fastest source resolved', () =>
      expect(order).toEqual([
        'start:slow',
        'start:fast',
        'start:medium',
        'resolved:fast',
      ]));

    test('#13 => advance timers by 20_000 ms', async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });

    test('#14 => only the fastest source resolved', () =>
      expect(order).toEqual([
        'start:slow',
        'start:fast',
        'start:medium',
        'resolved:fast',
      ]));

    test('#15 => stop', service.stop);
  });
});
