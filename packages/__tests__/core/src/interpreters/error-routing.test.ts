import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test } from 'vite-plus/test';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

const has = (collector: Set<string> | undefined, prefix: string) =>
  Array.from(collector ?? []).some(entry => entry.startsWith(prefix));

describe('Error routing', () => {
  test('#01 => an async guard is an error in strict and a warning in normal mode', () => {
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
    strict.start();
    strict.send('GO');
    expect(has(strict._errorsCollector, 'Async guards are not supported')).toBe(
      true,
    );
    expect(strict._warningsCollector?.size ?? 0).toBe(0);

    const normal = interpret(make(), { mode: 'normal' });
    normal.start();
    normal.send('GO');
    expect(has(normal._warningsCollector, 'Async guards are not supported')).toBe(
      true,
    );
    expect(normal._errorsCollector?.size ?? 0).toBe(0);
  });

  test('#02 => an async child factory throws in strict mode', () => {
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
    expect(() => service.start()).toThrow(/Async child factories are not supported/);
    expect(
      has(service._errorsCollector, 'Async child factories are not supported'),
    ).toBe(true);
  });

  test('#03 => a promise settlement failure is an error in strict mode', async () => {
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
    service.start();
    await flush();

    expect(has(service._errorsCollector, 'Promise (load) settlement failed:')).toBe(
      true,
    );
    expect(service._warningsCollector?.size ?? 0).toBe(0);
    expect(service.value).toBe('loading');
  });

  test('#04 => a promise finally failure is an error in strict mode', async () => {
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
    service.start();
    await flush();

    expect(has(service._errorsCollector, 'Promise (load) finally failed:')).toBe(
      true,
    );
    expect(service._warningsCollector?.size ?? 0).toBe(0);
    expect(service.value).toBe('done');
  });
});
