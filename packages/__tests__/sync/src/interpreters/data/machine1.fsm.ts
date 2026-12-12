import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

import { DELAY } from './constants';

// #region machine1
export let machine1: any = createMachine(
  {
    initial: 'idle',
    states: {
      idle: { activities: { DELAY: 'inc' }, on: { NEXT: { target: '/final' } } },

      final: {},
    },
  },
  {
    context: type({ iterator: 'number' }),

    eventsMap: type({ NEXT: 'never' }),
    sync: true,
  },
);

machine1 = machine1.provideOptions(({ assign }: any) => ({
  actions: { inc: assign('iterator', ({ context }: any) => context.iterator + 1) },

  delays: { DELAY },
}));

export type Machine1 = typeof machine1;
// #endregion
