import { interpret } from '@bemedev/app';
import { useService, useState } from '@bemedev/app-reactjs';
import { act, render, renderHook } from '@testing-library/react';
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

describe('#01 => React throttle and debounce', () => {
  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test('#01 => useState with throttle calls immediately then delivers the latest count', () => {
    const service = createActiveService();
    const { result, unmount } = renderHook(() =>
      useState(service, {
        selector: countSelector,
        equals: countEquals,
        stateEquals: countStateEquals,
        throttle: 100,
      }),
    );

    expect(result.current).toBe(0);

    act(() => {
      service.send('INC');
    });
    expect(result.current).toBe(1);

    act(() => {
      service.send('INC');
      service.send('INC');
    });
    expect(result.current).toBe(1);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe(3);

    unmount();
    service.stop();
  });

  test('#02 => useState with debounce waits for the quiet period', () => {
    const service = createActiveService();
    const { result, unmount } = renderHook(() =>
      useState(service, {
        selector: countSelector,
        equals: countEquals,
        stateEquals: countStateEquals,
        debounce: 100,
      }),
    );

    act(() => {
      service.send('INC');
    });
    expect(result.current).toBe(0);

    act(() => {
      vi.advanceTimersByTime(50);
      service.send('INC');
    });
    expect(result.current).toBe(0);

    act(() => {
      vi.advanceTimersByTime(99);
    });
    expect(result.current).toBe(0);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(2);

    unmount();
    service.stop();
  });

  test('#03 => useState with non-positive options updates on every change', () => {
    const service = createActiveService();
    const { result, unmount } = renderHook(() =>
      useState(service, {
        selector: countSelector,
        equals: countEquals,
        throttle: 0,
      }),
    );

    act(() => {
      service.send('INC');
    });
    expect(result.current).toBe(1);

    act(() => {
      service.send('INC');
    });
    expect(result.current).toBe(2);

    unmount();
    service.stop();
  });

  test('#04 => useService.state forwards throttle to subscribe', () => {
    const service = createActiveService();
    const subscribe = vi.spyOn(service, 'subscribe');
    const { unmount } = renderHook(() =>
      useService(service).state({
        selector: countSelector,
        equals: countEquals,
        throttle: 100,
      }),
    );

    const options = subscribe.mock.calls.at(-1)?.[1] as any;
    expect(options.throttle).toBe(100);
    expect(options.debounce).toBeUndefined();

    unmount();
    service.stop();
  });

  test('#05 => effect with throttle suppresses calls during the interval', () => {
    const service = createActiveService();
    const fn = vi.fn();
    const { unmount } = renderHook(() =>
      useService(service).effect(countSelector, fn, {
        equals: countEquals,
        throttle: 100,
      }),
    );

    act(() => {
      service.send('INC');
    });
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenLastCalledWith(1);

    act(() => {
      service.send('INC');
      service.send('INC');
    });
    expect(fn).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn).toHaveBeenLastCalledWith(3);

    unmount();
    service.stop();
  });

  test('#06 => effect with debounce delivers the latest value after quiet time', () => {
    const service = createActiveService();
    const fn = vi.fn();
    const { unmount } = renderHook(() =>
      useService(service).effect(countSelector, fn, {
        equals: countEquals,
        debounce: 100,
      }),
    );

    act(() => {
      service.send('INC');
      service.send('INC');
    });
    expect(fn).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(99);
    });
    expect(fn).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenLastCalledWith(2);

    unmount();
    service.stop();
  });

  test('#07 => effect forwards throttle and debounce to subscribe', () => {
    const service = createActiveService();
    const subscribe = vi.spyOn(service, 'subscribe');
    const { rerender, unmount } = renderHook(
      ({ debounce }: { debounce: number }) =>
        useService(service).effect(countSelector, vi.fn(), {
          equals: countEquals,
          debounce,
        }),
      { initialProps: { debounce: 100 } },
    );

    const first = subscribe.mock.calls.at(-1)?.[1] as any;
    expect(first.debounce).toBe(100);
    expect(first.throttle).toBeUndefined();

    rerender({ debounce: 0 });
    const second = subscribe.mock.calls.at(-1)?.[1] as any;
    expect(second.debounce).toBe(0);
    expect(second.throttle).toBeUndefined();

    unmount();
    service.stop();
  });

  test('#08 => wrap forwards throttle to subscribe', () => {
    const service = createActiveService();
    const subscribe = vi.spyOn(service, 'subscribe');

    function Demo() {
      const Wrapped = useService(service).wrap(countSelector, {
        equals: countEquals,
        throttle: 100,
      });

      return <Wrapped>{count => <span data-testid='count'>{count}</span>}</Wrapped>;
    }

    const { unmount } = render(<Demo />);
    const options = subscribe.mock.calls.at(-1)?.[1] as any;
    expect(options.throttle).toBe(100);
    expect(options.debounce).toBeUndefined();

    unmount();
    service.stop();
  });

  test('#09 => wrap with debounce updates after the quiet period', () => {
    const service = createActiveService();

    function Demo() {
      const Wrapped = useService(service).wrap(countSelector, {
        equals: countEquals,
        debounce: 100,
      });

      return <Wrapped>{count => <span data-testid='count'>{count}</span>}</Wrapped>;
    }

    const { getByTestId, unmount } = render(<Demo />);
    expect(getByTestId('count').textContent).toBe('0');

    act(() => {
      service.send('INC');
      service.send('INC');
    });
    expect(getByTestId('count').textContent).toBe('0');

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(getByTestId('count').textContent).toBe('2');

    unmount();
    service.stop();
  });

  test('#10 => both positive options throw when subscribing', () => {
    const service = createActiveService();
    const subscribe = service.subscribe.bind(service);

    expect(() =>
      subscribe(vi.fn(), {
        equals: countEquals,
        throttle: 100,
        debounce: 100,
      } as any),
    ).toThrow('Cannot set both throttle and debounce');

    service.stop();
  });
});
