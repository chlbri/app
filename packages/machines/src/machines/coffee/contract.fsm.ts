import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Coffee contract: a recipe is a nested journey.
 */
export default createContract(
  'coffee',
  {
    initial: 'ready',
    states: {
      off: { tags: ['off'], on: { POWER: '/ready' } },
      ready: {
        tags: ['ready'],
        on: {
          POWER: '/off',
          ESPRESSO: [
            { guards: 'canBrew', target: '/brewing', actions: 'espresso' },
            { target: '/maintenance', actions: 'needStock' },
          ],
          LATTE: [
            { guards: 'canBrew', target: '/brewing', actions: 'latte' },
            { target: '/maintenance', actions: 'needStock' },
          ],
          CLEAN: '/cleaning',
          RESTOCK: { actions: 'restock' },
          DRINK: [{ guards: 'cupFull', target: '/drinking', actions: 'drink' }],
        },
      },
      drinking: {
        tags: ['busy', 'drinking'],
        after: { RETURN: { target: '/ready', actions: 'returnCup' } },
        on: { POWER: { target: '/off', actions: 'returnCup' } },
      },
      brewing: {
        tags: ['busy'],
        initial: 'grinding',
        on: {
          CANCEL: { target: '/ready', actions: ['discard', 'shakeCup'] },
          POWER: { target: '/off', actions: 'discard' },
        },
        states: {
          grinding: { after: { GRIND: '/brewing/extracting' } },
          extracting: { after: { EXTRACT: '/brewing/pouring' } },
          pouring: { after: { POUR: { target: '/ready', actions: 'finish' } } },
        },
      },
      cleaning: {
        tags: ['busy', 'maintenance'],
        after: { WASH: { target: '/ready', actions: 'cleaned' } },
        on: { CANCEL: '/ready' },
      },
      maintenance: {
        tags: ['maintenance', 'failed'],
        on: { RESTOCK: { target: '/ready', actions: 'restock' }, POWER: '/off' },
      },
    },
  },
  {
    context,
    eventsMap: type({
      POWER: 'never',
      ESPRESSO: 'never',
      LATTE: 'never',
      CLEAN: 'never',
      CANCEL: 'never',
      RESTOCK: 'never',
      DRINK: 'never',
    }),
    sync: true,
  },
);
