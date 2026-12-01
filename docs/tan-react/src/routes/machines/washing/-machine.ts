import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A washing machine cycle.
 *
 * The philosophy of this machine: **a program is a linear sequence of
 * phases**. The drum cannot rinse before it washed, and the door is either
 * open or closed — a guard on `START` turns that boolean condition into a
 * structural rule.
 */
export const washingMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['idle', 'door'],
        on: {
          START: [
            { guards: 'doorClosed', target: '/washing', actions: 'start' },
            { actions: 'doorBlocked' },
          ],
          TOGGLE_DOOR: { actions: 'toggleDoor' },
        },
      },
      washing: {
        tags: ['busy', 'washing'],
        after: { WASH: { target: '/rinsing', actions: 'rinse' } },
        on: { STOP: { target: '/idle', actions: 'stop' } },
      },
      rinsing: {
        tags: ['busy', 'rinsing'],
        after: { RINSE: { target: '/spinning', actions: 'spin' } },
        on: { STOP: { target: '/idle', actions: 'stop' } },
      },
      spinning: {
        tags: ['busy', 'spinning'],
        after: { SPIN: { target: '/done', actions: 'finish' } },
        on: { STOP: { target: '/idle', actions: 'stop' } },
      },
      done: {
        tags: ['done', 'door'],
        on: {
          START: [
            { guards: 'doorClosed', target: '/washing', actions: 'start' },
            { actions: 'doorBlocked' },
          ],
          TOGGLE_DOOR: { actions: 'toggleDoor' },
          RESET: { target: '/idle', actions: 'reset' },
        },
      },
    },
  },
  {
    context: type({
      program: 'string',
      cycles: 'number',
      doorOpen: 'boolean',
      message: 'string',
    }),
    eventsMap: type({
      START: 'never',
      STOP: 'never',
      TOGGLE_DOOR: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    start: assign(({ context }) => ({
      ...context,
      program: 'Cotton · 40 °C',
      doorOpen: false,
      message: 'Cycle started. The door is locked for the duration.',
    })),
    rinse: assign('message', () => 'Wash complete. Rinsing the fibres.'),
    spin: assign('message', () => 'Rinse water drained. Spinning at 1200 rpm.'),
    finish: assign(({ context }) => ({
      ...context,
      cycles: context.cycles + 1,
      message: 'Cycle complete. Open the door when ready.',
    })),
    stop: assign('message', () => 'Cycle stopped. The drum is idle again.'),
    toggleDoor: assign(({ context }) => ({
      ...context,
      doorOpen: !context.doorOpen,
      message: context.doorOpen ? 'Door closed. You can start.' : 'Door open.',
    })),
    doorBlocked: assign('message', () => 'Close the door before starting a cycle.'),
    reset: assign(({ context }) => ({
      ...context,
      program: 'none',
      doorOpen: false,
      message: 'Machine reset. Ready for a new load.',
    })),
  },
  guards: { doorClosed: ({ context }) => !context.doorOpen },
  delays: { WASH: 2_000, RINSE: 1_500, SPIN: 1_800 },
}));
