import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { washingMachine } from './-machine';

export type WashingService = SyncInterpreterFrom<typeof washingMachine>;

export const createWashingService = () =>
  interpret(washingMachine, {
    context: {
      program: 'none',
      cycles: 0,
      doorOpen: false,
      message: 'Door closed. Choose a cycle and press start.',
    },
  });
