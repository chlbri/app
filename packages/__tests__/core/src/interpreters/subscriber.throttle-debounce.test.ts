import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { afterAll, beforeAll, describe, expect, test, vi } from 'vite-plus/test';

const machine = createMachine(
  { initial: 'idle', states: { idle: { on: { NEXT: { actions: 'increment' } } } } },
  { context: type({ count: 'number' }), eventsMap: type({ NEXT: 'never' }) },
).provideOptions(({ assign }: any) => ({
  actions: { increment: assign('count', ({ context }: any) => context.count + 1) },
}));

const createService = () => interpret(machine, { context: { count: 0 } });

const equals = (a: any, b: any) => a.context.count === b.context.count;

describe('#01 => throttle and debounce are disabled by default or when <= 0', () => {
  const cases: [string, any][] = [
    ['no option', undefined],
    ['throttle 0', { throttle: 0 }],
    ['throttle negative', { throttle: -10 }],
    ['debounce 0', { debounce: 0 }],
    ['debounce negative', { debounce: -10 }],
  ];

  cases.forEach(([name, options], index) => {
    const number = String(index + 1).padStart(2, '0');

    describe(`#${number} => ${name} calls on every change`, () => {
      const service = createService();
      const fn = vi.fn();

      test('#01 => start', service.start);

      test('#02 => subscribe', () => {
        service.subscribe(fn, { ...options, equals });
      });

      test('#03 => send NEXT', () => service.send('NEXT'));
      test('#04 => send NEXT again', () => service.send('NEXT'));
      test('#05 => send NEXT once more', () => service.send('NEXT'));

      test('#06 => calls on every change', () =>
        expect(fn).toHaveBeenCalledTimes(3));

      test('#07 => stop', service.stop);
    });
  });
});

