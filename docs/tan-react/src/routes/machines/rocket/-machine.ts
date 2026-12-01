import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * Fuel consumed at ignition, in percentage points.
 *
 * Also the minimum fuel required by the {@linkcode rocketMachine} launch guard.
 */
export const CONSO = 30;

/**
 * A launch sequence.
 *
 * The philosophy of this machine: **countdown is a state that decrements
 * itself**. The `TICK` delayed transition re-enters `countdown` with a lower
 * number, and an `always` guard watches for zero. Aborting is possible until
 * ignition, after which only separation and landing remain.
 */
export const rocketMachine = createMachine(
  {
    initial: 'grounded',
    states: {
      grounded: {
        tags: ['ground'],
        on: {
          PREFLIGHT: {
            target: '/preflight',
            actions: 'prepare',
            guards: 'readyToLaunch',
          },
          RESET: { target: '/grounded', actions: 'reset' },
        },
      },
      preflight: {
        tags: ['busy', 'ground'],
        after: { READY: { target: '/countdown', actions: 'arm' } },
        on: {
          LAUNCH: { target: '/countdown', actions: 'arm' },
          ABORT: { target: '/aborted', actions: 'abort' },
        },
      },
      countdown: {
        tags: ['busy', 'countdown'],
        activities: { TICK: 'decrement' },
        after: { LAUNCH: { target: '/launched', actions: 'ignite' } },
        on: { ABORT: { target: '/aborted', actions: 'abort' } },
      },
      launched: {
        tags: ['flying', 'busy'],
        after: { SEPARATE: { target: '/orbit', actions: 'stage' } },
        on: { SEPARATE: '/orbit' },
      },

      orbit: {
        tags: ['done', 'flying'],
        on: { RESET: { target: '/grounded', actions: 'reset' } },
        after: { READY: '/grounded' },
      },

      aborted: {
        tags: ['failed', 'ground'],
        on: { RESET: { target: '/grounded', actions: 'reset' } },
      },
    },
  },
  {
    context: type({
      countdown: 'number',
      fuel: 'number',
      messages: 'number',
      message: 'string',
    }),
    eventsMap: type({
      PREFLIGHT: 'never',
      LAUNCH: 'never',
      ABORT: 'never',
      SEPARATE: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
)
  .provideOptions(({ assign }) => ({
    actions: {
      prepare: assign('message', () => 'Preflight checklist running. Tanks full.'),
      arm: assign(({ context }) => ({
        ...context,
        countdown: 10,
        message: 'Terminal count. The sequence is in control.',
      })),

      decrement: assign(({ context }) => ({
        ...context,
        countdown: context.countdown - 1,
        message: `T-minus ${Math.max(context.countdown - 1, 0)} seconds.`,
      })),

      ignite: assign(({ context }) => ({
        ...context,
        fuel: Math.max(context.fuel - CONSO, 0),
        message: 'Ignition. The machine leaves the pad.',
      })),
      stage: assign('message', () => 'Stage separation confirmed. Orbit achieved.'),
      abort: assign('message', () => 'Abort commanded. The pad is safe.'),
      reset: assign(({ context }) => ({
        ...context,
        countdown: 0,
        fuel: 100,
        message: 'Vehicle back in the hangar. Sequence reset.',
      })),
    },
    guards: {
      readyToLaunch: ({ context: { countdown, fuel } }) => {
        return countdown <= 0 && fuel >= CONSO;
      },
    },
    delays: { READY: 1_500, TICK: 850 },
  }))
  .provideOptions((_, { _legacy }) => ({
    delays: { LAUNCH: _legacy.delays.TICK * 11, SEPARATE: _legacy.delays.TICK * 4 },
  }));
