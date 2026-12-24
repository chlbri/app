import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Network contract: a handshake is a race between an event and a timeout.
 */
export default createContract(
  'network',
  {
    initial: 'offline',
    states: {
      offline: {
        tags: ['down'],
        on: { CONNECT: { target: '/connecting', actions: 'begin' } },
      },
      connecting: {
        tags: ['busy'],
        after: { TIMEOUT: { target: '/error', actions: 'timeout' } },
        on: {
          SUCCESS: { target: '/online', actions: 'online' },
          TIMEOUT: { target: '/error', actions: 'timeout' },
        },
      },
      online: {
        tags: ['up'],
        on: {
          PING: { actions: ['ping', 'receipt'] },
          DISCONNECT: { target: '/offline', actions: 'disconnect' },
        },
      },
      error: {
        tags: ['down', 'failed'],
        on: {
          RETRY: [
            { guards: 'canRetry', target: '/connecting', actions: 'retry' },
            { actions: 'exhausted' },
          ],
          CONNECT: { target: '/connecting', actions: 'begin' },
        },
      },
    },
  },
  {
    context,
    eventsMap: type({
      CONNECT: 'never',
      SUCCESS: 'never',
      TIMEOUT: 'never',
      RETRY: 'never',
      DISCONNECT: 'never',
      PING: 'never',
    }),
    sync: true,
  },
);
