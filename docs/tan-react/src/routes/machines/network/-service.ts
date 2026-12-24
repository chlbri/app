import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { NetworkMachine } from '@bemedev/machines/network';

/**
 * Interpreter service type for the {@linkcode NetworkMachine} handshake.
 */
export type NetworkService = SyncInterpreterFrom<typeof NetworkMachine>;

/**
 * Creates a fresh network interpreter seeded in the offline state.
 *
 * @returns A new type {@linkcode NetworkService} with no open socket.
 */
export const createNetworkService = () =>
  interpret(NetworkMachine, {
    context: {
      attempts: 0,
      packets: 0,
      latency: 0,
      message: 'Offline. No socket is open.',
    },
  });
