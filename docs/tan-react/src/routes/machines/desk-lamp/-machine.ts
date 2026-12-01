import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A desk lamp with five brightness positions.
 *
 * The philosophy of this machine: **one switch, five states**. A single
 * `TOGGLE` event cycles `off → low → medium → high → max → off`, while `OFF`
 * is a direct escape from any lit position. Brightness is never a boolean the
 * UI sets on its own; it is exactly the state the lamp is in.
 */
export const deskLampMachine = createMachine(
  {
    initial: 'off',
    states: {
      off: { tags: ['dark'], on: { TOGGLE: { target: '/low', actions: 'toLow' } } },
      low: {
        tags: ['lit'],
        on: {
          TOGGLE: { target: '/medium', actions: 'toMedium' },
          OFF: { target: '/off', actions: 'toOff' },
        },
      },
      medium: {
        tags: ['lit'],
        on: {
          TOGGLE: { target: '/high', actions: 'toHigh' },
          OFF: { target: '/off', actions: 'toOff' },
        },
      },
      high: {
        tags: ['lit', 'bright'],
        on: {
          TOGGLE: { target: '/max', actions: 'toMax' },
          OFF: { target: '/off', actions: 'toOff' },
        },
      },
      max: {
        tags: ['lit', 'bright'],
        on: {
          TOGGLE: { target: '/off', actions: 'toOff' },
          OFF: { target: '/off', actions: 'toOff' },
        },
      },
    },
  },
  {
    context: type({ level: 'number', switches: 'number', message: 'string' }),
    eventsMap: type({ TOGGLE: 'never', OFF: 'never' }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    toLow: assign(({ context }) => ({
      ...context,
      level: 1,
      switches: context.switches + 1,
      message: 'Low beam. The room glows softly.',
    })),
    toMedium: assign(({ context }) => ({
      ...context,
      level: 2,
      switches: context.switches + 1,
      message: 'Medium beam. The desk is comfortably lit.',
    })),
    toHigh: assign(({ context }) => ({
      ...context,
      level: 3,
      switches: context.switches + 1,
      message: 'High beam. Fine details are easy to read.',
    })),
    toMax: assign(({ context }) => ({
      ...context,
      level: 4,
      switches: context.switches + 1,
      message: 'Max beam. Every corner is lit.',
    })),
    toOff: assign(({ context }) => ({
      ...context,
      level: 0,
      switches: context.switches + 1,
      message: 'Off. The switch waits for the next touch.',
    })),
  },
}));
