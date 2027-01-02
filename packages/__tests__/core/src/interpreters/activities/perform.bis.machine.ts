import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export default createMachine(
  'src/__tests__/interpreters/activities/perform.bis.machine',
  {
    entry: 'init',
    initial: 'idle',
    states: {
      idle: {
        on: {
          DECREMENT: { actions: 'dec' },
          INCREMENT: { actions: 'inc' },
          REDECREMENT: { actions: 'sendDec' },
          NEXT: '/next',
        },
      },
      next: {
        on: {
          NEXT: '/idle',
          'INCREMENT.FORCE': { actions: 'forceSendInc' },
          REDECREMENT: { actions: 'sendDec' },
        },
      },
    },
  },
  {
    context: type(({ partial, union }) =>
      union(partial({ iterator: 'number' }), 'undefined'),
    ),
  },
).describe({ actions: { inc: ['increment the context.iterator'] } });
