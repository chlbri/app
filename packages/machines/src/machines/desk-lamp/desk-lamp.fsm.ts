import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Desk lamp state machine built on the desk-lamp contract.
 */
export const DeskLampMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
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
  }),
);
