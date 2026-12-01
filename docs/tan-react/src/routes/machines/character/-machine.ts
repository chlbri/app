import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A tiny RPG combat machine.
 *
 * The philosophy of this machine: **being alive is a parent state**.
 * Idle, moving, jumping and attacking are children of `alive`; the shared
 * `HIT` transition lives on the parent, so every child inherits it. One
 * lethal hit moves the whole tree to `dead`.
 */
export const characterMachine = createMachine(
  {
    initial: 'alive',
    states: {
      alive: {
        tags: ['alive'],
        initial: 'idle',
        on: {
          HIT: [
            { guards: 'lethal', target: '/dead', actions: 'kill' },
            { target: '/alive/idle', actions: 'wound' },
          ],
          HEAL: { target: '/alive/idle', actions: 'heal' },
          REFILL: { actions: 'refill' },
        },
        states: {
          idle: {
            tags: ['grounded'],
            on: {
              MOVE: '/alive/moving',
              JUMP: '/alive/jumping',
              ATTACK: { guards: 'canAttack', target: '/alive/attacking' },
            },
          },
          moving: {
            tags: ['grounded'],
            on: {
              RETURN: '/alive/idle',
              JUMP: '/alive/jumping',
              ATTACK: { guards: 'canAttack', target: '/alive/attacking' },
            },
          },
          jumping: {
            tags: ['airborne'],
            on: {
              LAND: { target: '/alive/idle', actions: 'land' },
              ATTACK: { guards: 'canAttack', target: '/alive/attacking' },
            },
          },
          attacking: {
            tags: ['attacking'],
            entry: 'spendStamina',
            after: { RECOVER: { target: '/alive/idle', actions: 'strike' } },
          },
        },
      },
      dead: {
        tags: ['dead'],
        on: { REVIVE: { target: '/alive/idle', actions: 'revive' } },
      },
    },
  },
  {
    context: type({
      hp: 'number',
      stamina: 'number',
      xp: 'number',
      message: 'string',
    }),
    eventsMap: type({
      MOVE: 'never',
      RETURN: 'never',
      JUMP: 'never',
      LAND: 'never',
      ATTACK: 'never',
      HIT: 'never',
      HEAL: 'never',
      REFILL: 'never',
      REVIVE: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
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
}));
