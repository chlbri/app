import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Auth contract: the network is an event source, not a flag.
 */
export default createContract(
  'auth',
  {
    initial: 'signedOut',
    states: {
      signedOut: {
        tags: ['anonymous'],
        on: { LOGIN: { target: '/signingIn', actions: 'setEmail' } },
      },
      signingIn: {
        tags: ['busy', 'anonymous'],
        on: {
          SUCCESS: { target: '/signedIn', actions: 'welcome' },
          FAILURE: { target: '/error', actions: 'fail' },
          CANCEL: { target: '/signedOut', actions: 'cancel' },
        },
      },
      signedIn: {
        tags: ['authenticated'],
        on: { LOGOUT: { target: '/signedOut', actions: 'reset' } },
      },
      error: {
        tags: ['failed', 'anonymous'],
        on: {
          RETRY: [
            { guards: 'canRetry', target: '/signingIn', actions: 'retry' },
            { actions: 'exhausted' },
          ],
          CANCEL: { target: '/signedOut', actions: 'reset' },
        },
      },
    },
  },
  {
    context,
    eventsMap: type({
      LOGIN: 'string',
      SUCCESS: 'never',
      FAILURE: 'never',
      RETRY: 'never',
      CANCEL: 'never',
      LOGOUT: 'never',
    }),
    sync: true,
  },
);
