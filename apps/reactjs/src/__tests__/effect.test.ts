import { deepEqual, interpret } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, test, vi } from 'vite-plus/test';

import _machine from './common.machine';

const machine = _machine.provideOptions(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));

const createService = (count = 0) => interpret(machine, { context: { count } });

describe('#01 => effect fn subscription', () => {
  const service = createService();
  const fn = vi.fn();

  renderHook(() => useService(service).effect(s => s, fn));

  test('#00 => does not call fn before the service emits', () => {
    expect(fn).not.toHaveBeenCalled();
  });

  test('#01 => starts the service', () => act(() => service.start()));

  test('#02 => calls fn with the initial state', () =>
    expect(fn).toHaveBeenCalled());

  test('#03 => value is "idle"', () => {
    const state = fn.mock.lastCall?.[0];
    expect(state.value).toBe('idle');
  });

  test('#04 => context is { count: 0 }', () => {
    const state = fn.mock.lastCall?.[0];
    expect(state.context).toEqual({ count: 0 });
  });

  test('#05 => tags contain "idle_tag"', () => {
    const state = fn.mock.lastCall?.[0];
    expect(state.tags).toContain('idle_tag');
  });

  test('#06 => sends START event', () => act(() => service.send('START')));

  test('#07 => calls fn with the active state', () => {
    const state = fn.mock.lastCall?.[0];
    expect(state.value).toEqual({ active: 'speed_low' });
  });

  test('#08 => sends INC event', () => act(() => service.send('INC')));

  test('#09 => calls fn with the incremented context', () => {
    const state = fn.mock.lastCall?.[0];
    expect(state.context).toEqual({ count: 1 });
  });

  test('#10 => stops the service', () => act(() => service.stop()));
});

