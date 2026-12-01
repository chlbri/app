import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { deskLampMachine } from './-machine';

export type DeskLampService = SyncInterpreterFrom<typeof deskLampMachine>;

export const createDeskLampService = () =>
  interpret(deskLampMachine, {
    context: {
      level: 0,
      switches: 0,
      message: 'Off. Flip the switch to light the desk.',
    },
  });
