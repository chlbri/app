import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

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

  for (const [name, options] of cases) {
    test(`#01 => ${name} calls on every change`, async () => {
      const service = createService();
      const fn = vi.fn();

      service.start();
      service.subscribe(fn, { ...options, equals });
      await service.send('NEXT');
      await service.send('NEXT');
      await service.send('NEXT');

      expect(fn).toHaveBeenCalledTimes(3);
      service.stop();
    });
  }
});

describe('#02 => throttle', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  test('#01 => calls immediately then suppresses calls during the interval', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    service.subscribe(fn, { throttle: 100, equals });

    await service.send('NEXT');
    expect(fn).toHaveBeenCalledTimes(1);

    await service.send('NEXT');
    await service.send('NEXT');
    expect(fn).toHaveBeenCalledTimes(1);

    service.stop();
  });

  test('#02 => trailing call delivers the latest state at the end of the interval', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    service.subscribe(fn, { throttle: 100, equals });

    await service.send('NEXT');
    await service.send('NEXT');
    await service.send('NEXT');
    expect(fn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(99);
    expect(fn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn.mock.lastCall?.[0].context.count).toBe(3);

    service.stop();
  });

  test('#03 => calls immediately again once the interval has elapsed', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    service.subscribe(fn, { throttle: 100, equals });

    await service.send('NEXT');
    expect(fn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(100);
    await service.send('NEXT');
    expect(fn).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(2);

    service.stop();
  });

  test('#04 => close cancels a pending trailing call', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    const subscriber = service.subscribe(fn, { throttle: 100, equals });

    await service.send('NEXT');
    await service.send('NEXT');
    expect(fn).toHaveBeenCalledTimes(1);

    subscriber.close();
    vi.advanceTimersByTime(100);

    expect(fn).toHaveBeenCalledTimes(1);
    service.stop();
  });

  test('#05 => unsubscribe cancels a pending trailing call', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    const subscriber = service.subscribe(fn, { throttle: 100, equals });

    await service.send('NEXT');
    await service.send('NEXT');
    subscriber.unsubscribe();
    vi.advanceTimersByTime(100);

    expect(fn).toHaveBeenCalledTimes(1);
    service.stop();
  });

  test('#06 => dispose cancels a pending trailing call', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    const subscriber = service.subscribe(fn, { throttle: 100, equals });

    await service.send('NEXT');
    await service.send('NEXT');
    subscriber.dispose();
    vi.advanceTimersByTime(100);

    expect(fn).toHaveBeenCalledTimes(1);
    service.stop();
  });

  test('#07 => throttle applies when debounce is also set to a non-positive value', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    service.subscribe(fn, { throttle: 100, debounce: 0, equals } as any);

    await service.send('NEXT');
    await service.send('NEXT');
    expect(fn).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(2);

    service.stop();
  });

  test('#08 => cancels a pending trailing call when the interval has elapsed', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    service.subscribe(fn, { throttle: 100, equals });

    await service.send('NEXT');
    expect(fn).toHaveBeenCalledTimes(1);

    await service.send('NEXT');
    expect(fn).toHaveBeenCalledTimes(1);

    vi.setSystemTime(Date.now() + 100);
    await service.send('NEXT');
    expect(fn).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn.mock.lastCall?.[0].context.count).toBe(3);

    service.stop();
  });
});

describe('#03 => debounce', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  test('#01 => waits for the quiet period before calling', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    service.subscribe(fn, { debounce: 100, equals });

    await service.send('NEXT');
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(99);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn.mock.lastCall?.[0].context.count).toBe(1);

    service.stop();
  });

  test('#02 => resets the timer on every change and delivers the latest state', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    service.subscribe(fn, { debounce: 100, equals });

    await service.send('NEXT');
    vi.advanceTimersByTime(50);
    await service.send('NEXT');
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(99);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn.mock.lastCall?.[0].context.count).toBe(2);

    service.stop();
  });

  test('#03 => collapses several synchronous changes into one trailing call', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    service.subscribe(fn, { debounce: 100, equals });

    await service.send('NEXT');
    await service.send('NEXT');
    await service.send('NEXT');
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn.mock.lastCall?.[0].context.count).toBe(3);

    service.stop();
  });

  test('#04 => close cancels a pending call', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    const subscriber = service.subscribe(fn, { debounce: 100, equals });

    await service.send('NEXT');
    subscriber.close();
    vi.advanceTimersByTime(100);

    expect(fn).not.toHaveBeenCalled();
    service.stop();
  });

  test('#05 => unsubscribe cancels a pending call', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    const subscriber = service.subscribe(fn, { debounce: 100, equals });

    await service.send('NEXT');
    subscriber.unsubscribe();
    vi.advanceTimersByTime(100);

    expect(fn).not.toHaveBeenCalled();
    service.stop();
  });

  test('#06 => dispose cancels a pending call', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    const subscriber = service.subscribe(fn, { debounce: 100, equals });

    await service.send('NEXT');
    subscriber.dispose();
    vi.advanceTimersByTime(100);

    expect(fn).not.toHaveBeenCalled();
    service.stop();
  });

  test('#07 => debounce applies when throttle is also set to a non-positive value', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();
    service.subscribe(fn, { throttle: 0, debounce: 100, equals } as any);

    await service.send('NEXT');
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);

    service.stop();
  });
});

describe('#04 => throttle and debounce are mutually exclusive', () => {
  test('#01 => throws when both options are positive', async () => {
    const service = createService();
    const fn = vi.fn();

    service.start();

    expect(() =>
      service.subscribe(fn, { throttle: 100, debounce: 100, equals } as any),
    ).toThrow('Cannot set both throttle and debounce');

    service.stop();
  });
});
