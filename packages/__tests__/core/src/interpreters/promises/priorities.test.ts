import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vite-plus/test';

const DELAY = 1000;

describe('after, always and promises priority', () => {
  describe('#01 => always wins when its guard passes', () => {
    beforeAll(() => vi.useFakeTimers());
    afterAll(() => vi.useRealTimers());

    const source = vi.fn(async () => 1);

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: {
            always: { guards: 'alwaysPass', target: '/alwaysTarget' },
            after: { DELAY: '/afterTarget' },
            actors: { load: { then: '/promiseTarget' } },
          },
          alwaysTarget: {},
          afterTarget: {},
          promiseTarget: {},
        },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      delays: { DELAY },
      guards: { alwaysPass: () => true },
      actors: { promises: { load: source } },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => value is alwaysTarget', () =>
      expect(service.value).toBe('alwaysTarget'));
    test('#03 => promise source is never started', () =>
      expect(source).not.toHaveBeenCalled());

    test('#04 => advance timers past the delay', async () => {
      await vi.advanceTimersByTimeAsync(DELAY * 2);
    });

    test('#05 => after does not override always', () =>
      expect(service.value).toBe('alwaysTarget'));

    test('#06 => stop', service.stop);
  });

  describe('#02 => promise wins when always fails and settles before the delay', () => {
    beforeAll(() => vi.useFakeTimers());
    afterAll(() => vi.useRealTimers());

    let resolveLoad!: (value: number) => void;
    const source = vi.fn(
      () =>
        new Promise<number>(resolve => {
          resolveLoad = resolve;
        }),
    );

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: {
            always: { guards: 'alwaysPass', target: '/alwaysTarget' },
            after: { DELAY: '/afterTarget' },
            actors: { load: { then: '/promiseTarget' } },
          },
          alwaysTarget: {},
          afterTarget: {},
          promiseTarget: {},
        },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      delays: { DELAY },
      guards: { alwaysPass: () => false },
      actors: { promises: { load: source } },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => value is idle', () => expect(service.value).toBe('idle'));
    test('#03 => promise source is started once', () =>
      expect(source).toHaveBeenCalledOnce());

    test('#04 => resolve the promise', () => {
      resolveLoad(1);
    });

    test('#05 => advance timers by 0', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#06 => value is promiseTarget', () =>
      expect(service.value).toBe('promiseTarget'));

    test('#07 => advance timers past the delay', async () => {
      await vi.advanceTimersByTimeAsync(DELAY * 2);
    });

    test('#08 => after does not override the promise', () =>
      expect(service.value).toBe('promiseTarget'));

    test('#09 => stop', service.stop);
  });

  describe('#03 => after wins when always fails and the promise settles later', () => {
    beforeAll(() => vi.useFakeTimers());
    afterAll(() => vi.useRealTimers());

    let resolveLoad!: (value: number) => void;
    const source = vi.fn(
      () =>
        new Promise<number>(resolve => {
          resolveLoad = resolve;
        }),
    );

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: {
            always: { guards: 'alwaysPass', target: '/alwaysTarget' },
            after: { DELAY: '/afterTarget' },
            actors: { load: { then: '/promiseTarget' } },
          },
          alwaysTarget: {},
          afterTarget: {},
          promiseTarget: {},
        },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      delays: { DELAY },
      guards: { alwaysPass: () => false },
      actors: { promises: { load: source } },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => value is idle', () => expect(service.value).toBe('idle'));
    test('#03 => promise source is started once', () =>
      expect(source).toHaveBeenCalledOnce());

    test('#04 => advance timers by the delay', async () => {
      await vi.advanceTimersByTimeAsync(DELAY);
    });

    test('#05 => value is afterTarget', () =>
      expect(service.value).toBe('afterTarget'));

    test('#06 => resolve the promise', () => {
      resolveLoad(1);
    });

    test('#07 => advance timers by 0', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#08 => the late promise settlement is ignored', () =>
      expect(service.value).toBe('afterTarget'));

    test('#09 => stop', service.stop);
  });
});
