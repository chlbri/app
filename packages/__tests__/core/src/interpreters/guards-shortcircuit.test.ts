import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test, vi } from 'vite-plus/test';

describe('Guard short-circuit', () => {
  describe('#01 => guards stop evaluating after the first false', () => {
    const second = vi.fn(() => true);

    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: {
            on: { GO: { target: '/done', guards: ['first', 'second'] as const } },
          },
          done: {},
        },
      },
      { eventsMap: type({ GO: 'never' }) },
    ).provideOptions(() => ({ guards: { first: () => false, second } }));

    const service = interpret(machine);

    test('#01 => starts the service', service.start);
    test('#02 => sends GO', () => service.send('GO'));
    test('#03 => value is idle', () => expect(service.value).toBe('idle'));
    test('#04 => second is not called', () => expect(second).not.toHaveBeenCalled());
  });

  describe('#02 => a missing guard evaluates to false in normal mode with a warning', () => {
    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: { target: '/done', guards: 'missing' } } },
          done: {},
        },
      },
      { eventsMap: type({ GO: 'never' }) },
    );

    const service = interpret(machine, { mode: 'normal' });

    test('#01 => starts the service', service.start);
    test('#02 => sends GO', () => service.send('GO'));
    test('#03 => value is idle', () => expect(service.value).toBe('idle'));

    test('#04 => warnings contain the missing predicate', () => {
      expect(Array.from(service._warningsCollector ?? [])).toContain(
        'Predicate (missing) is not defined',
      );
    });
  });

  describe('#03 => a missing guard evaluates to false in strict mode with an error', () => {
    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { on: { GO: { target: '/done', guards: 'missing' } } },
          done: {},
        },
      },
      { eventsMap: type({ GO: 'never' }) },
    );

    const service = interpret(machine);

    test('#01 => starts the service', service.start);
    test('#02 => sends GO', () => service.send('GO'));
    test('#03 => value is idle', () => expect(service.value).toBe('idle'));

    test('#04 => errors contain the missing predicate', () => {
      expect(Array.from(service._errorsCollector ?? [])).toContain(
        'Predicate (missing) is not defined',
      );
    });
  });
});
