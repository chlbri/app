import { createMachine } from '@bemedev/app';

import { CONSO } from './constants';
import contract from './contract.fsm';

/**
 * Rocket state machine built on the rocket contract.
 */
export const RocketMachine = createMachine(contract)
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
