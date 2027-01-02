import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test } from 'vite-plus/test';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

const has = (collector: Set<string> | undefined, prefix: string) =>
  Array.from(collector ?? []).some(entry => entry.startsWith(prefix));

describe('Error routing', () => {
  describe('#01 => an async guard is an error in strict and a warning in normal mode', () => {
    const make = () =>
      createMachine(
        {
          initial: 'idle',
          states: {
            idle: { on: { GO: { target: '/done', guards: 'asyncGuard' } } },
            done: {},
          },
        },
        { eventsMap: type({ GO: 'never' }) },
      ).provideOptions(() => ({
        guards: { asyncGuard: (() => Promise.reject(new Error('guard'))) as any },
      }));

    const strict = interpret(make());
    const normal = interpret(make(), { mode: 'normal' });

    test('#01 => start strict', strict.start);

    test('#02 => send GO to strict', () => {
      strict.send('GO');
    });

    test('#03 => strict records an error', () =>
      expect(has(strict._errorsCollector, 'Async guards are not supported')).toBe(
        true,
      ));

    test('#04 => strict records no warning', () =>
      expect(strict._warningsCollector?.size ?? 0).toBe(0));

    test('#05 => start normal', normal.start);

    test('#06 => send GO to normal', () => {
      normal.send('GO');
    });

    test('#07 => normal records a warning', () =>
      expect(has(normal._warningsCollector, 'Async guards are not supported')).toBe(
        true,
      ));

    test('#08 => normal records no error', () =>
      expect(normal._errorsCollector?.size ?? 0).toBe(0));
  });

  describe('#02 => an async child factory throws in strict mode', () => {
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

    const service = interpret(machine, { pContext: 0 });

    test('#01 => start throws', () => {
      expect(() => service.start()).toThrow(
        /Async child factories are not supported/,
      );
    });

    test('#02 => the error is recorded', () =>
      expect(
        has(service._errorsCollector, 'Async child factories are not supported'),
      ).toBe(true));
  });

  describe('#03 => a promise settlement failure is an error in strict mode', () => {
    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: {
            actors: { load: { then: { target: '/done', actions: 'boom' } } },
          },
          done: {},
        },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      actions: {
        boom: () => {
          throw new Error('boom');
        },
      },
      actors: { promises: { load: async () => 1 } },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => flush', async () => {
      await flush();
    });

    test('#03 => the settlement failure is recorded', () =>
      expect(
        has(service._errorsCollector, 'Promise (load) settlement failed:'),
      ).toBe(true));

    test('#04 => no warning is recorded', () =>
      expect(service._warningsCollector?.size ?? 0).toBe(0));

    test('#05 => value is loading', () => expect(service.value).toBe('loading'));
  });

  describe('#04 => a promise finally failure is an error in strict mode', () => {
    const machine = createMachine(
      {
        initial: 'loading',
        states: {
          loading: { actors: { load: { then: '/done', finally: 'boomFinally' } } },
          done: {},
        },
      },
      { actorsMap: type({ promises: { load: { then: 'number' } } }) },
    ).provideOptions(() => ({
      actions: {
        boomFinally: () => {
          throw new Error('finally');
        },
      },
      actors: { promises: { load: async () => 1 } },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => flush', async () => {
      await flush();
    });

    test('#03 => the finally failure is recorded', () =>
      expect(has(service._errorsCollector, 'Promise (load) finally failed:')).toBe(
        true,
      ));

    test('#04 => no warning is recorded', () =>
      expect(service._warningsCollector?.size ?? 0).toBe(0));

    test('#05 => value is done', () => expect(service.value).toBe('done'));
  });
});
