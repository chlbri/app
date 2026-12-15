import { createContract, type } from '@bemedev/app';
import type { Action2 } from '@bemedev/app/contract';

import { context, pContext, question } from './types';

/**
 * Quiz session contract: a synchronous state machine guiding through delay,
 * waiting, answering, reveal and completion states.
 */
export const contract = createContract(
  'quiz',
  {
    initial: 'idle',
    on: {
      CHANGE_BANK: [
        { guards: 'isEmpty', actions: ['changeBank', 'reset'] },
        { actions: ['changeBank', 'resyncSession'] },
      ],
    },
    states: {
      idle: { on: { SET_DELAY: { target: '/relay', actions: 'setDelay' } } },
      relay: {
        always: [{ guards: 'hasDelay', target: '/waiting' }, { target: '/quiz' }],
      },
      quiz: {
        on: {
          SELECT: { guards: 'canSelect', actions: 'select' },
          REVEAL: { guards: 'canReveal', actions: 'reveal', target: '/revealed' },
          NEXT: [
            { guards: 'lastRevealed', target: '/done' },
            { guards: 'canNext', actions: 'next', target: '/relay' },
          ],
          PREVIOUS: { guards: 'canPrevious', actions: 'previous', target: '/relay' },
          RESET: { actions: 'reset', target: '/relay' },
        },
      },
      waiting: {
        after: { TIMEOUT: { target: '/sorry' } },
        on: {
          SELECT: { guards: 'canSelect', actions: 'select' },
          REVEAL: { guards: 'canReveal', actions: 'reveal', target: '/revealed' },
          NEXT: [
            { guards: 'lastRevealed', target: '/done' },
            { guards: 'canNext', actions: 'next', target: '/relay' },
          ],
          PREVIOUS: { guards: 'canPrevious', actions: 'previous', target: '/relay' },
          RESET: { actions: 'reset', target: '/relay' },
        },
      },
      revealed: {
        on: {
          NEXT: [
            { guards: 'lastRevealed', target: '/done' },
            { guards: 'canNext', actions: 'next', target: '/relay' },
          ],
          PREVIOUS: { guards: 'canPrevious', actions: 'previous', target: '/relay' },
          RESET: { actions: 'reset', target: '/relay' },
        },
      },
      sorry: {
        tags: ['sorry'],
        entry: 'timeout',
        on: {
          NEXT: [
            { guards: 'lastRevealed', target: '/done' },
            { guards: 'canNext', actions: 'next', target: '/relay' },
          ],
          PREVIOUS: { guards: 'canPrevious', actions: 'previous', target: '/relay' },
          RESET: { actions: 'reset', target: '/relay' },
        },
      },
      done: {
        tags: ['done'],
        on: { RESET: { actions: 'reset', target: '/relay' } },
      },
    },
  },
  {
    context,
    pContext,
    eventsMap: type(({ union, array, use }) => ({
      SELECT: 'number',
      REVEAL: 'never',
      NEXT: 'never',
      PREVIOUS: 'never',
      RESET: 'never',
      SET_DELAY: union('number', 'undefined'),
      CHANGE_BANK: array(use(question)),
    })),
    sync: true,
  },
);

/**
 * Action type derived from -- type {@linkcode Action2} for the quiz
 * {@linkcode contract}.
 */
export type Action = Action2<typeof contract>;
