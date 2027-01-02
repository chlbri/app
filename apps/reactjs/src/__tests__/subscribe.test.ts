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

  test('#01 => starts the service', service.start);

  test('#02 => calls fn once with the initial state', () => {
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('#03 => value is "idle"', () => {
    const state = fn.mock.lastCall?.[0];
    expect(state.value).toBe('idle');
  });

  test('#04 => context is { count: 0 }', () => {
    const state = fn.mock.lastCall?.[0];
    expect(state.context).toEqual({ count: 0 });
  });

  test('#05 => starts the service again', service.start);
  test('#06 => calls fn only once', () => expect(fn).toHaveBeenCalledTimes(1));
  test('#07 => sends START', () => service.send('START'));
  test('#08 => calls fn twice', () => expect(fn).toHaveBeenCalledTimes(2));

  test('#09 => value is active.speed_low', () => {
    expect(fn.mock.lastCall?.[0].value).toEqual({ active: 'speed_low' });
  });

  test('#10 => unsubscribes', subscriber.unsubscribe);
  test('#11 => clears the fn mock', fn.mockClear);
  test('#12 => sends INC', () => service.send('INC'));

  test('#13 => does not call fn after unsubscribe', () => {
    expect(fn).not.toHaveBeenCalled();
  });

  test('#14 => stops the service', service.stop);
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

  test('#01 => sends INC', () => service.send('INC'));
  test('#02 => calls fn once', () => expect(fn).toHaveBeenCalledTimes(1));

  test('#03 => context is { count: 1 }', () => {
    expect(fn.mock.lastCall?.[0].context).toEqual({ count: 1 });
  });

  test('#04 => stops the service', service.stop);
});
