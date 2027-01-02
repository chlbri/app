import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test, vi } from 'vite-plus/test';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe('#01 => promise actors variants', () => {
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
