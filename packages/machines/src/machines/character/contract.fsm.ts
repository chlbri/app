import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Character contract: being alive is a parent state.
 */
export default createContract(
  'character',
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
    context,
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
);
