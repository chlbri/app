import { interpret } from '@bemedev/app';
import { createService, createState } from '@bemedev/app-solidjs';
import { createRoot } from 'solid-js';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vite-plus/test';

import _machine from './common.machine';

const machine = _machine.provideOptions(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));

const createActiveService = () => {
  const service = interpret(machine, { context: { count: 0 } });
  service.start();
  service.send('START');
  return service;
};

const countSelector = (state: any) => state.context.count;
const countEquals = (a: number, b: number) => a === b;
const countStateEquals = (a: any, b: any) => a.context.count === b.context.count;

const useFakeTimers = () => {
  vi.useFakeTimers();
};

const cleanupTimers = () => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
};

describe('#01 => Solid throttle and debounce', () => {
  describe('#01 => createState with throttle calls immediately then delivers the latest count', () => {
    beforeAll(useFakeTimers);
    afterAll(cleanupTimers);

    const service = createActiveService();
    let dispose!: () => void;
    let count!: () => number;

    createRoot(d => {
      dispose = d;
      count = createState(service, {
        selector: countSelector,
        equals: countEquals,
        stateEquals: countStateEquals,
        throttle: 100,
      });
    });

    test('#00 => initial count is 0', () => expect(count()).toBe(0));
    test('#01 => sends the first INC', () => service.send('INC'));
    test('#02 => count is 1', () => expect(count()).toBe(1));
    test('#03 => sends the second INC', () => service.send('INC'));
    test('#04 => sends the third INC', () => service.send('INC'));

    test('#05 => count is still 1 before the throttle window', () =>
      expect(count()).toBe(1));

    test('#06 => advances timers by 100ms', () => vi.advanceTimersByTime(100));
    test('#07 => count is 3', () => expect(count()).toBe(3));
    test('#08 => disposes the root', dispose);
    test('#09 => stops the service', service.stop);
  });

  describe('#02 => createState with debounce waits for the quiet period', () => {
    beforeAll(useFakeTimers);
    afterAll(cleanupTimers);

    const service = createActiveService();
    let dispose!: () => void;
    let count!: () => number;

    createRoot(d => {
      dispose = d;
      count = createState(service, {
        selector: countSelector,
        equals: countEquals,
        stateEquals: countStateEquals,
        debounce: 100,
      });
    });

    test('#01 => sends the first INC', () => service.send('INC'));
    test('#02 => count is still 0', () => expect(count()).toBe(0));
    test('#03 => advances timers by 50ms', () => vi.advanceTimersByTime(50));
    test('#04 => sends the second INC', () => service.send('INC'));
    test('#05 => count is still 0', () => expect(count()).toBe(0));
    test('#06 => advances timers by 99ms', () => vi.advanceTimersByTime(99));
    test('#07 => count is still 0', () => expect(count()).toBe(0));
    test('#08 => advances timers by 1ms', () => vi.advanceTimersByTime(1));
    test('#09 => count is 2', () => expect(count()).toBe(2));
    test('#10 => disposes the root', dispose);
    test('#11 => stops the service', service.stop);
  });

  describe('#03 => createState with non-positive options updates on every change', () => {
    beforeAll(useFakeTimers);
    afterAll(cleanupTimers);

    const service = createActiveService();
    let dispose!: () => void;
    let count!: () => number;

    createRoot(d => {
      dispose = d;
      count = createState(service, {
        selector: countSelector,
        equals: countEquals,
        debounce: 0,
      });
    });

    test('#01 => sends the first INC', () => service.send('INC'));
    test('#02 => count is 1', () => expect(count()).toBe(1));
    test('#03 => sends the second INC', () => service.send('INC'));
    test('#04 => count is 2', () => expect(count()).toBe(2));
    test('#05 => disposes the root', dispose);
    test('#06 => stops the service', service.stop);
  });

  describe('#04 => createState forwards throttle and debounce to subscribe', () => {
    beforeAll(useFakeTimers);
    afterAll(cleanupTimers);

    const service = createActiveService();
    let subscribe!: ReturnType<typeof vi.spyOn>;
    beforeAll(() => {
      subscribe = vi.spyOn(service, 'subscribe');
    });

    let firstDispose!: () => void;
    let secondDispose!: () => void;

    test('#01 => creates the first state with throttle', () => {
      firstDispose = createRoot(d => {
        createState(service, {
          selector: countSelector,
          equals: countEquals,
          throttle: 100,
        });
        return d;
      });
    });

    test('#02 => forwards throttle', () => {
      const first = subscribe.mock.calls.at(-1)?.[1] as any;
      expect(first.throttle).toBe(100);
    });

    test('#03 => debounce is undefined', () => {
      const first = subscribe.mock.calls.at(-1)?.[1] as any;
      expect(first.debounce).toBeUndefined();
    });

    test('#04 => disposes the first root', () => firstDispose());

    test('#05 => creates the second state with debounce', () => {
      secondDispose = createRoot(d => {
        createState(service, {
          selector: countSelector,
          equals: countEquals,
          debounce: 100,
        });
        return d;
      });
    });

    test('#06 => forwards debounce', () => {
      const second = subscribe.mock.calls.at(-1)?.[1] as any;
      expect(second.debounce).toBe(100);
    });

    test('#07 => throttle is undefined', () => {
      const second = subscribe.mock.calls.at(-1)?.[1] as any;
      expect(second.throttle).toBeUndefined();
    });

    test('#08 => disposes the second root', () => secondDispose());
    test('#09 => stops the service', service.stop);
  });

  describe('#05 => createService.state applies throttle', () => {
    beforeAll(useFakeTimers);
    afterAll(cleanupTimers);

    const service = createActiveService();
    let dispose!: () => void;
    let count!: () => number;

    createRoot(d => {
      dispose = d;
      count = createService(service).state({
        selector: countSelector,
        equals: countEquals,
        stateEquals: countStateEquals,
        throttle: 100,
      });
    });

    test('#01 => sends the first INC', () => service.send('INC'));
    test('#02 => count is 1', () => expect(count()).toBe(1));
    test('#03 => sends the second INC', () => service.send('INC'));
    test('#04 => count is still 1', () => expect(count()).toBe(1));
    test('#05 => advances timers by 100ms', () => vi.advanceTimersByTime(100));
    test('#06 => count is 2', () => expect(count()).toBe(2));
    test('#07 => disposes the root', dispose);
    test('#08 => stops the service', service.stop);
  });

  describe('#06 => createService.state applies debounce', () => {
    beforeAll(useFakeTimers);
    afterAll(cleanupTimers);

    const service = createActiveService();
    let dispose!: () => void;
    let count!: () => number;

    createRoot(d => {
      dispose = d;
      count = createService(service).state({
        selector: countSelector,
        equals: countEquals,
        stateEquals: countStateEquals,
        debounce: 100,
      });
    });

    test('#01 => sends the first INC', () => service.send('INC'));
    test('#02 => sends the second INC', () => service.send('INC'));
    test('#03 => count is still 0', () => expect(count()).toBe(0));
    test('#04 => advances timers by 100ms', () => vi.advanceTimersByTime(100));
    test('#05 => count is 2', () => expect(count()).toBe(2));
    test('#06 => disposes the root', dispose);
    test('#07 => stops the service', service.stop);
  });

  describe('#07 => both positive options throw when subscribing', () => {
    beforeAll(useFakeTimers);
    afterAll(cleanupTimers);

    const service = createActiveService();

    test('#01 => throws when both throttle and debounce are set', () => {
      expect(() =>
        createState(service, {
          selector: countSelector,
          equals: countEquals,
          throttle: 100,
          debounce: 100,
        } as any),
      ).toThrow('Cannot set both throttle and debounce');
    });

    test('#02 => stops the service', service.stop);
  });
});
