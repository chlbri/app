import { createTimeout, createTimeout3 } from './index';
import { create } from './timeout';
import type { TimeoutPauserListener } from './types.types';

describe('TESTS', () => {
  describe('#01 => Timeout3 configuration', () => {
    const timeout = () => 100;
    const callback = vi.fn();
    const timer = createTimeout3({ id: 'config', callback, timeout });

    test('#01 => exposes the id', () => expect(timer.id).toBe('config'));
    test('#02 => exposes the callback', () => expect(timer.callback).toBe(callback));

    test('#03 => exposes the duration computer', () =>
      expect(timer.timeout).toBe(timeout));

    test('#04 => defaults the timeout to 1_000', () =>
      expect(createTimeout3({ id: 'default', callback }).timeout()).toBe(1_000));

    describe('#05 => does not compute the duration on creation', () => {
      const compute = vi.fn(() => 100);

      test('#01 => creates the timeout', () => {
        createTimeout3({ id: 'lazy', callback, timeout: compute });
      });

      test('#02 => does not compute the duration', () =>
        expect(compute).not.toHaveBeenCalled());
    });

    test('#06 => defaults pauser to undefined', () =>
      expect(timer.pauser).toBeUndefined());

    test('#07 => starts idle', () => expect(timer.state).toBe('idle'));
    test('#08 => starts unsubscribed', () => expect(timer.subscribed).toBe(false));

    describe('#09 => aliases the factory', () => {
      test('#01 => create', () => expect(create).toBe(createTimeout3));
      test('#02 => createTimeout', () => expect(createTimeout).toBe(createTimeout3));
    });

    describe('#10 => renew carries the current configuration', () => {
      const next = timer.renew({ id: 'renewed' });

      test('#01 => returns a new instance', () => expect(next).not.toBe(timer));
      test('#02 => keeps the renewed id', () => expect(next.id).toBe('renewed'));
      test('#03 => keeps the callback', () => expect(next.callback).toBe(callback));

      test('#04 => keeps the timeout computer', () =>
        expect(next.timeout).toBe(timeout));

      test('#05 => keeps the pauser', () => expect(next.pauser).toBe(timer.pauser));
    });
  });

  describe('#02 => fires once', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const callback = vi.fn();
    const timeout = vi.fn(() => 100);
    const timer = createTimeout3({ id: 'fire', callback, timeout });

    test('#01 => starts', timer.start);
    test('#02 => state is active', () => expect(timer.state).toBe('active'));

    test('#03 => computes the duration on start', () =>
      expect(timeout).toHaveBeenCalledTimes(1));

    test('#04 => advances by 99ms', async () => {
      await vi.advanceTimersByTimeAsync(99);
    });

    test('#05 => does not call the callback before the delay', () =>
      expect(callback).not.toHaveBeenCalled());

    test('#06 => advances by 1ms', async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    test('#07 => calls the callback after the delay', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#08 => returns to idle once fired', () =>
      expect(timer.state).toBe('idle'));

    test('#09 => advances by 1000ms', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });

    test('#10 => does not fire again', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#11 => starts again', timer.start);
    test('#12 => state is active', () => expect(timer.state).toBe('active'));

    test('#13 => recomputes the duration', () =>
      expect(timeout).toHaveBeenCalledTimes(2));

    test('#14 => advances by 100ms', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#15 => calls the callback twice', () =>
      expect(callback).toHaveBeenCalledTimes(2));

    test('#16 => state is idle', () => expect(timer.state).toBe('idle'));
  });

  describe('#03 => pause and resume', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const callback = vi.fn();
    const timeout = vi.fn(() => 100);
    const timer = createTimeout3({ id: 'pause', callback, timeout });

    test('#01 => starts', timer.start);
    test('#02 => state is active', () => expect(timer.state).toBe('active'));

    test('#03 => advances by 40ms', () => {
      vi.advanceTimersByTime(40);
    });

    test('#04 => pauses', timer.pause);
    test('#05 => state is paused', () => expect(timer.state).toBe('paused'));
    test('#06 => pauses again', timer.pause);
    test('#07 => state remains paused', () => expect(timer.state).toBe('paused'));

    test('#08 => advances by 1000ms', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });

    test('#09 => cancels the pending timeout', () =>
      expect(callback).not.toHaveBeenCalled());

    test('#10 => resumes', timer.resume);
    test('#11 => state is active', () => expect(timer.state).toBe('active'));

    test('#12 => does not recompute the duration', () =>
      expect(timeout).toHaveBeenCalledTimes(1));

    test('#13 => advances by 59ms', async () => {
      await vi.advanceTimersByTimeAsync(59);
    });

    test('#14 => does not fire before the remaining delay', () =>
      expect(callback).not.toHaveBeenCalled());

    test('#15 => advances by 1ms', async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    test('#16 => calls the callback after the remaining delay', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#17 => state is idle', () => expect(timer.state).toBe('idle'));
  });

  describe('#04 => clamps the duration to zero', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const callback = vi.fn();
    const timer = createTimeout3({ id: 'clamp', callback, timeout: () => -10 });

    test('#01 => starts', timer.start);
    test('#02 => state is active', () => expect(timer.state).toBe('active'));

    test('#03 => advances by 0ms', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#04 => fires immediately', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#05 => state is idle', () => expect(timer.state).toBe('idle'));
  });

  describe('#05 => subscriptions', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const listener = vi.fn();
    const other = vi.fn();
    const timer = createTimeout3({
      id: 'subscribe',
      callback: () => {},
      timeout: () => 100,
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
      expect(listener).toHaveBeenLastCalledWith('active'));

    test('#06 => advances by 100ms', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#07 => notifies on fire', () =>
      expect(listener).toHaveBeenLastCalledWith('idle'));

    describe('#08 => unsubscribes one listener', () => {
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

    describe('#09 => unsubscribes the last listener', () => {
      let unsubscribe!: () => boolean;

      test('#01 => subscribes the listener', () => {
        unsubscribe = timer.subscribe(listener);
      });

      test('#02 => unsubscribe returns true', () =>
        expect(unsubscribe()).toBe(true));

      test('#03 => is unsubscribed', () => expect(timer.subscribed).toBe(false));
    });

    test('#10 => starts again', timer.start);

    test('#11 => advances by 100ms', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#12 => does not notify after unsubscribe', () =>
      expect(listener).toHaveBeenCalledTimes(2));
  });

  describe('#06 => renew', () => {
    const timeout = () => 100;
    const callback = vi.fn();
    const timer = createTimeout3({ id: 'renew', callback, timeout });

    test('#01 => changes the id', () =>
      expect(timer.renew({ id: 'renew-2' }).id).toBe('renew-2'));

    test('#02 => keeps the id', () =>
      expect(timer.renew({ id: 'renew' }).id).toBe('renew'));

    test('#03 => changes the timeout computer', () => {
      const next = () => 500;
      expect(timer.renew({ id: 'renew', timeout: next }).timeout).toBe(next);
    });

    test('#04 => keeps the timeout computer', () =>
      expect(timer.renew({ id: 'renew' }).timeout).toBe(timeout));

    test('#05 => changes the callback', () => {
      const next = vi.fn();
      expect(timer.renew({ id: 'renew', callback: next }).callback).toBe(next);
    });

    test('#06 => keeps the callback', () =>
      expect(timer.renew({ id: 'renew' }).callback).toBe(callback));

    test('#07 => changes the pauser', () => {
      const pauser = () => false;
      expect(timer.renew({ id: 'renew', pauser }).pauser).toBe(pauser);
    });

    test('#08 => keeps the pauser', () =>
      expect(timer.renew({ id: 'renew' }).pauser).toBeUndefined());
  });

  describe('#07 => dispose', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const callback = vi.fn();
    const timer = createTimeout3({ id: 'dispose', callback, timeout: () => 100 });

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

    describe('#15 => clears a pending timeout', () => {
      const sync = createTimeout3({
        id: 'sync-dispose',
        callback,
        timeout: () => 100,
      });

      test('#01 => starts the sync timer', sync.start);
      test('#02 => disposes synchronously', sync[Symbol.dispose]);
      test('#03 => state is disposed', () => expect(sync.state).toBe('disposed'));

      test('#04 => advances by 1000ms', async () => {
        await vi.advanceTimersByTimeAsync(1_000);
      });

      test('#05 => clears the pending timeout', () =>
        expect(callback).toHaveBeenCalledTimes(1));
    });
  });

  describe('#08 => pause from the callback', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const listener = vi.fn();
    const callback = vi.fn();
    const timer = createTimeout3({
      id: 'pause-callback',
      callback,
      timeout: () => 100,
    });
    callback.mockImplementation(() => timer.pause());
    timer.subscribe(listener);

    test('#01 => starts', timer.start);
    test('#02 => state is active', () => expect(timer.state).toBe('active'));

    test('#03 => advances by 100ms', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#04 => calls the callback once', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#05 => keeps the paused state after the callback', () =>
      expect(timer.state).toBe('paused'));

    test('#06 => notifies the paused state', () =>
      expect(listener).toHaveBeenLastCalledWith('paused'));
  });

  describe('#09 => pauser', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const callback = vi.fn();
    const pauser = vi.fn<TimeoutPauserListener>(({ timeout }) => timeout <= 50);
    const timer = createTimeout3({
      id: 'pauser',
      timeout: () => 50,
      callback,
      pauser,
    });

    test('#01 => starts', timer.start);
    test('#02 => state is idle', () => expect(timer.state).toBe('idle'));

    test('#03 => receives the state and computed duration', () =>
      expect(pauser).toHaveBeenCalledWith({ state: 'idle', timeout: 50 }));

    test('#04 => advances by 1000ms', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });

    test('#05 => does not arm the timeout when paused', () =>
      expect(callback).not.toHaveBeenCalled());

    test('#06 => state stays idle', () => expect(timer.state).toBe('idle'));

    test('#07 => allows the next start', () => {
      pauser.mockReturnValueOnce(false);
    });

    test('#08 => starts again', timer.start);
    test('#09 => state is active', () => expect(timer.state).toBe('active'));

    test('#10 => passes the state and duration', () =>
      expect(pauser).toHaveBeenLastCalledWith({ state: 'idle', timeout: 50 }));

    test('#11 => advances by 50ms', async () => {
      await vi.advanceTimersByTimeAsync(50);
    });

    test('#12 => calls the callback once', () =>
      expect(callback).toHaveBeenCalledTimes(1));

    test('#13 => state is idle', () => expect(timer.state).toBe('idle'));
  });
});
