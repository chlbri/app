import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test, vi } from 'vite-plus/test';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe('#01 => promise actors lifecycle', () => {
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
});
