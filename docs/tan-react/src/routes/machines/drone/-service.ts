import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { droneMachine } from './-machine';

export type DroneService = SyncInterpreterFrom<typeof droneMachine>;

export const createDroneService = () =>
  interpret(droneMachine, {
    context: {
      battery: 82,
      altitude: 0,
      missions: 0,
      message: 'Grounded. Battery at 82 %.',
    },
  });
