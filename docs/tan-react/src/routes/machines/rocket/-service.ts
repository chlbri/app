import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { rocketMachine } from './-machine';

/**
 * Interpreter service type for the {@linkcode rocketMachine} launch sequence.
 */
export type RocketService = SyncInterpreterFrom<typeof rocketMachine>;

/**
 * Creates a fresh rocket interpreter seeded with a full tank and idle countdown.
 *
 * @returns A new type {@linkcode RocketService} ready for preflight.
 */
export const createRocketService = () =>
  interpret(rocketMachine, {
    context: {
      countdown: 0,
      fuel: 100,
      messages: 0,
      message: 'Vehicle in the hangar. Begin preflight.',
    },
  });
