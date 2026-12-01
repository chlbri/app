import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { elevatorMachine } from './-machine';

export type ElevatorService = SyncInterpreterFrom<typeof elevatorMachine>;

export const createElevatorService = () =>
  interpret(elevatorMachine, {
    context: { floor: 1, target: 1, trips: 0, message: 'Cabin idle at floor 1.' },
  });
