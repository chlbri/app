import { createTimeout, createTimeout3 } from './index';
import { create } from './timeout';

describe('TESTS', () => {
  describe('#01 => Timeout3 configuration', () => {
    const callback = vi.fn();
    const timer = createTimeout3({ id: 'config', callback, timeout: 100 });

    test('#01 => exposes the id', () => expect(timer.id).toBe('config'));

    test('#02 => exposes the callback', () => expect(timer.callback).toBe(callback));

    test('#03 => exposes the timeout duration', () =>
      expect(timer.timeout).toBe(100));

    test('#04 => defaults the timeout to 1_000', () =>
      expect(createTimeout3({ id: 'default', callback }).timeout).toBe(1_000));

    test('#05 => clamps the timeout to zero', () =>
      expect(createTimeout3({ id: 'clamp', callback, timeout: -10 }).timeout).toBe(
        0,
      ));

    test('#06 => starts idle', () => expect(timer.state).toBe('idle'));

    test('#07 => starts unsubscribed', () => expect(timer.subscribed).toBe(false));

    test('#08 => aliases the factory', () => {
      expect(create).toBe(createTimeout3);
      expect(createTimeout).toBe(createTimeout3);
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
    const timer = createTimeout3({ id: 'fire', callback, timeout: 100 });

    test('#01 => starts active', () => expect(timer.start()).toBe('active'));

    test('#02 => does not call the callback before the delay', async () => {
      await vi.advanceTimersByTimeAsync(99);
      expect(callback).not.toHaveBeenCalled();
    });

    test('#03 => calls the callback after the delay', async () => {
      await vi.advanceTimersByTimeAsync(1);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    test('#04 => returns to idle once fired', () =>
      expect(timer.state).toBe('idle'));

    test('#05 => does not fire again', async () => {
      await vi.advanceTimersByTimeAsync(1_000);
      expect(callback).toHaveBeenCalledTimes(1);
    });

    test('#06 => can be started again', async () => {
      expect(timer.start()).toBe('active');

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
    const timer = createTimeout3({ id: 'pause', callback, timeout: 100 });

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

    test('#05 => resumes', () => expect(timer.resume()).toBe('active'));

    test('#06 => waits for the remaining delay', async () => {
      await vi.advanceTimersByTimeAsync(59);
      expect(callback).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(1);
      expect(callback).toHaveBeenCalledTimes(1);
      expect(timer.state).toBe('idle');
    });
  });

  describe('#04 => subscriptions', () => {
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
      timeout: 100,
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

  describe('#05 => renew', () => {
    const callback = vi.fn();
    const timer = createTimeout3({ id: 'renew', callback, timeout: 100 });

    test('#01 => changes the id', () =>
      expect(timer.renew({ id: 'renew-2' }).id).toBe('renew-2'));

    test('#02 => keeps the id', () =>
      expect(timer.renew({ id: 'renew' }).id).toBe('renew'));

    test('#03 => changes the timeout', () =>
      expect(timer.renew({ id: 'renew', timeout: 500 }).timeout).toBe(500));

    test('#04 => keeps the timeout', () =>
      expect(timer.renew({ id: 'renew' }).timeout).toBe(100));

    test('#05 => changes the callback', () => {
      const next = vi.fn();
      expect(timer.renew({ id: 'renew', callback: next }).callback).toBe(next);
    });

    test('#06 => keeps the callback', () =>
      expect(timer.renew({ id: 'renew' }).callback).toBe(callback));
  });

  describe('#06 => dispose', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const callback = vi.fn();
    const timer = createTimeout3({ id: 'dispose', callback, timeout: 100 });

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
      const sync = createTimeout3({ id: 'sync-dispose', callback, timeout: 100 });

      sync.start();
      sync[Symbol.dispose]();
      expect(sync.state).toBe('disposed');

      await vi.advanceTimersByTimeAsync(1_000);
      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  describe('#07 => pause from the callback', () => {
    beforeAll(() => {
      vi.useFakeTimers();
    });

    afterAll(() => {
      vi.useRealTimers();
    });

    const listener = vi.fn();
    const callback = vi.fn();
    const timer = createTimeout3({ id: 'pause-callback', callback, timeout: 100 });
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
});
