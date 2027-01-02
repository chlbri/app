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

  test('#01 => start', service.start);
  test('#02 => starts idle', () => expect(service.state.value).toBe('idle'));

  test('#03 => send NEXT', () => {
    service.send('NEXT');
  });

  test('#04 => entering parallel keeps the atomic region active', () => {
    expect(service.state.value).toStrictEqual({
      parallel: { atomic: {}, compound: 'idle' },
    });
  });

  test('#05 => send ADVANCE', () => {
    service.send('ADVANCE');
  });

  test('#06 => transitioning another region preserves the atomic region', () => {
    expect(service.state.value).toStrictEqual({
      parallel: { atomic: {}, compound: 'advanced' },
    });
  });

  test('#07 => possibleEvents contains INC', () => {
    expect(service.possibleEvents).toContain('INC');
  });

  test('#08 => send INC', () => {
    service.send('INC');
  });

  test('#09 => count is 1', () => expect(service.select('count')).toBe(1));
});
