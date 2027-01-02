import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test } from 'vite-plus/test';

describe('eventsList', () => {
  test('#01 => repeated event names are deduplicated preserving order', () => {
    const machine = createMachine(
      {
        initial: 'a',
        states: { a: { on: { GO: '/b' } }, b: { on: { GO: '/a', BACK: '/a' } } },
      },
      { eventsMap: type({ GO: 'never', BACK: 'never' }) },
    );

    const service = interpret(machine);
    expect(service.eventsList).toStrictEqual(['GO', 'BACK']);
  });

  test('#02 => actor-derived events are included once', () => {
    const machine = createMachine(
      {
        initial: 'idle',
        states: {
          idle: {
            actors: {
              load: { then: '/done' },
              stream: { next: '/done' },
              child: { on: { PING: '/done' } },
            },
          },
          done: {},
        },
      },
      {
        actorsMap: type({
          promises: { load: { then: 'number' } },
          emitters: { stream: { next: 'number', error: 'string' } },
          children: { child: { PING: 'never' } },
        }),
      },
    );

    const service = interpret(machine);
    expect(service.eventsList).toStrictEqual([
      'load::then',
      'load::catch',
      'stream::next',
      'stream::error',
      'child::on::PING',
    ]);
  });
});
