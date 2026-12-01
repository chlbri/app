import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { doorLockMachine } from './-machine';

export type DoorLockService = SyncInterpreterFrom<typeof doorLockMachine>;

export const createDoorLockService = () =>
  interpret(doorLockMachine, {
    context: {
      attempts: 0,
      lastCode: '',
      message: 'Door locked. The keypad waits for four digits.',
    },
  });
