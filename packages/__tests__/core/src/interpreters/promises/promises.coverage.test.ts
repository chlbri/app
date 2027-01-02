import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test, vi } from 'vite-plus/test';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

const warned = (warnings: Set<string> | undefined, prefix: string) =>
  Array.from(warnings ?? []).some(warning => warning.startsWith(prefix));

describe('Coverage => promise actors', () => {
  describe('#01 => a still active promise is not collected twice', () => {
    let resolveSource!: (value: number) => void;
    const source = vi.fn(
      () =>
        new Promise<number>(resolve => {
          resolveSource = resolve;
        }),
    );

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: '/loading' } },
          loading: {
            initial: 'inner1',
            states: { inner1: { on: { NEXT: '/loading/inner2' } }, inner2: {} },
            actors: { load: { then: '/done' } },
          },
          done: {},
        },
      },
      {
        eventsMap: type({ GO: 'never', NEXT: 'never' }),
        actorsMap: type({ promises: { load: { then: 'number' } } }),
      },
    ).provideOptions(() => ({ actors: { promises: { load: source } } }));

    const service = interpret(machine);

    test('#01 => start', () => {
      service.start();
      expect(service.value).toBe('idle');
    });

    test('#02 => GO enters the loading state and starts the source', () => {
      service.send('GO');
      expect(service.value).toEqual({ loading: 'inner1' });
      expect(source).toHaveBeenCalledOnce();
    });

    test('#03 => NEXT keeps the running promise', () => {
      service.send('NEXT');
      expect(service.value).toEqual({ loading: 'inner2' });
      expect(source).toHaveBeenCalledOnce();
    });

    test('#04 => the promise settles and reaches done', async () => {
      resolveSource(1);
      await flush();
      expect(service.value).toBe('done');
    });
  });

  describe('#02 => a promise settling after a soft reset', () => {
    let resolveSource!: (value: number) => void;
    const source = vi.fn(
      () =>
        new Promise<number>(resolve => {
          resolveSource = resolve;
        }),
    );

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: '/loading' } },
          loading: { actors: { load: { then: '/done' } } },
          done: {},
        },
      },
      {
        eventsMap: type({ GO: 'never' }),
        actorsMap: type({ promises: { load: { then: 'number' } } }),
      },
    ).provideOptions(() => ({ actors: { promises: { load: source } } }));

    const service = interpret(machine);

    test('#01 => GO enters the loading state', () => {
      service.start();
      service.send('GO');
      expect(service.value).toBe('loading');
    });

    test('#02 => softReset returns to the initial state', () => {
      service.softReset();
      expect(service.value).toBe('idle');
    });

    test('#03 => the stale promise settlement is ignored', async () => {
      resolveSource(1);
      await flush();
      expect(service.value).toBe('idle');
    });
  });

  describe('#03 => a failing then guard', () => {
    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: {
            actors: { load: { then: { target: '/done', guards: 'neverTrue' } } },
          },
          done: {},
        },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      guards: { neverTrue: () => false },
      actors: { promises: { load: async () => 1 } },
    }));

    const service = interpret(machine);

    test('#01 => start enters the loading state', () => {
      service.start();
      expect(service.value).toBe('loading');
    });

    test('#02 => the failed guard keeps the state unchanged', async () => {
      await flush();
      expect(service.value).toBe('loading');
    });
  });

  describe('#04 => a throwing then action', () => {
    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: {
            actors: { load: { then: { target: '/done', actions: 'boom' } } },
          },
          done: {},
        },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      actions: {
        boom: () => {
          throw new Error('boom');
        },
      },
      actors: { promises: { load: async () => 1 } },
    }));

    const service = interpret(machine, { mode: 'normal' });

    test('#01 => the settlement failure is recorded', async () => {
      service.start();
      await flush();
      expect(
        warned(service._warningsCollector, 'Promise (load) settlement failed:'),
      ).toBe(true);
    });

    test('#02 => the state is left unchanged', () => {
      expect(service.value).toBe('loading');
    });
  });

  describe('#05 => a throwing finally activity', () => {
    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: { actors: { load: { then: '/done', finally: 'boomFinally' } } },
          done: {},
        },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      actions: {
        boomFinally: () => {
          throw new Error('finally');
        },
      },
      actors: { promises: { load: async () => 1 } },
    }));

    const service = interpret(machine, { mode: 'normal' });

    test('#01 => the finally failure is recorded', async () => {
      service.start();
      await flush();
      expect(
        warned(service._warningsCollector, 'Promise (load) finally failed:'),
      ).toBe(true);
    });

    test('#02 => the then transition is still applied', () => {
      expect(service.value).toBe('done');
    });
  });

  describe('#06 => a failing finally guard', () => {
    const onFinally = vi.fn(() => ({}));

    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: {
            actors: {
              load: {
                then: '/done',
                finally: { guards: 'neverTrue', actions: 'onFinally' },
              },
            },
          },
          done: {},
        },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      actions: { onFinally },
      guards: { neverTrue: () => false },
      actors: { promises: { load: async () => 1 } },
    }));

    const service = interpret(machine);

    test('#01 => the then transition is still applied', async () => {
      service.start();
      await flush();
      expect(service.value).toBe('done');
    });

    test('#02 => the finally action is skipped when its guard fails', () => {
      expect(onFinally).not.toHaveBeenCalled();
    });
  });

  describe('#07 => a promise settling after an aborted step', () => {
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
        states: {
          loading: {
            actors: { load: { then: '/done' } },
            on: { CANCEL: { target: '/cancelled', actions: 'asyncAction' } },
          },
          done: {},
          cancelled: {},
        },
      },
      {
        eventsMap: type({ CANCEL: 'never' }),
        actorsMap: type({ promises: { load: { then: 'number' } } }),
      },
    ).provideOptions(() => ({
      actions: { asyncAction: (() => Promise.resolve()) as any },
      actors: { promises: { load: source } },
    }));

    const service = interpret(machine, { mode: 'strict' });

    test('#01 => the strict error aborts the step after the state changed', () => {
      service.start();
      expect(() => service.send('CANCEL')).toThrow(
        'Async actions are not supported',
      );
      expect(service.value).toBe('cancelled');
    });

    test('#02 => the stale settlement is ignored', async () => {
      resolveSource(1);
      await flush();
      expect(service.value).toBe('cancelled');
    });
  });
});
