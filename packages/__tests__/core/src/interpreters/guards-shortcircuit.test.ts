import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test, vi } from 'vite-plus/test';

describe('Guard short-circuit', () => {
  test('#01 => guards stop evaluating after the first false', () => {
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
    service.start();
    service.send('GO');

    expect(service.value).toBe('idle');
    expect(second).not.toHaveBeenCalled();
  });

  test('#02 => a missing guard evaluates to false in normal mode with a warning', () => {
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
    service.start();
    service.send('GO');

    expect(service.value).toBe('idle');
    expect(Array.from(service._warningsCollector ?? [])).toContain(
      'Predicate (missing) is not defined',
    );
  });

  test('#03 => a missing guard evaluates to false in strict mode with an error', () => {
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
    service.start();
    service.send('GO');

    expect(service.value).toBe('idle');
    expect(Array.from(service._errorsCollector ?? [])).toContain(
      'Predicate (missing) is not defined',
    );
  });
});
