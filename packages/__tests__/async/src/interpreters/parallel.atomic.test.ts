import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

describe('parallel with an atomic region', () => {
  const machine = createMachine(
    {
      initial: 'idle',
      states: {
        idle: { on: { NEXT: '/parallel' } },
        parallel: {
          type: 'parallel',
          states: {
            atomic: { on: { INC: { actions: 'increment' } } },
            compound: {
              initial: 'idle',
              states: {
                idle: { on: { ADVANCE: '/parallel/compound/advanced' } },
                advanced: {},
              },
            },
          },
        },
      },
    },
    {
      context: type({ count: 'number' }),
      eventsMap: type({ NEXT: 'never', ADVANCE: 'never', INC: 'never' }),
    },
  ).provideOptions(({ assign }) => ({
    actions: { increment: assign('count', ({ context }) => context.count + 1) },
  }));

  const service = interpret(machine, { context: { count: 0 } });

  test('#01 => starts idle', async () => {
    service.start();
    expect(service.state.value).toBe('idle');
  });

  test('#02 => entering parallel keeps the atomic region active', async () => {
    await service.send('NEXT');
    expect(service.state.value).toStrictEqual({
      parallel: { atomic: {}, compound: 'idle' },
    });
  });

  test('#03 => transitioning another region preserves the atomic region', async () => {
    await service.send('ADVANCE');
    expect(service.state.value).toStrictEqual({
      parallel: { atomic: {}, compound: 'advanced' },
    });
    expect(service.possibleEvents).toContain('INC');
  });

  test('#04 => event handled only by the atomic region still fires', async () => {
    await service.send('INC');
    expect(service.select('count')).toBe(1);
  });
});
