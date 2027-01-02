import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test } from 'vite-plus/test';

describe('Child targets', () => {
  const child = createMachine(
    { initial: 'idle', states: { idle: { on: { PING: '/pong' } }, pong: {} } },
    { eventsMap: type({ PING: 'never' }) },
  );

  const parent = createMachine(
    {
      initial: 'waiting',
      states: {
        waiting: { actors: { child: { on: { PING: '/reacted' } } } },
        reacted: {},
      },
    },
    { actorsMap: type({ children: { child: { PING: 'never' } } }) },
  ).provideOptions(() => ({
    actors: { children: { child: () => interpret(child) } },
  }));

  const service = interpret(parent);

  test('#01 => start', service.start);
  test('#02 => value is "waiting"', () => expect(service.value).toBe('waiting'));

  test('#03 => send PING on the child service', () => {
    service.children[0].service.send('PING');
  });

  test('#04 => value is "reacted"', () => expect(service.value).toBe('reacted'));
});
