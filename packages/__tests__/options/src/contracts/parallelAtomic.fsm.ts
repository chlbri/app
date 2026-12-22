import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';

/**
 * Sync parallel machine with an atomic region.
 *
 * Exercises a parallel node containing a direct atomic state alongside a
 * compound region.
 */
export default createContract(
  'parallelAtomic',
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
    sync: true,
  },
);
