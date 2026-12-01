import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A garage door.
 *
 * The philosophy of this machine: **motion has a direction**. Opening and
 * closing are two distinct states, each followed by a delayed arrival.
 * Pressing the opposite button while the door travels reverses it, so the door
 * never needs a boolean to say which way it is going.
 */
export const garageDoorMachine = createMachine(
  {
    initial: 'closed',
    states: {
      closed: {
        tags: ['closed', 'idle'],
        on: {
          OPEN: { target: '/opening', actions: 'startOpening' },
          CLOSE: { actions: 'alreadyClosed' },
        },
      },
      opening: {
        tags: ['moving', 'up'],
        after: { ARRIVE: { target: '/opened', actions: 'arrivedOpen' } },
        on: {
          CLOSE: { target: '/closing', actions: 'reverseDown' },
          OPEN: { actions: 'alreadyOpening' },
        },
      },
      opened: {
        tags: ['open', 'idle'],
        on: {
          CLOSE: { target: '/closing', actions: 'startClosing' },
          OPEN: { actions: 'alreadyOpen' },
        },
      },
      closing: {
        tags: ['moving', 'down'],
        after: { ARRIVE: { target: '/closed', actions: 'arrivedClosed' } },
        on: {
          OPEN: { target: '/opening', actions: 'reverseUp' },
          CLOSE: { actions: 'alreadyClosing' },
        },
      },
    },
  },
  {
    context: type({ opens: 'number', message: 'string' }),
    eventsMap: type({ OPEN: 'never', CLOSE: 'never' }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    startOpening: assign('message', () => 'Motor engaged. The door is going up.'),
    reverseDown: assign(
      'message',
      () => 'Reversed mid-flight. The door is going down.',
    ),
    startClosing: assign('message', () => 'Motor engaged. The door is going down.'),
    reverseUp: assign('message', () => 'Reversed mid-flight. The door is going up.'),
    arrivedOpen: assign(({ context }) => ({
      ...context,
      opens: context.opens + 1,
      message: 'Arrived. The garage is open.',
    })),
    arrivedClosed: assign('message', () => 'Arrived. The garage is closed.'),
    alreadyOpen: assign('message', () => 'The door is already open.'),
    alreadyClosed: assign('message', () => 'The door is already closed.'),
    alreadyOpening: assign('message', () => 'The door is already opening.'),
    alreadyClosing: assign('message', () => 'The door is already closing.'),
  },
  delays: { ARRIVE: 1_500 },
}));
