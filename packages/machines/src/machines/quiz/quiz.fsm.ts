import { createMachine } from '@bemedev/app';

import { type Action, contract } from './contract.fsm';
import { buildView, resetStore, revealStore } from './session';

/**
 * Quiz state machine built on the quiz {@linkcode contract}, wiring the
 * actions, guards and delays used to move through the session.
 */
export const machine = createMachine(contract)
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
      return {
        plugins: { rebatch: (...actions: Action[]) => batch(...actions, view) },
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

          setDelay: action({
            SET_DELAY: ({ payload, pContext }) => {
              pContext.delay = payload;
            },
          }),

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
