import { ActionFnFrom, createMachine, type } from '@bemedev/app';

import { buildView, resetStore, revealStore } from './session';
import { context, pContext } from './types';

const _machine = createMachine(
  'quiz',
  {
    initial: 'idle',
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
    eventsMap: type(({ union }) => ({
      SELECT: 'number',
      REVEAL: 'never',
      NEXT: 'never',
      PREVIOUS: 'never',
      RESET: 'never',
      SET_DELAY: union('number', 'undefined'),
    })),
    sync: true,
  },
);

export const machine = _machine
  .provide(({ assign, action }) => ({
    actions: { view: assign(buildView) },
    plugins: {
      reveal: (reveal: boolean) => {
        return action(({ pContext }) => revealStore(pContext, reveal));
      },
    },
  }))
  .provide(
    (
      { batch },
      {
        _legacy: {
          actions: { view },
        },
      },
    ) => {
      type Actions = ActionFnFrom<typeof _machine>;

      return {
        plugins: { rebatch: (...actions: Actions[]) => batch(...actions, view) },
      };
    },
  )
  .provideOptions(
    (
      { action },
      {
        _legacy: {
          plugins: { rebatch, reveal },
        },
      },
    ) => {
      return {
        actions: {
          select: rebatch(
            action({
              SELECT: ({ pContext, payload }) => {
                const answer = pContext.answers[pContext.index];
                if (!answer || answer.revealed) return;
                pContext.answers[pContext.index] = { ...answer, choice: payload };
              },
            }),
          ),

          reveal: rebatch(reveal(true)),
          timeout: rebatch(reveal(false)),

          next: rebatch(
            action(({ pContext }) => {
              pContext.index = Math.min(
                pContext.index + 1,
                Math.max(pContext.session.length - 1, 0),
              );
            }),
          ),

          previous: rebatch(
            action(({ pContext }) => {
              pContext.index = Math.max(pContext.index - 1, 0);
            }),
          ),

          reset: rebatch(action(resetStore)),
        },

        guards: {
          canSelect: ({ pContext }) => {
            const current = pContext.answers[pContext.index];
            return !!current && !current.revealed;
          },

          canReveal: ({ pContext }) => {
            const current = pContext.answers[pContext.index];
            return !!current && !current.revealed && current.choice >= 0;
          },

          canNext: ({ pContext }) => {
            const current = pContext.answers[pContext.index];

            return (
              !!current &&
              current.revealed &&
              pContext.index < pContext.session.length - 1
            );
          },

          lastRevealed: ({ pContext }) => {
            const current = pContext.answers[pContext.index];

            return (
              !!current &&
              current.revealed &&
              pContext.index >= pContext.session.length - 1
            );
          },

          canPrevious: ({ pContext }) => pContext.index > 0,
          hasDelay: ({ pContext }) => !!pContext.delay,
        },

        delays: { TIMEOUT: ({ pContext }) => pContext.delay ?? -1 },
      };
    },
  );
