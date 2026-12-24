import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Thermostat state machine built on the thermostat contract.
 */
export const ThermostatMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      markIdle: assign('mode', () => 'idle'),
      markHeat: assign('mode', () => 'heating'),
      markCool: assign('mode', () => 'cooling'),
      markFan: assign('mode', () => 'fan'),
      warmer: assign('target', ({ context }) => Math.min(28, context.target + 0.5)),
      cooler: assign('target', ({ context }) => Math.max(16, context.target - 0.5)),
      settle: assign(({ context }) => ({
        ...context,
        current: context.target,
        cycles: context.cycles + 1,
        message: `Room settled at ${context.target.toFixed(1)} °C.`,
      })),
      fanDone: assign('message', () => 'Air refreshed. Back to idle.'),
      alreadyWarm: assign(
        'message',
        () => 'The target is already below the room temperature.',
      ),
      alreadyCool: assign(
        'message',
        () => 'The target is already above the room temperature.',
      ),
    },
    guards: {
      needsHeat: ({ context }) => context.target > context.current,
      needsCool: ({ context }) => context.target < context.current,
    },
    delays: { REACHED: 3_000, SPIN: 2_000 },
  }),
);
