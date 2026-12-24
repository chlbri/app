import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { WashingMachine } from '@bemedev/machines/washing';

/**
 * Interpreter service type for the {@linkcode WashingMachine} cycle.
 */
export type WashingService = SyncInterpreterFrom<typeof WashingMachine>;

/**
 * Creates a fresh washing interpreter: idle, door closed, no completed cycles.
 *
 * @returns A new type {@linkcode WashingService} ready for a load.
 */
export const createWashingService = () =>
  interpret(WashingMachine, {
    context: {
      program: 'none',
      cycles: 0,
      doorOpen: false,
      message: 'Door closed. Choose a cycle and press start.',
    },
  });
