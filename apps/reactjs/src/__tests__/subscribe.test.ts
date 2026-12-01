import { deepEqual, interpret } from '@bemedev/app';
import { describe, expect, test, vi } from 'vite-plus/test';

import _machine from './common.machine';

const machine = _machine.provideOptions(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));

const createService = (count = 0) => interpret(machine, { context: { count } });
const equals = (a: any, b: any) => deepEqual(a.value, b.value);

describe('#01 => subscribe receives the initial state once on first start', () => {
  const service = createService();
  const fn = vi.fn();
  const subscriber = service.subscribe(fn, { equals });

  test('#00 => does not call fn on subscribe', () => {
    expect(fn).not.toHaveBeenCalled();
  });

  test('#01 => starts the service', () => {
    service.start();
  });

  test('#02 => calls fn once with the initial state', () => {
    expect(fn).toHaveBeenCalledTimes(1);

    const state = fn.mock.lastCall?.[0];
    expect(state.value).toBe('idle');
    expect(state.context).toEqual({ count: 0 });
  });

  test('#03 => starting again does not replay the initial state', () => {
    service.start();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('#04 => sends START', () => {
    service.send('START');
  });

  test('#05 => calls fn again when the state value changes', () => {
    expect(fn).toHaveBeenCalledTimes(2);
    expect(fn.mock.lastCall?.[0].value).toEqual({ active: 'speed_low' });
  });

  test('#06 => unsubscribes', () => {
    subscriber.unsubscribe();
  });

  test('#07 => stops notifying after unsubscribe', () => {
    fn.mockClear();
    service.send('INC');
    expect(fn).not.toHaveBeenCalled();
  });

  test('#08 => stops the service', () => {
    service.stop();
  });
});

describe('#02 => late subscription starts from the current state', () => {
  const service = createService();
  service.start();
  service.send('START');

  const fn = vi.fn();
  service.subscribe(fn, { equals: (a, b) => a.context.count === b.context.count });

  test('#00 => does not call fn on subscribe', () => {
    expect(fn).not.toHaveBeenCalled();
  });

  test('#01 => sends INC', () => {
    service.send('INC');
  });

  test('#02 => receives the next change', () => {
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn.mock.lastCall?.[0].context).toEqual({ count: 1 });
  });

  test('#03 => stops the service', () => {
    service.stop();
  });
});
