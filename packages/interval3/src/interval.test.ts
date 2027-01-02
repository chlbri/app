import { create, createInterval, createInterval3 } from './index';
import { PauserListener } from './types.types';

describe('TESTS', () => {
  describe('#01 => Interval3 configuration', () => {
    const interval = () => 100;
    const callback = vi.fn();
    const timer = createInterval3({ id: 'config', interval, callback });

    test('#01 => exposes the id', () => expect(timer.id).toBe('config'));
    test('#02 => exposes the callback', () => expect(timer.callback).toBe(callback));

    test('#03 => exposes the interval computer', () =>
      expect(timer.interval).toBe(interval));

    test('#04 => defaults maxTicks to 10_000', () =>
      expect(timer.maxTicks).toBe(10_000));

    test('#05 => defaults pauser to undefined', () =>
      expect(timer.pauser).toBeUndefined());

    test('#06 => starts with zero ticks', () => expect(timer.ticks).toBe(0));
    test('#07 => starts idle', () => expect(timer.state).toBe('idle'));
    test('#08 => starts unsubscribed', () => expect(timer.subscribed).toBe(false));

    test('#09 => clamps maxTicks to one', () =>
      expect(
        createInterval3({ id: 'clamp', interval, callback, maxTicks: 0 }).maxTicks,
      ).toBe(1));

    describe('#10 => aliases the factory', () => {
      test('#01 => create', () => expect(create).toBe(createInterval3));

      test('#02 => createInterval', () =>
        expect(createInterval).toBe(createInterval3));
    });

    describe('#11 => renew carries the current configuration', () => {
      const next = timer.renew({ id: 'renewed' });

      test('#01 => returns a new instance', () => expect(next).not.toBe(timer));
      test('#02 => keeps the renewed id', () => expect(next.id).toBe('renewed'));
      test('#03 => keeps the callback', () => expect(next.callback).toBe(callback));

      test('#04 => keeps the interval computer', () =>
        expect(next.interval).toBe(interval));

      test('#05 => keeps maxTicks', () =>
        expect(next.maxTicks).toBe(timer.maxTicks));

      test('#06 => keeps the pauser', () => expect(next.pauser).toBe(timer.pauser));
    });
  });

  describe('#02 => recomputes the delay on every pass', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const delays = [100, 300, 50];
    const interval = vi.fn(() => delays.shift() ?? 1_000);
    const callback = vi.fn();
    const timer = createInterval3({ id: 'dynamic', interval, callback });

    test('#01 => starts the timer', () => {
      timer.start();
    });

    test('#02 => computes the delay before the first pass', () =>
      expect(interval).toHaveBeenCalledTimes(1));

    test('#03 => advances by 99ms', async () => {
      await vi.advanceTimersByTimeAsync(99);
    });

    test('#04 => does not call the callback before the delay', () =>
      expect(callback).not.toHaveBeenCalled());

    test('#05 => advances by the remaining 1ms', async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    test('#06 => calls the callback after the first delay', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#07 => ticks is 1', () => expect(timer.ticks).toBe(1));

    test('#08 => recomputes the delay for the second pass', () =>
      expect(interval).toHaveBeenCalledTimes(2));

    test('#09 => advances by 299ms', async () => {
      await vi.advanceTimersByTimeAsync(299);
    });

    test('#10 => keeps the callback count at 1', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#11 => advances by the remaining 1ms of the second delay', async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    test('#12 => calls the callback for the second pass', () =>
      expect(callback).toHaveBeenCalledTimes(2));

    test('#13 => advances by 49ms', async () => {
      await vi.advanceTimersByTimeAsync(49);
    });

    test('#14 => keeps the callback count at 2', () =>
      expect(callback).toHaveBeenCalledTimes(2));

    test('#15 => advances by the remaining 1ms of the third delay', async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    test('#16 => calls the callback for the third pass', () =>
      expect(callback).toHaveBeenCalledTimes(3));

    test('#17 => uses one delay per callback', () =>
      expect(interval).toHaveBeenCalledTimes(4));
  });

  describe('#03 => pause and resume', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const interval = vi.fn(() => 100);
    const callback = vi.fn();
    const timer = createInterval3({ id: 'pause', interval, callback });

    test('#01 => starts', timer.start);
    test('#02 => state is active', () => expect(timer.state).toBe('active'));

    test('#03 => advances by 100ms', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#04 => ticks once', () => expect(callback).toHaveBeenCalledTimes(1));
    test('#05 => pauses', timer.pause);
    test('#06 => state is paused', () => expect(timer.state).toBe('paused'));
    test('#07 => pauses again', timer.pause);
    test('#08 => state remains paused', () => expect(timer.state).toBe('paused'));

    test('#09 => advances by 1000ms', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });

    test('#10 => discards the pending pass', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#11 => ticks stays 1', () => expect(timer.ticks).toBe(1));
    test('#12 => resumes', timer.resume);
    test('#13 => state is active', () => expect(timer.state).toBe('active'));

    test('#14 => advances by 99ms', async () => {
      await vi.advanceTimersByTimeAsync(99);
    });

    test('#15 => waits for a fresh delay', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#16 => advances by 1ms', async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    test('#17 => ticks after the fresh delay', () =>
      expect(callback).toHaveBeenCalledTimes(2));

    test('#18 => ticks is 2', () => expect(timer.ticks).toBe(2));
  });

  describe('#04 => maxTicks', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const callback = vi.fn();
    const timer = createInterval3({
      id: 'max-ticks',
      interval: () => 100,
      callback,
      maxTicks: 3,
    });

    test('#01 => starts', timer.start);
    test('#02 => state is active', () => expect(timer.state).toBe('active'));

    test('#03 => advances by 300ms', async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    test('#04 => calls the callback 3 times', () =>
      expect(callback).toHaveBeenCalledTimes(3));

    test('#05 => ticks is 3', () => expect(timer.ticks).toBe(3));

    test('#06 => pauses after the maximum ticks', () =>
      expect(timer.state).toBe('paused'));

    test('#07 => advances by 1000ms', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });

    test('#08 => stops calling the callback', () =>
      expect(callback).toHaveBeenCalledTimes(3));

    test('#09 => resumes', timer.resume);
    test('#10 => state is active', () => expect(timer.state).toBe('active'));

    test('#11 => advances by 100ms', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#12 => calls the callback again', () =>
      expect(callback).toHaveBeenCalledTimes(4));

    test('#13 => pauses again', () => expect(timer.state).toBe('paused'));
  });

  describe('#05 => pauser', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const callback = vi.fn();
    const pauser = vi.fn<PauserListener>(({ ticks }) => ticks >= 2);
    const timer = createInterval3({
      id: 'pauser',
      interval: () => 50,
      callback,
      pauser,
    });

    test('#01 => starts', timer.start);
    test('#02 => state is active', () => expect(timer.state).toBe('active'));

    test('#03 => advances by 100ms', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#04 => receives the initial state and ticks', () =>
      expect(pauser).toHaveBeenNthCalledWith(1, {
        interval: 50,
        state: 'idle',
        ticks: 0,
      }));

    test('#05 => receives the active state and ticks', () =>
      expect(pauser).toHaveBeenNthCalledWith(2, {
        interval: 50,
        state: 'active',
        ticks: 1,
      }));

    test('#06 => pauses when truthy', () => expect(timer.state).toBe('paused'));

    test('#07 => callback is called twice', () =>
      expect(callback).toHaveBeenCalledTimes(2));

    test('#08 => advances by 1000ms', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });

    test('#09 => stays paused', () => expect(callback).toHaveBeenCalledTimes(2));
  });

  describe('#06 => subscriptions', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const listener = vi.fn();
    const other = vi.fn();
    const timer = createInterval3({
      id: 'subscribe',
      interval: () => 100,
      callback: () => {},
    });

    test('#01 => subscribes a listener', () => {
      timer.subscribe(listener);
    });

    test('#02 => subscription is flagged', () =>
      expect(timer.subscribed).toBe(true));

    test('#03 => does not notify on subscription', () =>
      expect(listener).not.toHaveBeenCalled());

    test('#04 => starts', timer.start);

    test('#05 => notifies on start', () =>
      expect(listener).toHaveBeenLastCalledWith('active', 0));

    test('#06 => advances by 100ms', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#07 => notifies on tick', () =>
      expect(listener).toHaveBeenLastCalledWith('active', 1));

    test('#08 => pauses', timer.pause);

    test('#09 => notifies on pause', () =>
      expect(listener).toHaveBeenLastCalledWith('paused', 1));

    describe('#10 => unsubscribes one listener', () => {
      let unsubscribe!: () => boolean;

      test('#01 => subscribes the other listener', () => {
        unsubscribe = timer.subscribe(other);
      });

      test('#02 => unsubscribe returns true', () =>
        expect(unsubscribe()).toBe(true));

      test('#03 => subscription is still flagged', () =>
        expect(timer.subscribed).toBe(true));

      test('#04 => does not notify the other listener', () =>
        expect(other).not.toHaveBeenCalled());
    });

    describe('#11 => unsubscribes the last listener', () => {
      let unsubscribe!: () => boolean;

      test('#01 => subscribes the listener', () => {
        unsubscribe = timer.subscribe(listener);
      });

      test('#02 => unsubscribe returns true', () =>
        expect(unsubscribe()).toBe(true));

      test('#03 => is unsubscribed', () => expect(timer.subscribed).toBe(false));
    });

    test('#12 => resumes', timer.resume);

    test('#13 => advances by 100ms', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#14 => does not notify after unsubscribe', () =>
      expect(listener).toHaveBeenLastCalledWith('paused', 1));

    test('#15 => listener is called three times', () =>
      expect(listener).toHaveBeenCalledTimes(3));
  });

  describe('#07 => renew', () => {
    const interval = () => 100;
    const callback = vi.fn();
    const timer = createInterval3({ id: 'renew', interval, callback });

    test('#01 => changes the id', () =>
      expect(timer.renew({ id: 'renew-2' }).id).toBe('renew-2'));

    test('#02 => keeps the id', () =>
      expect(timer.renew({ id: 'renew' }).id).toBe('renew'));

    test('#03 => changes the interval computer', () => {
      const next = () => 500;
      expect(timer.renew({ id: 'renew', interval: next }).interval).toBe(next);
    });

    test('#04 => keeps the interval computer', () =>
      expect(timer.renew({ id: 'renew' }).interval).toBe(interval));

    test('#05 => changes maxTicks', () =>
      expect(timer.renew({ id: 'renew', maxTicks: 50 }).maxTicks).toBe(50));

    test('#06 => keeps maxTicks', () =>
      expect(timer.renew({ id: 'renew' }).maxTicks).toBe(10_000));

    test('#07 => changes the pauser', () => {
      const pauser = () => false;
      expect(timer.renew({ id: 'renew', pauser }).pauser).toBe(pauser);
    });

    test('#08 => keeps the pauser', () =>
      expect(timer.renew({ id: 'renew' }).pauser).toBeUndefined());

    test('#09 => changes the callback', () => {
      const next = vi.fn();
      expect(timer.renew({ id: 'renew', callback: next }).callback).toBe(next);
    });

    test('#10 => keeps the callback', () =>
      expect(timer.renew({ id: 'renew' }).callback).toBe(callback));
  });

  describe('#08 => dispose', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const callback = vi.fn();
    const timer = createInterval3({ id: 'dispose', interval: () => 100, callback });

    test('#01 => starts', timer.start);

    test('#02 => advances by 100ms', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#03 => calls the callback once', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#04 => disposes asynchronously', timer[Symbol.asyncDispose]);
    test('#05 => state is disposed', () => expect(timer.state).toBe('disposed'));

    test('#06 => clears the subscription', () =>
      expect(timer.subscribed).toBe(false));

    test('#07 => start stays disposed', timer.start);

    test('#08 => state remains disposed after start', () =>
      expect(timer.state).toBe('disposed'));

    test('#09 => pause stays disposed', timer.pause);

    test('#10 => state remains disposed after pause', () =>
      expect(timer.state).toBe('disposed'));

    test('#11 => resume stays disposed', timer.resume);

    test('#12 => state remains disposed after resume', () =>
      expect(timer.state).toBe('disposed'));

    test('#13 => advances by 1000ms', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });

    test('#14 => does not call the callback again', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    describe('#15 => disposes synchronously', () => {
      const sync = createInterval3({
        id: 'sync-dispose',
        interval: () => 100,
        callback: () => {},
      });

      test('#01 => disposes', sync[Symbol.dispose]);
      test('#02 => state is disposed', () => expect(sync.state).toBe('disposed'));
    });
  });

  describe('#09 => pause between ticks', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const callback = vi.fn();
    const timer = createInterval3({
      id: 'between-ticks',
      interval: () => 100,
      callback,
    });
    let unsubscribe!: () => boolean;

    test('#01 => starts', timer.start);

    test('#02 => subscribes a pausing listener', () => {
      unsubscribe = timer.subscribe(state => {
        if (state !== 'active' || timer.ticks !== 1) return;
        timer.pause();
        unsubscribe();
      });
    });

    test('#03 => logs a debug mark', () => {
      console.warn(0 % 100);
    });

    test('#04 => advances by 100ms', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#05 => calls the callback once', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#06 => ticks is 1', () => expect(timer.ticks).toBe(1));
    test('#07 => state is paused', () => expect(timer.state).toBe('paused'));

    test('#08 => advances by 1000ms', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });

    test('#09 => keeps the callback count at 1', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#10 => keeps ticks at 1', () => expect(timer.ticks).toBe(1));
    test('#11 => stays paused', () => expect(timer.state).toBe('paused'));
    test('#12 => resumes', timer.resume);
    test('#13 => state is active', () => expect(timer.state).toBe('active'));

    test('#14 => keeps the callback count at 1', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#15 => advances by 99ms', async () => {
      await vi.advanceTimersByTimeAsync(99);
    });

    test('#16 => keeps the callback count at 1', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#17 => advances by 1ms', async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    test('#18 => calls the callback a second time', () =>
      expect(callback).toHaveBeenCalledTimes(2));

    test('#19 => ticks is 2', () => expect(timer.ticks).toBe(2));
  });
});
