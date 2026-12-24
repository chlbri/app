import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { ElevatorMachine } from '@bemedev/machines/elevator';

/**
 * Reactive interpreter type running {@linkcode ElevatorMachine} and
 * exposing its state and context to React.
 */
export type ElevatorService = SyncInterpreterFrom<typeof ElevatorMachine>;

/**
 * Creates an elevator service idle at floor one with no trips recorded.
 *
 * @returns A new service of type {@linkcode ElevatorService}.
 */
export const createElevatorService = () =>
  interpret(ElevatorMachine, {
    context: { floor: 1, target: 1, trips: 0, message: 'Cabin idle at floor 1.' },
  });
