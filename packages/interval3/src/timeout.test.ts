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

    test('#05 => does not compute the duration on creation', () => {
      const compute = vi.fn(() => 100);
      createTimeout3({ id: 'lazy', callback, timeout: compute });
      expect(compute).not.toHaveBeenCalled();
    });

    test('#06 => defaults pauser to undefined', () =>
      expect(timer.pauser).toBeUndefined());

    test('#07 => starts idle', () => expect(timer.state).toBe('idle'));

    test('#08 => starts unsubscribed', () => expect(timer.subscribed).toBe(false));

    test('#09 => aliases the factory', () => {
      expect(create).toBe(createTimeout3);
      expect(createTimeout).toBe(createTimeout3);
    });

    test('#10 => renew carries the current configuration', () => {
      const next = timer.renew({ id: 'renewed' });

      expect(next).not.toBe(timer);
      expect(next.id).toBe('renewed');
      expect(next.callback).toBe(callback);
      expect(next.timeout).toBe(timeout);
      expect(next.pauser).toBe(timer.pauser);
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

    test('#01 => starts active', () => expect(timer.start()).toBe('active'));

    test('#02 => computes the duration on start', () =>
      expect(timeout).toHaveBeenCalledTimes(1));

    test('#03 => does not call the callback before the delay', async () => {
      await vi.advanceTimersByTimeAsync(99);
      expect(callback).not.toHaveBeenCalled();
    });

    test('#04 => calls the callback after the delay', async () => {
      await vi.advanceTimersByTimeAsync(1);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    test('#05 => returns to idle once fired', () =>
      expect(timer.state).toBe('idle'));

    test('#06 => does not fire again', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    test('#07 => can be started again and recomputes the duration', async () => {
      expect(timer.start()).toBe('active');
      expect(timeout).toHaveBeenCalledTimes(2);

      await vi.advanceTimersByTimeAsync(100);
      expect(callback).toHaveBeenCalledTimes(2);
      expect(timer.state).toBe('idle');
    });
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

    test('#01 => starts active', () => expect(timer.start()).toBe('active'));

    test('#02 => pauses', () => {
      vi.advanceTimersByTime(40);
      expect(timer.pause()).toBe('paused');
    });

    test('#03 => pause is idempotent', () => expect(timer.pause()).toBe('paused'));

    test('#04 => cancels the pending timeout', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
      expect(callback).not.toHaveBeenCalled();
    });

    test('#05 => resumes without recomputing the duration', () => {
      expect(timer.resume()).toBe('active');
      expect(timeout).toHaveBeenCalledTimes(1);
    });

    test('#06 => waits for the remaining delay', async () => {
      await vi.advanceTimersByTimeAsync(59);
      expect(callback).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1);
      expect(callback).toHaveBeenCalledTimes(1);
      expect(timer.state).toBe('idle');
    });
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

    test('#01 => starts active', () => expect(timer.start()).toBe('active'));

    test('#02 => fires immediately', async () => {
      await vi.advanceTimersByTimeAsync(0);
      expect(callback).toHaveBeenCalledTimes(1);
      expect(timer.state).toBe('idle');
    });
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

    test('#01 => subscription is flagged', () => {
      timer.subscribe(listener);
      expect(timer.subscribed).toBe(true);
    });

    test('#02 => does not notify on subscription', () =>
      expect(listener).not.toHaveBeenCalled());

    test('#03 => notifies on start', () => {
      timer.start();
      expect(listener).toHaveBeenLastCalledWith('active');
    });

    test('#04 => notifies on fire', async () => {
      await vi.advanceTimersByTimeAsync(100);
      expect(listener).toHaveBeenLastCalledWith('idle');
    });

    test('#05 => unsubscribes one listener', () => {
      const unsubscribe = timer.subscribe(other);
      expect(unsubscribe()).toBe(true);
      expect(timer.subscribed).toBe(true);
      expect(other).not.toHaveBeenCalled();
    });

    test('#06 => unsubscribes the last listener', () => {
      const unsubscribe = timer.subscribe(listener);
      expect(unsubscribe()).toBe(true);
      expect(timer.subscribed).toBe(false);
    });

    test('#07 => does not notify after unsubscribe', async () => {
      timer.start();
      await vi.advanceTimersByTimeAsync(100);
      expect(listener).toHaveBeenCalledTimes(2);
    });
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

    test('#01 => starts and fires', async () => {
      timer.start();
      await vi.advanceTimersByTimeAsync(100);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    test('#02 => disposes asynchronously', async () => {
      await timer[Symbol.asyncDispose]();
      expect(timer.state).toBe('disposed');
      expect(timer.subscribed).toBe(false);
    });

    test('#03 => does not restart', async () => {
      expect(timer.start()).toBe('disposed');
      expect(timer.pause()).toBe('disposed');
      expect(timer.resume()).toBe('disposed');

      await vi.advanceTimersByTimeAsync(1_000);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    test('#04 => clears a pending timeout', async () => {
      const sync = createTimeout3({
        id: 'sync-dispose',
        callback,
        timeout: () => 100,
      });

      sync.start();
      sync[Symbol.dispose]();
      expect(sync.state).toBe('disposed');

      await vi.advanceTimersByTimeAsync(1_000);
      expect(callback).toHaveBeenCalledTimes(1);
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

    test('#01 => starts', () => expect(timer.start()).toBe('active'));

    test('#02 => keeps the paused state after the callback', async () => {
      await vi.advanceTimersByTimeAsync(100);
      expect(callback).toHaveBeenCalledTimes(1);
      expect(timer.state).toBe('paused');
      expect(listener).toHaveBeenLastCalledWith('paused');
    });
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

    test('#01 => pauses before arming', () => expect(timer.start()).toBe('idle'));

    test('#02 => receives the state and computed duration', () =>
      expect(pauser).toHaveBeenCalledWith({ state: 'idle', timeout: 50 }));

    test('#03 => does not arm the timeout when paused', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
      expect(callback).not.toHaveBeenCalled();
      expect(timer.state).toBe('idle');
    });

    test('#04 => starts once the pauser allows it', async () => {
      pauser.mockReturnValueOnce(false);

      expect(timer.start()).toBe('active');
      expect(pauser).toHaveBeenLastCalledWith({ state: 'idle', timeout: 50 });

      await vi.advanceTimersByTimeAsync(50);
      expect(callback).toHaveBeenCalledTimes(1);
      expect(timer.state).toBe('idle');
    });
  });
});
