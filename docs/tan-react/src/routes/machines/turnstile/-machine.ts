import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A subway turnstile.
 *
 * The philosophy of this machine: **a gate is only as strong as its locked
 * state**. Unlocking is temporary and relocks by itself after an `after`
 * delay; pushing while locked is an alarm, not a variant of success.
 */
export const turnstileMachine = createMachine(
  {
    initial: 'locked',
    states: {
      locked: {
        tags: ['closed'],
        on: {
          TAP: { target: '/unlocked', actions: 'readCard' },
          PUSH: { target: '/alarm', actions: 'intrusion' },
        },
      },
      unlocked: {
        tags: ['open'],
        after: { RELOCK: { target: '/locked', actions: 'expire' } },
        on: {
          PUSH: { target: '/locked', actions: 'enter' },
          TAP: { actions: 'alreadyOpen' },
        },
      },
      alarm: {
        tags: ['alarm', 'failed'],
        on: {
          RESET: { target: '/locked', actions: 'quiet' },
          TAP: { target: '/locked', actions: 'quiet' },
        },
      },
    },
  },
  {
    context: type({ entries: 'number', alerts: 'number', message: 'string' }),
    eventsMap: type({ TAP: 'never', PUSH: 'never', RESET: 'never' }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    readCard: assign('message', () => 'Card valid. You have five seconds.'),
    alreadyOpen: assign('message', () => 'The gate is already open — push.'),
    expire: assign('message', () => 'Time out. The gate relocked itself.'),
    enter: assign(({ context }) => ({
      ...context,
      entries: context.entries + 1,
      message: 'Passage recorded. The gate is locked again.',
    })),
    intrusion: assign(({ context }) => ({
      ...context,
      alerts: context.alerts + 1,
      message: 'No card. The gate refuses and the alarm rings.',
    })),
    quiet: assign('message', () => 'Alarm silenced. The gate waits for a card.'),
  },
  delays: { RELOCK: 5_000 },
}));
