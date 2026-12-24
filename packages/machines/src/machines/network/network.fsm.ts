import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Network state machine built on the network contract.
 */
export const NetworkMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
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
  }),
);
