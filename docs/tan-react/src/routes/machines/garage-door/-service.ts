import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { garageDoorMachine } from './-machine';

/**
 * Interpreter service type for the {@linkcode garageDoorMachine}.
 */
export type GarageDoorService = SyncInterpreterFrom<typeof garageDoorMachine>;

/**
 * Creates a fresh garage door interpreter: closed, with no completed openings.
 *
 * @returns A new type {@linkcode GarageDoorService} waiting for a command.
 */
export const createGarageDoorService = () =>
  interpret(garageDoorMachine, {
    context: { opens: 0, message: 'Closed. Press OPEN to raise the door.' },
  });
