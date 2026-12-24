import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { DeskLampMachine } from '@bemedev/machines/desk-lamp';

/**
 * Reactive interpreter type running {@linkcode DeskLampMachine} and
 * exposing its state and context to React.
 */
export type DeskLampService = SyncInterpreterFrom<typeof DeskLampMachine>;

/**
 * Creates a desk lamp service that starts switched off with no toggles
 * recorded.
 *
 * @returns A new service of type {@linkcode DeskLampService}.
 */
export const createDeskLampService = () =>
  interpret(DeskLampMachine, {
    context: {
      level: 0,
      switches: 0,
      message: 'Off. Flip the switch to light the desk.',
    },
  });
