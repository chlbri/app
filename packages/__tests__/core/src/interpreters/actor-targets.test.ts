import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { describe, expect, test } from 'vite-plus/test';

describe('Child targets', () => {
  test('#01 => a child on-transition applies its target', () => {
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
    service.start();
    expect(service.value).toBe('waiting');

    const childService = service.children[0].service;
    childService.send('PING');
    expect(service.value).toBe('reacted');
  });
});
