import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * Demo PIN accepted by the `pinOk` guard.
 */
const PIN_CODE = 1984;

/**
 * An ATM session with a security path.
 *
 * The philosophy of this machine: **authorisation is a gate, and money is
 * context**. `authenticating` accepts a PIN payload, guards decide whether
 * the gate opens, and three wrong attempts divert the session to `locked`.
 * Withdrawals only leave `menu` when the balance guard accepts them.
 */
export const atmMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['waiting'],
        on: { INSERT_CARD: { target: '/authenticating', actions: 'welcome' } },
      },
      authenticating: {
        tags: ['busy', 'secure'],
        on: {
          PIN: [
            { guards: 'pinOk', target: '/menu', actions: 'acceptPin' },
            { guards: 'willLock', target: '/locked', actions: 'lockCard' },
            { target: '/authenticating', actions: 'rejectPin' },
          ],
          CANCEL: { target: '/idle', actions: 'eject' },
        },
      },
      menu: {
        tags: ['ready', 'secure'],
        on: {
          WITHDRAW: [
            {
              guards: 'canWithdraw',
              target: '/dispensing',
              actions: 'stageWithdrawal',
            },
            { target: '/menu', actions: 'insufficient' },
          ],
          DEPOSIT: { actions: ['depositBalance', 'depositMessage'] },
          EJECT: { target: '/idle', actions: 'eject' },
        },
      },
      dispensing: {
        tags: ['busy', 'secure'],
        after: { DISPENSE: { target: '/menu', actions: 'dispense' } },
      },
      locked: {
        tags: ['failed', 'secure'],
        on: {
          EJECT: { target: '/idle', actions: 'eject' },
          RESET: { target: '/idle', actions: 'reset' },
        },
      },
    },
  },
  {
    context: type({
      attempts: 'number',
      balance: 'number',
      amount: 'number',
      message: 'string',
    }),
    eventsMap: type({
      INSERT_CARD: 'never',
      PIN: 'number',
      WITHDRAW: 'number',
      DEPOSIT: 'number',
      CANCEL: 'never',
      EJECT: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    welcome: assign(({ context }) => ({
      ...context,
      attempts: 0,
      amount: 0,
      message: 'Card inserted. Enter your four-digit PIN.',
    })),
    acceptPin: assign('message', () => 'PIN accepted. Welcome back, Bri.'),
    rejectPin: assign(({ context }) => ({
      ...context,
      attempts: context.attempts + 1,
      message: `Wrong PIN. ${3 - context.attempts - 1} attempt(s) left.`,
    })),
    lockCard: assign(({ context }) => ({
      ...context,
      attempts: context.attempts + 1,
      message: 'Card retained after three wrong PINs. Contact the bank.',
    })),
    stageWithdrawal: assign('amount', { WITHDRAW: ({ payload }) => payload }),
    dispense: assign(({ context }) => ({
      ...context,
      balance: context.balance - context.amount,
      amount: 0,
      message: `${context.amount} € dispensed. Take your cash and receipt.`,
    })),
    depositBalance: assign('balance', {
      DEPOSIT: ({ context, payload }) => context.balance + payload,
    }),
    depositMessage: assign('message', {
      DEPOSIT: ({ payload }) => `${payload} € deposited.`,
    }),
    insufficient: assign('message', () => 'Insufficient funds or invalid amount.'),
    eject: assign(({ context }) => ({
      ...context,
      attempts: 0,
      amount: 0,
      message: 'Card ejected. Session closed.',
    })),
    reset: assign(({ context }) => ({
      ...context,
      attempts: 0,
      amount: 0,
      message: 'Terminal reset. Insert your card to begin again.',
    })),
  },
  guards: {
    pinOk: { PIN: ({ payload }) => payload === PIN_CODE },
    willLock: ({ context }) => context.attempts >= 2,
    canWithdraw: {
      WITHDRAW: ({ context, payload }) => payload > 0 && payload <= context.balance,
    },
  },
  delays: { DISPENSE: 1_100 },
}));
