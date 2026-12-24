import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { DoorLockMachine } from '@bemedev/machines/door-lock';

/**
 * Reactive interpreter type running {@linkcode DoorLockMachine} and
 * exposing its state and context to React.
 */
export type DoorLockService = SyncInterpreterFrom<typeof DoorLockMachine>;

/**
 * Creates a door lock service that starts locked with no failed attempts and
 * an empty code buffer.
 *
 * @returns A new service of type {@linkcode DoorLockService}.
 */
export const createDoorLockService = () =>
  interpret(DoorLockMachine, {
    context: {
      attempts: 0,
      lastCode: '',
      entry: '',
      message: 'Door locked. The keypad waits for four digits.',
    },
  });
