import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A delivery drone.
 *
 * The philosophy of this machine: **battery is a precondition, altitude is
 * an effect**. The drone cannot take off below 10 % because `TAKEOFF` is
 * guarded, and every flight phase changes altitude through explicit states,
 * not through an animation flag.
 */
export const droneMachine = createMachine(
  {
    initial: 'grounded',
    states: {
      grounded: {
        tags: ['ground', 'safe'],
        on: {
          TAKEOFF: [
            {
              guards: 'batteryOk',
              target: '/takingOff',
              actions: ['lift', 'drain'],
            },
            { actions: 'batteryLow' },
          ],
          CHARGE: { target: '/charging' },
        },
      },
      takingOff: {
        tags: ['airborne', 'busy'],
        after: { ASCEND: { target: '/hovering', actions: 'hover' } },
        on: { ABORT: { target: '/landing', actions: 'abort' } },
      },
      hovering: {
        tags: ['airborne', 'ready'],
        on: {
          RETURN: { target: '/returning', actions: 'returnHome' },
          LAND: { target: '/landing', actions: 'descend' },
          HOVER: { actions: ['drain', 'scan'] },
        },
      },
      returning: {
        tags: ['airborne', 'busy'],
        after: { ARRIVE: { target: '/landing', actions: 'arrive' } },
        on: { ABORT: { target: '/landing', actions: 'abort' } },
      },
      landing: {
        tags: ['airborne', 'busy'],
        after: { TOUCHDOWN: { target: '/grounded', actions: 'landed' } },
      },
      charging: {
        tags: ['ground', 'charging'],
        after: { FULL: { target: '/grounded', actions: 'charged' } },
      },
    },
  },
  {
    context: type({
      battery: 'number',
      altitude: 'number',
      missions: 'number',
      message: 'string',
    }),
    eventsMap: type({
      TAKEOFF: 'never',
      HOVER: 'never',
      RETURN: 'never',
      LAND: 'never',
      CHARGE: 'never',
      ABORT: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    lift: assign('altitude', () => 30),
    drain: assign('battery', ({ context }) => Math.max(0, context.battery - 5)),
    hover: assign('message', () => 'Hovering at 30 m. The camera is level.'),
    scan: assign('message', () => 'Scan pass complete. Battery dropped 5 %.'),
    returnHome: assign(
      'message',
      () => 'Return-to-home engaged. Ascending the lane.',
    ),
    descend: assign('message', () => 'Manual landing requested.'),
    arrive: assign(({ context }) => ({
      ...context,
      altitude: 12,
      message: 'Above the pad. Final descent.',
    })),
    landed: assign(({ context }) => ({
      ...context,
      altitude: 0,
      missions: context.missions + 1,
      message: 'Touchdown. Mission logged, props stopped.',
    })),
    abort: assign('message', () => 'Flight aborted. Landing the drone immediately.'),
    batteryLow: assign(
      'message',
      () => 'Battery below 10 %. Charge before takeoff.',
    ),
    charged: assign('message', () => 'Battery full. Ready for another mission.'),
  },
  guards: { batteryOk: ({ context }) => context.battery >= 10 },
  delays: { ASCEND: 1_300, ARRIVE: 1_800, TOUCHDOWN: 1_200, FULL: 2_500 },
}));
