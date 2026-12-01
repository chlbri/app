import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A network connection.
 *
 * The philosophy of this machine: **a handshake is a race between an event
 * and a timeout**. `connecting` succeeds on `SUCCESS` or fails on the
 * `after TIMEOUT` transition; whichever comes first wins, and leaving the
 * state cancels the loser.
 */
export const networkMachine = createMachine(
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
    context: type({
      attempts: 'number',
      packets: 'number',
      latency: 'number',
      message: 'string',
    }),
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
).provideOptions(({ assign }) => ({
  actions: {
    begin: assign(({ context }) => ({
      ...context,
      attempts: context.attempts + 1,
      message: 'Opening a socket. Waiting for the handshake…',
    })),
    online: assign(({ context }) => ({
      ...context,
      attempts: 0,
      latency: 42,
      message: 'Handshake complete. The uplink is stable.',
    })),
    timeout: assign('message', () => 'No answer before the deadline. Link down.'),
    retry: assign(({ context }) => ({
      ...context,
      attempts: context.attempts + 1,
      message: `Retry ${context.attempts + 1} of 3…`,
    })),
    exhausted: assign(
      'message',
      () => 'Retry budget exhausted. Reconnect manually.',
    ),
    ping: assign('packets', ({ context }) => context.packets + 1),
    receipt: assign('message', () => 'Echo received in 42 ms. Link healthy.'),
    disconnect: assign(({ context }) => ({
      ...context,
      latency: 0,
      message: 'Socket closed by the client. Back to offline.',
    })),
  },
  guards: { canRetry: ({ context }) => context.attempts < 3 },
  delays: { TIMEOUT: 2_800 },
}));
