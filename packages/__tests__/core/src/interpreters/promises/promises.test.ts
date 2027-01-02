import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { DEFAULT_MAX_TIME_PROMISE } from '@bemedev/app/constants';
import { describe, expect, test, vi } from 'vite-plus/test';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe('#01 => promise actors', () => {
  test('#01 => entry actions finish before the source and the promise is non-blocking', async () => {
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

    service.start();
    expect(order).toEqual([]);

    service.send('GO');
    expect(service.value).toBe('loading');
    expect(order).toEqual(['entry', 'source']);

    // Non-blocking: another event transitions while the promise is pending.
    service.send('CANCEL');
    expect(service.value).toBe('other');

    resolvePromise(42);
    await flush();

    // Settlement after the origin state exited is ignored.
    expect(service.value).toBe('other');
    expect(order).toEqual(['entry', 'source']);
  });

  test('#02 => then switches state, runs finally and continues _next', async () => {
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
    service.start();
    service.send('GO');
    expect(service.value).toBe('loading');

    await flush();

    expect(service.value).toBe('final');
    expect(service.context.value).toBe(7);
    expect(order).toEqual(['finally']);
  });

  test('#03 => catch switches state, runs finally and carries the rejection payload', async () => {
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
    service.start();
    service.send('GO');
    expect(service.value).toBe('loading');

    await flush();

    expect(service.value).toBe('failed');
    expect(received).toBe('boom');
    expect(order).toEqual(['catch:boom', 'finally']);
  });

  test('#04 => missing promise source records a warning', () => {
    const machine = createMachine(
      {
        initial: 'idle',
        states: { idle: { actors: { load: { then: '/done' } } }, done: {} },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    );

    const service = interpret(machine, { mode: 'normal' });
    service.start();

    expect(Array.from(service._warningsCollector ?? [])).toContain(
      'Promise (load) is not defined',
    );
  });

  test('#05 => re-entry restarts the promise', async () => {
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
    service.start();
    expect(source).toHaveBeenCalledTimes(1);

    service.send('LEAVE');
    expect(service.value).toBe('other');
    await flush();
    expect(service.value).toBe('other');

    service.send('BACK');
    expect(service.value).toBe('idle');
    expect(source).toHaveBeenCalledTimes(2);

    await flush();
    expect(service.value).toBe('done');
  });

  test('#06 => settlement of a previous entry is ignored after re-entry', async () => {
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
    service.start();
    service.send('LEAVE');
    service.send('BACK');
    expect(source).toHaveBeenCalledTimes(2);

    // The previous entry's promise settles after re-entry: ignored.
    resolvers[0](1);
    await flush();
    expect(service.value).toBe('idle');

    // The new entry's promise settles: applied.
    resolvers[1](2);
    await flush();
    expect(service.value).toBe('done');
  });

  test('#07 => a state left immediately by always does not start its source', async () => {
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
    service.start();
    service.send('GO');

    expect(service.value).toBe('ready');
    expect(skipped).not.toHaveBeenCalled();
    expect(started).toHaveBeenCalledOnce();

    await flush();
    expect(service.value).toBe('done');
  });

  test('#08 => a source times out into catch after DEFAULT_MAX_TIME_PROMISE', async () => {
    vi.useFakeTimers();
    try {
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
          actorsMap: type({
            promises: { load: { then: 'number', catch: 'string' } },
          }),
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
      service.start();
      expect(service.value).toBe('loading');

      await vi.advanceTimersByTimeAsync(DEFAULT_MAX_TIME_PROMISE + 1);
      expect(service.value).toBe('failed');
      expect(received).toBe(`Timed out after ${DEFAULT_MAX_TIME_PROMISE} ms.`);
    } finally {
      vi.useRealTimers();
    }
  });

  test('#09 => __longRuns: true lets a source outlive DEFAULT_MAX_TIME_PROMISE', async () => {
    vi.useFakeTimers();
    try {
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
      service.start();

      await vi.advanceTimersByTimeAsync(DEFAULT_MAX_TIME_PROMISE + 1);
      expect(service.value).toBe('loading');

      resolveSource(1);
      await vi.advanceTimersByTimeAsync(0);
      expect(service.value).toBe('done');
    } finally {
      vi.useRealTimers();
    }
  });

  test('#10 => softReset restarts an initial-state promise and ignores stale settlements', async () => {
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
    service.start();
    expect(source).toHaveBeenCalledTimes(1);

    service.softReset();
    expect(service.value).toBe('loading');
    expect(source).toHaveBeenCalledTimes(2);

    // The first source was aborted and its settlement ignored.
    resolvers[0](1);
    await flush();
    expect(service.value).toBe('loading');

    resolvers[1](2);
    await flush();
    expect(service.value).toBe('done');
  });

  test('#11 => repeated softReset restores the initial context and send still works', () => {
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
    service.start();
    service.send('GO');
    expect(service.value).toBe('done');
    expect(service.context.count).toBe(5);

    service.softReset();
    expect(service.value).toBe('idle');
    expect(service.context.count).toBe(0);

    service.send('GO');
    expect(service.value).toBe('done');
    expect(service.context.count).toBe(5);

    service.softReset();
    expect(service.context.count).toBe(0);
  });

  test('#12 => a settlement after stop is ignored', async () => {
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
    service.start();
    expect(service.value).toBe('loading');

    service.stop();
    resolveSource(1);
    await flush();
    expect(service.value).toBe('loading');
  });

  test('#13 => a self-target transition does not restart the promise', () => {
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
    service.start();
    expect(source).toHaveBeenCalledTimes(1);

    service.send('STAY');
    expect(service.value).toBe('loading');
    expect(source).toHaveBeenCalledTimes(1);

    service.send('LEAVE');
    service.send('BACK');
    expect(service.value).toBe('loading');
    expect(source).toHaveBeenCalledTimes(2);

    service.stop();
  });

  test('#14 => the source receives the current context then assigns its result', async () => {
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
    service.start();
    service.send('GO');
    expect(service.value).toBe('loading');

    await flush();

    expect(seen).toBe(21);
    expect(service.value).toBe('done');
    expect(service.context.value).toBe(42);
  });

  test('#15 => a synchronous throw from the source is routed to catch', async () => {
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
    service.start();

    await flush();

    expect(service.value).toBe('failed');
    expect(received).toBe('sync');
  });

  test('#16 => a settlement while paused is ignored and not replayed on resume', async () => {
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
    service.start();
    expect(service.value).toBe('loading');

    service.pause();
    resolveSource(1);
    await flush();
    expect(service.value).toBe('loading');

    service.resume();
    expect(service.value).toBe('loading');
  });

  test('#17 => leaving the state aborts a pending source and cancels its timeout', async () => {
    vi.useFakeTimers();
    try {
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
          actorsMap: type({
            promises: { load: { then: 'number', catch: 'string' } },
          }),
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
      service.start();
      expect(service.value).toBe('loading');

      service.send('CANCEL');
      expect(service.value).toBe('other');

      await vi.advanceTimersByTimeAsync(0);
      expect(vi.getTimerCount()).toBe(0);

      await vi.advanceTimersByTimeAsync(DEFAULT_MAX_TIME_PROMISE + 1);
      expect(service.value).toBe('other');
      expect(caught).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  test('#18 => two promise actors run independently and stale settlement is ignored', async () => {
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
    service.start();
    expect(service.value).toBe('loading');
    expect(resolvers).toHaveLength(2);

    resolvers[0](1);
    await flush();
    expect(service.value).toBe('doneA');

    resolvers[1](2);
    await flush();
    expect(service.value).toBe('doneA');
  });

  test('#19 => a catch-only promise routes a rejection to catch', async () => {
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
    service.start();

    await flush();

    expect(service.value).toBe('failed');
    expect(received).toBe('nope');
  });

  test('#20 => a then without target keeps the state and only applies actions', async () => {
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
    service.start();

    await flush();

    expect(service.value).toBe('loading');
    expect(service.context.value).toBe(5);
    expect(source).toHaveBeenCalledOnce();
  });

  test('#21 => a catch-less rejection runs finally and keeps the state', async () => {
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
    service.start();

    await flush();

    expect(service.value).toBe('loading');
    expect(order).toEqual(['finally']);
  });

  test('#22 => a finally-only promise runs finally on resolution', async () => {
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
    service.start();

    await flush();

    expect(service.value).toBe('loading');
    expect(order).toEqual(['finally']);
  });

  test('#23 => a settlement can enter a state that starts another promise', async () => {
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
    service.start();
    expect(order).toEqual(['first']);

    await flush();

    expect(order).toEqual(['first', 'second']);
    expect(service.value).toBe('done');
  });

  test('#24 => a nested state promise starts on child entry and aborts on exit', async () => {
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
    service.start();
    expect(service.value).toBe('idle');
    expect(source).not.toHaveBeenCalled();

    service.send('GO');
    expect(service.value).toEqual({ parent: 'idle' });
    expect(source).not.toHaveBeenCalled();

    service.send('NEXT');
    expect(service.value).toEqual({ parent: 'loading' });
    expect(source).toHaveBeenCalledOnce();

    service.send('BACK');
    expect(service.value).toEqual({ parent: 'idle' });

    resolvers[0](1);
    await flush();
    expect(service.value).toEqual({ parent: 'idle' });

    service.send('NEXT');
    expect(source).toHaveBeenCalledTimes(2);

    resolvers[1](2);
    await flush();
    expect(service.value).toBe('done');
  });
});
