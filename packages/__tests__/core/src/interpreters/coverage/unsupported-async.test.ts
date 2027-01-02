import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test } from 'vite-plus/test';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

describe('Coverage => Unsupported async values', () => {
  describe('#01 => an action returning a promise', () => {
    const machine = createMachine(
      { initial: 'idle', states: { idle: { entry: 'asyncAction' } } },
      {},
    ).provideOptions(() => ({
      actions: { asyncAction: (() => Promise.reject(new Error('action'))) as any },
    }));

    const service = interpret(machine, { mode: 'normal' });

    test('#01 => start leaves the service in its initial state', () => {
      service.start();
      expect(service.value).toBe('idle');
    });

    test('#02 => a warning is collected', () => {
      expect(Array.from(service._warningsCollector ?? [])).toContain(
        'Async actions are not supported; use a promise actor',
      );
    });

    test('#03 => the rejected promise is swallowed', async () => {
      await flush();
      expect(service.value).toBe('idle');
    });
  });

  describe('#02 => a guard returning a promise', () => {
    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: { target: 'other', guards: 'asyncGuard' } } },
          other: {},
        },
      },
      { eventsMap: type({ GO: 'never' }) },
    ).provideOptions(() => ({
      guards: { asyncGuard: (() => Promise.reject(new Error('guard'))) as any },
    }));

    const service = interpret(machine, { mode: 'normal' });

    test('#01 => the transition is not taken', () => {
      service.start();
      service.send('GO');
      expect(service.value).toBe('idle');
    });

    test('#02 => a warning is collected', () => {
      expect(Array.from(service._warningsCollector ?? [])).toContain(
        'Async guards are not supported; use a promise actor',
      );
    });

    test('#03 => the rejected promise is swallowed', async () => {
      await flush();
      expect(service.value).toBe('idle');
    });
  });

  describe('#03 => a child factory returning a promise', () => {
    const machine = createMachine(
      {
        initial: 'idle',
        states: { idle: { actors: { child: { contexts: { '.': '.' } } } } },
      },
      { pContext: type('number') },
    ).provideOptions(() => ({
      actors: {
        children: { child: (() => Promise.reject(new Error('child'))) as any },
      },
    }));

    const service = interpret(machine, { mode: 'normal', pContext: 0 });

    test('#01 => start leaves the service in its initial state', () => {
      service.start();
      expect(service.value).toBe('idle');
    });

    test('#02 => a warning is collected', () => {
      expect(Array.from(service._warningsCollector ?? [])).toContain(
        'Async child factories are not supported; use a promise actor',
      );
    });

    test('#03 => the rejected promise is swallowed', async () => {
      await flush();
      expect(service.value).toBe('idle');
    });
  });

  describe('#04 => an action returning undefined', () => {
    const machine = createMachine(
      { initial: 'idle', states: { idle: { entry: 'silent' } } },
      {},
    ).provideOptions(() => ({ actions: { silent: (() => {}) as any } }));

    const service = interpret(machine);

    test('#01 => start keeps the service in its initial state', () => {
      service.start();
      expect(service.value).toBe('idle');
    });

    test('#02 => no warning is collected', () => {
      expect(service._warningsCollector?.size).toBe(0);
    });
  });
});
