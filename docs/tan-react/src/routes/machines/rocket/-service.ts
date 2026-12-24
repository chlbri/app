import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { RocketMachine } from '@bemedev/machines/rocket';

/**
 * Interpreter service type for the {@linkcode RocketMachine} launch sequence.
 */
export type RocketService = SyncInterpreterFrom<typeof RocketMachine>;

/**
 * Creates a fresh rocket interpreter seeded with a full tank and idle countdown.
 *
 * @returns A new type {@linkcode RocketService} ready for preflight.
 */
export const createRocketService = () =>
  interpret(RocketMachine, {
    context: {
      countdown: 0,
      fuel: 100,
      messages: 0,
      message: 'Vehicle in the hangar. Begin preflight.',
    },
  });
