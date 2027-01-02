import { createMachine, interpret } from '@bemedev/app';
import type { EmitterObserver, Pausable } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test } from 'vite-plus/test';

describe('Emitter targets', () => {
  test('#01 => next and error transitions apply their targets', () => {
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
        actorsMap: type({
          emitters: { stream: { next: 'number', error: 'string' } },
        }),
      },
    ).provideOptions(() => ({ actors: { emitters: { stream: () => pausable } } }));

    const service = interpret(machine);
    service.start();
    expect(service.value).toBe('idle');

    observer!.next(1);
    expect(service.value).toBe('active');

    observer!.error('boom');
    expect(service.value).toBe('failed');
  });
});
