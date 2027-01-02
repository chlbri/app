import { interpret } from '@bemedev/app';

import _machineWithLong1 from './longRuns.cov.1.machine';
import _machineWithoutLong2 from './longRuns.cov.2.machine';
import _machine5 from './longRuns.cov.5.machine';

vi.useFakeTimers();

describe('longRuns - property propagation and after transitions', () => {
  describe('#01 => longRuns property propagation', () => {
    const machineWithLong = _machineWithLong1;

    const machineWithoutLong = _machineWithoutLong2;

    test('#01 => machine.longRuns is true when __longRuns: true', () =>
      expect(machineWithLong.longRuns).toBe(true));

    test('#02 => machine.longRuns is false when __longRuns is not set', () =>
      expect(machineWithoutLong.longRuns).toBe(false));

    const serviceWithLong = interpret(machineWithLong, { context: 0 });
    const serviceWithoutLong = interpret(machineWithoutLong, { context: 0 });

    test('#03 => service.longRuns is true when __longRuns: true', () =>
      expect(serviceWithLong.longRuns).toBe(true));

    test('#04 => service.longRuns is false when __longRuns is not set', () =>
      expect(serviceWithoutLong.longRuns).toBe(false));
  });

  describe('#04 => after transition with __longRuns: true', () => {
    const DELAY = 5_000;

    let machine: any = _machine5;

    machine = machine.provideOptions(() => ({ delays: { DELAY } }));

    const service = interpret(machine, { context: 0 });

    test('#01 => start', service.start);

    test('#02 => state is idle before delay elapses', () => {
      expect(service.value).toEqual('idle');
    });

    test('#03 => state transitions to active after DELAY (no limit applies)', async () => {
      await vi.advanceTimersByTimeAsync(DELAY + 1);
      expect(service.value).toEqual('active');
    });
  });
});

afterAll(() => vi.useRealTimers());
