import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A thermostat with a target temperature.
 *
 * The philosophy of this machine: **the request and the reality are two
 * different values**. `target` is what the user asks for, `current` is what
 * the room delivers. Heating and cooling are explicit states, and a delayed
 * `REACHED` transition settles the room onto the target.
 */
export const thermostatMachine = createMachine(
  {
    initial: 'idle',
    states: {
      off: { tags: ['off'], on: { POWER: '/idle' } },
      idle: {
        tags: ['comfort'],
        entry: 'markIdle',
        on: {
          POWER: '/off',
          HEAT: [
            { guards: 'needsHeat', target: '/heating' },
            { actions: 'alreadyWarm' },
          ],
          COOL: [
            { guards: 'needsCool', target: '/cooling' },
            { actions: 'alreadyCool' },
          ],
          WARMER: { actions: 'warmer' },
          COOLER: { actions: 'cooler' },
          FAN: '/fan',
        },
      },
      heating: {
        tags: ['active', 'heating'],
        entry: 'markHeat',
        after: { REACHED: { target: '/idle', actions: 'settle' } },
        on: {
          POWER: '/off',
          WARMER: { actions: 'warmer' },
          COOLER: { actions: 'cooler' },
        },
      },
      cooling: {
        tags: ['active', 'cooling'],
        entry: 'markCool',
        after: { REACHED: { target: '/idle', actions: 'settle' } },
        on: {
          POWER: '/off',
          WARMER: { actions: 'warmer' },
          COOLER: { actions: 'cooler' },
        },
      },
      fan: {
        tags: ['active', 'fan'],
        entry: 'markFan',
        after: { SPIN: { target: '/idle', actions: 'fanDone' } },
        on: { POWER: '/off', WARMER: { actions: 'warmer' } },
      },
    },
  },
  {
    context: type({
      current: 'number',
      target: 'number',
      mode: 'string',
      cycles: 'number',
      message: 'string',
    }),
    eventsMap: type({
      POWER: 'never',
      HEAT: 'never',
      COOL: 'never',
      WARMER: 'never',
      COOLER: 'never',
      FAN: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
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
}));
