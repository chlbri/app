import { interpret } from '@bemedev/app';
import { createService, createState } from '@bemedev/app-solidjs';
import { createRoot } from 'solid-js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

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

describe('#01 => Solid throttle and debounce', () => {
  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test('#01 => createState with throttle calls immediately then delivers the latest count', () => {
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

    expect(count()).toBe(0);

    service.send('INC');
    expect(count()).toBe(1);

    service.send('INC');
    service.send('INC');
    expect(count()).toBe(1);

    vi.advanceTimersByTime(100);
    expect(count()).toBe(3);

    dispose();
    service.stop();
  });

  test('#02 => createState with debounce waits for the quiet period', () => {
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

    service.send('INC');
    expect(count()).toBe(0);

    vi.advanceTimersByTime(50);
    service.send('INC');
    expect(count()).toBe(0);

    vi.advanceTimersByTime(99);
    expect(count()).toBe(0);

    vi.advanceTimersByTime(1);
    expect(count()).toBe(2);

    dispose();
    service.stop();
  });

  test('#03 => createState with non-positive options updates on every change', () => {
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

    service.send('INC');
    expect(count()).toBe(1);

    service.send('INC');
    expect(count()).toBe(2);

    dispose();
    service.stop();
  });

  test('#04 => createState forwards throttle and debounce to subscribe', () => {
    const service = createActiveService();
    const subscribe = vi.spyOn(service, 'subscribe');

    const firstDispose = createRoot(d => {
      createState(service, {
        selector: countSelector,
        equals: countEquals,
        throttle: 100,
      });
      return d;
    });

    const first = subscribe.mock.calls.at(-1)?.[1] as any;
    expect(first.throttle).toBe(100);
    expect(first.debounce).toBeUndefined();
    firstDispose();

    const secondDispose = createRoot(d => {
      createState(service, {
        selector: countSelector,
        equals: countEquals,
        debounce: 100,
      });
      return d;
    });

    const second = subscribe.mock.calls.at(-1)?.[1] as any;
    expect(second.debounce).toBe(100);
    expect(second.throttle).toBeUndefined();
    secondDispose();

    service.stop();
  });

  test('#05 => createService.state applies throttle', () => {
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

    service.send('INC');
    expect(count()).toBe(1);

    service.send('INC');
    expect(count()).toBe(1);

    vi.advanceTimersByTime(100);
    expect(count()).toBe(2);

    dispose();
    service.stop();
  });

  test('#06 => createService.state applies debounce', () => {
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

    service.send('INC');
    service.send('INC');
    expect(count()).toBe(0);

    vi.advanceTimersByTime(100);
    expect(count()).toBe(2);

    dispose();
    service.stop();
  });

  test('#07 => both positive options throw when subscribing', () => {
    const service = createActiveService();

    expect(() =>
      createState(service, {
        selector: countSelector,
        equals: countEquals,
        throttle: 100,
        debounce: 100,
      } as any),
    ).toThrow('Cannot set both throttle and debounce');

    service.stop();
  });
});
