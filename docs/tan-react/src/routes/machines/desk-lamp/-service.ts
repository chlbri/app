import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { deskLampMachine } from './-machine';

/**
 * Reactive interpreter type running {@linkcode deskLampMachine} and
 * exposing its state and context to React.
 */
export type DeskLampService = SyncInterpreterFrom<typeof deskLampMachine>;

/**
 * Creates a desk lamp service that starts switched off with no toggles
 * recorded.
 *
 * @returns A new service of type {@linkcode DeskLampService}.
 */
export const createDeskLampService = () =>
  interpret(deskLampMachine, {
    context: {
      level: 0,
      switches: 0,
      message: 'Off. Flip the switch to light the desk.',
    },
  });