describe('#02 => effect receives the initial state once', () => {
  const service = createService();
  const fn = vi.fn();
  const equals = (a: any, b: any) => deepEqual(a.value, b.value);

  renderHook(() => useService(service).effect(s => s, fn, { equals }));

  test('#00 => does not call fn on mount', () => expect(fn).not.toHaveBeenCalled());
  test('#01 => starts the service', () => act(() => service.start()));

  test('#02 => calls fn once with the initial state', () => {
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('#03 => value is "idle"', () => {
    expect(fn.mock.lastCall?.[0].value).toBe('idle');
  });

  test('#04 => starts the service again', () => act(() => service.start()));
  test('#05 => does not call fn again', () => expect(fn).toHaveBeenCalledTimes(1));
  test('#06 => sends START event', () => act(() => service.send('START')));
  test('#07 => calls fn again', () => expect(fn).toHaveBeenCalledTimes(2));

  test('#08 => value is active.speed_low', () => {
    expect(fn.mock.lastCall?.[0].value).toEqual({ active: 'speed_low' });
  });

  test('#09 => stops the service', () => act(() => service.stop()));
});

describe('#03 => effect equals option', () => {
  const service = createService();
  service.start();

  const fn = vi.fn();
  renderHook(() =>
    useService(service).effect(s => s, fn, {
      equals: (a, b) => a.context.count === b.context.count,
    }),
  );

  test('#00 => sends START (context is unchanged)', () =>
    act(() => service.send('START')));

  test('#01 => does not call fn when equals returns true', () => {
    expect(fn).not.toHaveBeenCalled();
  });

  test('#02 => sends INC (context changes)', () => act(() => service.send('INC')));
  test('#03 => calls fn once', () => expect(fn).toHaveBeenCalledTimes(1));

  test('#04 => context is { count: 1 }', () => {
    expect(fn.mock.lastCall?.[0].context).toEqual({ count: 1 });
  });

  test('#05 => sends ACCELERATE (value changes, context is unchanged)', () =>
    act(() => service.send('ACCELERATE')));

  test('#06 => does not call fn when equals returns true', () => {
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('#07 => sends DECELERATE (value changes, context is unchanged)', () =>
    act(() => service.send('DECELERATE')));

  test('#08 => still does not call fn', () => expect(fn).toHaveBeenCalledTimes(1));

  test('#09 => sends INC again (context changes)', () =>
    act(() => service.send('INC')));

  test('#10 => calls fn twice', () => expect(fn).toHaveBeenCalledTimes(2));

  test('#11 => context is { count: 2 }', () => {
    expect(fn.mock.lastCall?.[0].context).toEqual({ count: 2 });
  });

  test('#12 => stops the service', () => act(() => service.stop()));
});

describe('#04 => effect hook option', () => {
  const service = createService();
  const firstHook = vi.fn();
  const secondHook = vi.fn();
  let currentHook = firstHook;

  const { rerender } = renderHook(() =>
    useService(service).effect(
      s => s,
      () => {},
      { hook: currentHook },
    ),
  );

  test('#00 => calls the hook on mount', () => {
    expect(firstHook).toHaveBeenCalledTimes(1);
  });

  test('#01 => rerenders with the same hook', () => rerender());

  test('#02 => does not call the hook again', () => {
    expect(firstHook).toHaveBeenCalledTimes(1);
  });

  test('#03 => sets the new hook', () => {
    currentHook = secondHook;
  });

  test('#04 => rerenders with the new hook', () => rerender());

  test('#05 => calls the new hook', () => {
    expect(secondHook).toHaveBeenCalledTimes(1);
  });

  test('#06 => does not call the previous hook again', () => {
    expect(firstHook).toHaveBeenCalledTimes(1);
  });
});

describe('#05 => effect cleanup', () => {
  const service = createService();
  const fn = vi.fn();
  const { unmount } = renderHook(() => useService(service).effect(s => s, fn));

  test('#00 => starts the service', () => act(() => service.start()));
  test('#01 => calls fn while mounted', () => expect(fn).toHaveBeenCalled());
  test('#02 => unmounts the hook', unmount);
  test('#03 => clears the fn mock', fn.mockClear);
  test('#04 => sends START event', () => act(() => service.send('START')));

  test('#05 => does not notify after unmount', () => {
    expect(fn).not.toHaveBeenCalled();
  });

  test('#06 => stops the service', () => act(() => service.stop()));
});

describe('#06 => effect fn change', () => {
  const service = createService();
  const firstFn = vi.fn();
  const secondFn = vi.fn();
  let currentFn = firstFn;

  const { rerender } = renderHook(() =>
    useService(service).effect(s => s, currentFn),
  );

  test('#00 => starts the service', () => act(() => service.start()));
  test('#01 => calls the first fn', () => expect(firstFn).toHaveBeenCalled());

  test('#02 => sets the new fn', () => {
    currentFn = secondFn;
  });

  test('#03 => clears the first fn mock', firstFn.mockClear);
  test('#04 => rerenders with the new fn', () => rerender());
  test('#05 => sends START event', () => act(() => service.send('START')));

  test('#06 => does not call the first fn', () => {
    expect(firstFn).not.toHaveBeenCalled();
  });

  test('#07 => calls the second fn', () => expect(secondFn).toHaveBeenCalled());
  test('#08 => stops the service', () => act(() => service.stop()));
});

describe('#07 => effect option forwarding', () => {
  const service = createService();
  const subscribe = vi.spyOn(service, 'subscribe');
  const fn = vi.fn();
  const selector = (state: any) => state.context.count;
  const equals = (a: number, b: number) => a === b;

  renderHook(() => useService(service).effect(selector, fn, { equals }));

  test('#00 => subscribe is called', () => {
    const call = subscribe.mock.calls.at(-1);
    expect(call).toBeDefined();
  });

  test('#01 => subscriber is a function', () => {
    const call = subscribe.mock.calls.at(-1);
    expect(typeof call?.[0]).toBe('function');
  });

  test('#02 => equals option is a function', () => {
    const call = subscribe.mock.calls.at(-1);
    expect(typeof call?.[1]?.equals).toBe('function');
  });

  test('#03 => starts the service', () => act(() => service.start()));

  test('#04 => calls fn with the selected value', () => {
    expect(fn).toHaveBeenCalledWith(0);
  });

  test('#05 => stops the service', () => act(() => service.stop()));
});

describe('#08 => effect without options', () => {
  const service = createService();
  const fn = vi.fn();

  const { result } = renderHook(() => useService(service).effect(s => s, fn));

  test('#00 => subscribes with default options', () => {
    expect(result.current).toBeUndefined();
  });

  test('#01 => starts the service', () => act(() => service.start()));

  test('#02 => calls fn with the initial state', () =>
    expect(fn).toHaveBeenCalled());

  test('#03 => stops the service', () => act(() => service.stop()));
});

describe('#09 => effect selector projection', () => {
  const service = createService();
  const fn = vi.fn();

  renderHook(() => useService(service).effect(s => s.context.count, fn));

  test('#00 => starts the service', () => act(() => service.start()));
  test('#01 => calls fn once', () => expect(fn).toHaveBeenCalledTimes(1));
  test('#02 => called with 0', () => expect(fn).toHaveBeenLastCalledWith(0));

  test('#03 => sends START (selected value is unchanged)', () =>
    act(() => service.send('START')));

  test('#04 => skips fn when the selected value is equal', () => {
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('#05 => sends INC (selected value changes)', () =>
    act(() => service.send('INC')));

  test('#06 => calls fn twice', () => expect(fn).toHaveBeenCalledTimes(2));
  test('#07 => called with 1', () => expect(fn).toHaveBeenLastCalledWith(1));
  test('#08 => stops the service', () => act(() => service.stop()));
});

describe('#10 => effect stateEquals option', () => {
  const service = createService();
  const fn = vi.fn();
  const stateEquals = vi.fn(
    (previous: any, next: any) =>
      JSON.stringify(previous.value) === JSON.stringify(next.value),
  );

  renderHook(() =>
    useService(service).effect(s => s.context.count, fn, {
      equals: () => false,
      stateEquals,
    }),
  );

  test('#00 => starts the service', () => act(() => service.start()));
  test('#01 => calls fn once', () => expect(fn).toHaveBeenCalledTimes(1));
  test('#02 => called with 0', () => expect(fn).toHaveBeenLastCalledWith(0));

  test('#03 => sends START (raw state changes)', () =>
    act(() => service.send('START')));

  test('#04 => calls fn twice', () => expect(fn).toHaveBeenCalledTimes(2));
  test('#05 => called with 0', () => expect(fn).toHaveBeenLastCalledWith(0));

  test('#06 => sends INC (raw value is unchanged)', () =>
    act(() => service.send('INC')));

  test('#07 => does not call fn again', () => expect(fn).toHaveBeenCalledTimes(2));
  test('#08 => calls stateEquals', () => expect(stateEquals).toHaveBeenCalled());

  test('#09 => sends ACCELERATE (raw state changes)', () =>
    act(() => service.send('ACCELERATE')));

  test('#10 => calls fn three times', () => expect(fn).toHaveBeenCalledTimes(3));
  test('#11 => called with 1', () => expect(fn).toHaveBeenLastCalledWith(1));
  test('#12 => stops the service', () => act(() => service.stop()));
});
