import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * ATM contract: authorisation is a gate, and money is context.
 */
export default createContract(
  'atm',
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['waiting'],
        on: { INSERT_CARD: { target: '/authenticating', actions: 'welcome' } },
      },
      authenticating: {
        tags: ['busy', 'secure'],
        on: {
          PIN: [
            { guards: 'pinOk', target: '/menu', actions: 'acceptPin' },
            { guards: 'willLock', target: '/locked', actions: 'lockCard' },
            { target: '/authenticating', actions: 'rejectPin' },
          ],
          CANCEL: { target: '/idle', actions: 'eject' },
        },
      },
      menu: {
        tags: ['ready', 'secure'],
        on: {
          WITHDRAW: [
            {
              guards: 'canWithdraw',
              target: '/dispensing',
              actions: 'stageWithdrawal',
            },
            { target: '/menu', actions: 'insufficient' },
          ],
          DEPOSIT: { actions: ['depositBalance', 'depositMessage'] },
          EJECT: { target: '/idle', actions: 'eject' },
        },
      },
      dispensing: {
        tags: ['busy', 'secure'],
        after: { DISPENSE: { target: '/menu', actions: 'dispense' } },
      },
      locked: {
        tags: ['failed', 'secure'],
        on: {
          EJECT: { target: '/idle', actions: 'eject' },
          RESET: { target: '/idle', actions: 'reset' },
        },
      },
    },
  },
  {
    context,
    eventsMap: type({
      INSERT_CARD: 'never',
      PIN: 'number',
      WITHDRAW: 'number',
      DEPOSIT: 'number',
      CANCEL: 'never',
      EJECT: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
);
