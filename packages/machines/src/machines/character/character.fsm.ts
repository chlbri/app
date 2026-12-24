import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Character state machine built on the character contract.
 */
export const CharacterMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      spendStamina: assign('stamina', ({ context }) =>
        Math.max(0, context.stamina - 20),
      ),
      strike: assign(({ context }) => ({
        ...context,
        xp: context.xp + 25,
        message: 'Clean hit. +25 XP. The training dummy survived.',
      })),
      wound: assign(({ context }) => ({
        ...context,
        hp: Math.max(0, context.hp - 20),
        message: 'Hit landed. −20 HP. Guard up.',
      })),
      kill: assign(({ context }) => ({
        ...context,
        hp: 0,
        message: 'HIT reached the parent state. The character is down.',
      })),
      heal: assign(({ context }) => ({
        ...context,
        hp: Math.min(100, context.hp + 30),
        message: 'Potion consumed. +30 HP.',
      })),
      refill: assign(({ context }) => ({
        ...context,
        stamina: context.stamina + 30,
        message: 'Stamina refilled. Ready for another strike.',
      })),
      revive: assign(({ context }) => ({
        ...context,
        hp: 60,
        stamina: 60,
        message: 'Revived at 60 HP. The fight continues.',
      })),
      land: assign('message', () => 'Landed. Knees bent, balance kept.'),
    },
    guards: {
      canAttack: ({ context }) => context.stamina >= 20,
      lethal: ({ context }) => context.hp <= 20,
    },
    delays: { RECOVER: 900 },
  }),
);