describe('#02 => throttle', () => {
  beforeAll(() => vi.useFakeTimers());
  afterAll(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  describe('#01 => calls immediately then suppresses calls during the interval', () => {
    const service = createService();
    const fn = vi.fn();

    test('#01 => start', service.start);

    test('#02 => subscribe with throttle', () => {
      service.subscribe(fn, { throttle: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#05 => send NEXT again', () => service.send('NEXT'));
    test('#06 => send NEXT once more', () => service.send('NEXT'));
    test('#07 => still called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#08 => stop', service.stop);
  });

  describe('#02 => trailing call delivers the latest state at the end of the interval', () => {
    const service = createService();
    const fn = vi.fn();

    test('#01 => start', service.start);

    test('#02 => subscribe with throttle', () => {
      service.subscribe(fn, { throttle: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => send NEXT again', () => service.send('NEXT'));
    test('#05 => send NEXT once more', () => service.send('NEXT'));
    test('#06 => called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#07 => advance timers by 99 ms', () => vi.advanceTimersByTime(99));
    test('#08 => still called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#09 => advance timers by 1 ms', () => vi.advanceTimersByTime(1));
    test('#10 => called twice', () => expect(fn).toHaveBeenCalledTimes(2));

    test('#11 => last call count is 3', () => {
      expect(fn.mock.lastCall?.[0].context.count).toBe(3);
    });

    test('#12 => stop', service.stop);
  });

  describe('#03 => calls immediately again once the interval has elapsed', () => {
    const service = createService();
    const fn = vi.fn();

    test('#01 => start', service.start);

    test('#02 => subscribe with throttle', () => {
      service.subscribe(fn, { throttle: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#05 => advance timers by 100 ms', () => vi.advanceTimersByTime(100));
    test('#06 => send NEXT again', () => service.send('NEXT'));
    test('#07 => called twice', () => expect(fn).toHaveBeenCalledTimes(2));
    test('#08 => advance timers again', () => vi.advanceTimersByTime(100));
    test('#09 => still called twice', () => expect(fn).toHaveBeenCalledTimes(2));
    test('#10 => stop', service.stop);
  });

  describe('#04 => close cancels a pending trailing call', () => {
    const service = createService();
    const fn = vi.fn();
    let subscriber: any;

    test('#01 => start', service.start);

    test('#02 => subscribe with throttle', () => {
      subscriber = service.subscribe(fn, { throttle: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => send NEXT again', () => service.send('NEXT'));
    test('#05 => called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#06 => close', () => subscriber.close());
    test('#07 => advance timers by 100 ms', () => vi.advanceTimersByTime(100));
    test('#08 => still called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#09 => stop', service.stop);
  });

  describe('#05 => unsubscribe cancels a pending trailing call', () => {
    const service = createService();
    const fn = vi.fn();
    let subscriber: any;

    test('#01 => start', service.start);

    test('#02 => subscribe with throttle', () => {
      subscriber = service.subscribe(fn, { throttle: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => send NEXT again', () => service.send('NEXT'));
    test('#05 => unsubscribe', () => subscriber.unsubscribe());
    test('#06 => advance timers by 100 ms', () => vi.advanceTimersByTime(100));
    test('#07 => still called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#08 => stop', service.stop);
  });

  describe('#06 => dispose cancels a pending trailing call', () => {
    const service = createService();
    const fn = vi.fn();
    let subscriber: any;

    test('#01 => start', service.start);

    test('#02 => subscribe with throttle', () => {
      subscriber = service.subscribe(fn, { throttle: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => send NEXT again', () => service.send('NEXT'));
    test('#05 => dispose', () => subscriber.dispose());
    test('#06 => advance timers by 100 ms', () => vi.advanceTimersByTime(100));
    test('#07 => still called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#08 => stop', service.stop);
  });

  describe('#07 => throttle applies when debounce is also set to a non-positive value', () => {
    const service = createService();
    const fn = vi.fn();

    test('#01 => start', service.start);

    test('#02 => subscribe with throttle and zero debounce', () => {
      service.subscribe(fn, { throttle: 100, debounce: 0, equals } as any);
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => send NEXT again', () => service.send('NEXT'));
    test('#05 => called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#06 => advance timers by 100 ms', () => vi.advanceTimersByTime(100));
    test('#07 => called twice', () => expect(fn).toHaveBeenCalledTimes(2));
    test('#08 => stop', service.stop);
  });

  describe('#08 => cancels a pending trailing call when the interval has elapsed', () => {
    const service = createService();
    const fn = vi.fn();

    test('#01 => start', service.start);

    test('#02 => subscribe with throttle', () => {
      service.subscribe(fn, { throttle: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#05 => send NEXT again', () => service.send('NEXT'));
    test('#06 => still called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#07 => set system time', () => vi.setSystemTime(Date.now() + 100));
    test('#08 => send NEXT once more', () => service.send('NEXT'));
    test('#09 => called twice', () => expect(fn).toHaveBeenCalledTimes(2));
    test('#10 => advance timers by 100 ms', () => vi.advanceTimersByTime(100));
    test('#11 => still called twice', () => expect(fn).toHaveBeenCalledTimes(2));

    test('#12 => last call count is 3', () => {
      expect(fn.mock.lastCall?.[0].context.count).toBe(3);
    });

    test('#13 => stop', service.stop);
  });
});

describe('#03 => debounce', () => {
  beforeAll(() => vi.useFakeTimers());
  afterAll(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  describe('#01 => waits for the quiet period before calling', () => {
    const service = createService();
    const fn = vi.fn();

    test('#01 => start', service.start);

    test('#02 => subscribe with debounce', () => {
      service.subscribe(fn, { debounce: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => not called yet', () => expect(fn).not.toHaveBeenCalled());
    test('#05 => advance timers by 99 ms', () => vi.advanceTimersByTime(99));
    test('#06 => still not called', () => expect(fn).not.toHaveBeenCalled());
    test('#07 => advance timers by 1 ms', () => vi.advanceTimersByTime(1));
    test('#08 => called once', () => expect(fn).toHaveBeenCalledTimes(1));

    test('#09 => last call count is 1', () => {
      expect(fn.mock.lastCall?.[0].context.count).toBe(1);
    });

    test('#10 => stop', service.stop);
  });

  describe('#02 => resets the timer on every change and delivers the latest state', () => {
    const service = createService();
    const fn = vi.fn();

    test('#01 => start', service.start);

    test('#02 => subscribe with debounce', () => {
      service.subscribe(fn, { debounce: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => advance timers by 50 ms', () => vi.advanceTimersByTime(50));
    test('#05 => send NEXT again', () => service.send('NEXT'));
    test('#06 => not called yet', () => expect(fn).not.toHaveBeenCalled());
    test('#07 => advance timers by 99 ms', () => vi.advanceTimersByTime(99));
    test('#08 => still not called', () => expect(fn).not.toHaveBeenCalled());
    test('#09 => advance timers by 1 ms', () => vi.advanceTimersByTime(1));
    test('#10 => called once', () => expect(fn).toHaveBeenCalledTimes(1));

    test('#11 => last call count is 2', () => {
      expect(fn.mock.lastCall?.[0].context.count).toBe(2);
    });

    test('#12 => stop', service.stop);
  });

  describe('#03 => collapses several synchronous changes into one trailing call', () => {
    const service = createService();
    const fn = vi.fn();

    test('#01 => start', service.start);

    test('#02 => subscribe with debounce', () => {
      service.subscribe(fn, { debounce: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => send NEXT again', () => service.send('NEXT'));
    test('#05 => send NEXT once more', () => service.send('NEXT'));
    test('#06 => not called yet', () => expect(fn).not.toHaveBeenCalled());
    test('#07 => advance timers by 100 ms', () => vi.advanceTimersByTime(100));
    test('#08 => called once', () => expect(fn).toHaveBeenCalledTimes(1));

    test('#09 => last call count is 3', () => {
      expect(fn.mock.lastCall?.[0].context.count).toBe(3);
    });

    test('#10 => stop', service.stop);
  });

  describe('#04 => close cancels a pending call', () => {
    const service = createService();
    const fn = vi.fn();
    let subscriber: any;

    test('#01 => start', service.start);

    test('#02 => subscribe with debounce', () => {
      subscriber = service.subscribe(fn, { debounce: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => close', () => subscriber.close());
    test('#05 => advance timers by 100 ms', () => vi.advanceTimersByTime(100));
    test('#06 => not called', () => expect(fn).not.toHaveBeenCalled());
    test('#07 => stop', service.stop);
  });

  describe('#05 => unsubscribe cancels a pending call', () => {
    const service = createService();
    const fn = vi.fn();
    let subscriber: any;

    test('#01 => start', service.start);

    test('#02 => subscribe with debounce', () => {
      subscriber = service.subscribe(fn, { debounce: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => unsubscribe', () => subscriber.unsubscribe());
    test('#05 => advance timers by 100 ms', () => vi.advanceTimersByTime(100));
    test('#06 => not called', () => expect(fn).not.toHaveBeenCalled());
    test('#07 => stop', service.stop);
  });

  describe('#06 => dispose cancels a pending call', () => {
    const service = createService();
    const fn = vi.fn();
    let subscriber: any;

    test('#01 => start', service.start);

    test('#02 => subscribe with debounce', () => {
      subscriber = service.subscribe(fn, { debounce: 100, equals });
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => dispose', () => subscriber.dispose());
    test('#05 => advance timers by 100 ms', () => vi.advanceTimersByTime(100));
    test('#06 => not called', () => expect(fn).not.toHaveBeenCalled());
    test('#07 => stop', service.stop);
  });

  describe('#07 => debounce applies when throttle is also set to a non-positive value', () => {
    const service = createService();
    const fn = vi.fn();

    test('#01 => start', service.start);

    test('#02 => subscribe with debounce and zero throttle', () => {
      service.subscribe(fn, { throttle: 0, debounce: 100, equals } as any);
    });

    test('#03 => send NEXT', () => service.send('NEXT'));
    test('#04 => not called yet', () => expect(fn).not.toHaveBeenCalled());
    test('#05 => advance timers by 100 ms', () => vi.advanceTimersByTime(100));
    test('#06 => called once', () => expect(fn).toHaveBeenCalledTimes(1));
    test('#07 => stop', service.stop);
  });
});

describe('#04 => throttle and debounce are mutually exclusive', () => {
  describe('#01 => throws when both options are positive', () => {
    const service = createService();
    const fn = vi.fn();

    test('#01 => start', service.start);

    test('#02 => throws', () => {
      expect(() =>
        service.subscribe(fn, { throttle: 100, debounce: 100, equals } as any),
      ).toThrow('Cannot set both throttle and debounce');
    });

    test('#03 => stop', service.stop);
  });
});
