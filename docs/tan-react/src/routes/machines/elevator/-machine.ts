import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A five-floor elevator.
 *
 * The philosophy of this machine: **direction is a state, not a sign**.
 * The cabin does not remember a velocity; it is either moving up, moving
 * down, waiting with open doors, or idle. A call only starts a move when
 * the guard for that direction accepts it, and arrivals are delayed
 * transitions.
 */
export const elevatorMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['waiting', 'doors_closed'],
        on: {
          CALL: [
            { guards: 'above', target: '/movingUp', actions: 'setTarget' },
            { guards: 'below', target: '/movingDown', actions: 'setTarget' },
            { target: '/doorsOpen', actions: 'setTarget' },
          ],
        },
      },
      movingUp: {
        tags: ['moving', 'up'],
        after: { ARRIVE: { target: '/doorsOpen', actions: 'arrive' } },
        on: {
          CALL: { actions: 'setTarget' },
          EMERGENCY: { target: '/maintenance', actions: 'stopEmergency' },
        },
      },
      movingDown: {
        tags: ['moving', 'down'],
        after: { ARRIVE: { target: '/doorsOpen', actions: 'arrive' } },
        on: {
          CALL: { actions: 'setTarget' },
          EMERGENCY: { target: '/maintenance', actions: 'stopEmergency' },
        },
      },
      doorsOpen: {
        tags: ['doors_open'],
        after: { HOLD: { target: '/idle' } },
        on: {
          CLOSE: '/idle',
          CALL: [
            { guards: 'above', target: '/movingUp', actions: 'setTarget' },
            { guards: 'below', target: '/movingDown', actions: 'setTarget' },
          ],
          EMERGENCY: { target: '/maintenance', actions: 'stopEmergency' },
        },
      },
      maintenance: {
        tags: ['failed', 'maintenance'],
        on: { RESET: { target: '/idle', actions: 'reset' } },
      },
    },
  },
  {
    context: type({
      floor: 'number',
      target: 'number',
      trips: 'number',
      message: 'string',
    }),
    eventsMap: type({
      CALL: 'number',
      CLOSE: 'never',
      EMERGENCY: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    setTarget: assign('target', { CALL: ({ payload }) => payload }),
    arrive: assign(({ context }) => ({
      ...context,
      floor: context.target,
      trips: context.trips + 1,
      message: `Doors opening at floor ${context.target}.`,
    })),
    stopEmergency: assign('message', () => 'Emergency stop. Cabin frozen.'),
    reset: assign(({ context }) => ({
      ...context,
      target: context.floor,
      message: 'Service restored. Cabin idle.',
    })),
  },
  guards: {
    above: { CALL: ({ context, payload }) => payload > context.floor },
    below: { CALL: ({ context, payload }) => payload < context.floor },
  },
  delays: { ARRIVE: 1_400, HOLD: 2_500 },
}));
