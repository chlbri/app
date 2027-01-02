import { createMachine, interpret } from '@bemedev/app';
import type { EmitterObserver, Pausable } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test } from 'vite-plus/test';

describe('Emitter targets', () => {
  let observer: EmitterObserver<any> | undefined;

  const pausable: Pausable = {
    subscribe: obs => {
      observer = obs;
    },
    start: () => {},
    stop: () => {},
    pause: () => {},
    resume: () => {},
  };

  const machine = createMachine(
    {
      initial: 'idle',
      actors: { stream: { next: '/active', error: '/failed' } },
      states: { idle: {}, active: {}, failed: {} },
    },
    {
      actorsMap: type({ emitters: { stream: { next: 'number', error: 'string' } } }),
    },
  ).provideOptions(() => ({ actors: { emitters: { stream: () => pausable } } }));

  const service = interpret(machine);

  test('#01 => start', service.start);
  test('#02 => value is "idle"', () => expect(service.value).toBe('idle'));

  test('#03 => emit next', () => {
    observer!.next(1);
  });

  test('#04 => value is "active"', () => expect(service.value).toBe('active'));

  test('#05 => emit error', () => {
    observer!.error('boom');
  });

  test('#06 => value is "failed"', () => expect(service.value).toBe('failed'));
});
