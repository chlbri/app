import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { networkMachine } from './-machine';

/**
 * Interpreter service type for the {@linkcode networkMachine} handshake.
 */
export type NetworkService = SyncInterpreterFrom<typeof networkMachine>;

/**
 * Creates a fresh network interpreter seeded in the offline state.
 *
 * @returns A new type {@linkcode NetworkService} with no open socket.
 */
export const createNetworkService = () =>
  interpret(networkMachine, {
    context: {
      attempts: 0,
      packets: 0,
      latency: 0,
      message: 'Offline. No socket is open.',
    },
  });
