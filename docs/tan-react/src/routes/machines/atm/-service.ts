import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { atmMachine } from './-machine';

export type AtmService = SyncInterpreterFrom<typeof atmMachine>;

export const createAtmService = () =>
  interpret(atmMachine, {
    context: {
      attempts: 0,
      balance: 240,
      amount: 0,
      message: 'Insert your card to begin.',
    },
  });
