import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { rocketMachine } from './-machine';

export type RocketService = SyncInterpreterFrom<typeof rocketMachine>;

export const createRocketService = () =>
  interpret(rocketMachine, {
    context: {
      countdown: 0,
      fuel: 100,
      messages: 0,
      message: 'Vehicle in the hangar. Begin preflight.',
    },
  });
