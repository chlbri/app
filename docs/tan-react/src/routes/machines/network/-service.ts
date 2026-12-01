import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { networkMachine } from './-machine';

export type NetworkService = SyncInterpreterFrom<typeof networkMachine>;

export const createNetworkService = () =>
  interpret(networkMachine, {
    context: {
      attempts: 0,
      packets: 0,
      latency: 0,
      message: 'Offline. No socket is open.',
    },
  });
