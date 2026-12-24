import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Demo PIN accepted by the `pinOk` guard.
 */
const PIN_CODE = 1984;

/**
 * ATM state machine built on the atm contract.
 */
export const AtmMachine = createMachine(contract).provideOptions(({ assign }) => ({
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
