import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { GarageDoorMachine } from '@bemedev/machines/garage-door';

/**
 * Interpreter service type for the {@linkcode GarageDoorMachine}.
 */
export type GarageDoorService = SyncInterpreterFrom<typeof GarageDoorMachine>;

/**
 * Creates a fresh garage door interpreter: closed, with no completed openings.
 *
 * @returns A new type {@linkcode GarageDoorService} waiting for a command.
 */
export const createGarageDoorService = () =>
  interpret(GarageDoorMachine, {
    context: { opens: 0, message: 'Closed. Press OPEN to raise the door.' },
  });
