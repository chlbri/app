import { createMachine } from '@bemedev/app';
import type { Action2 } from '@bemedev/app/contract';

import contract from './contract.fsm';
import { buildView, resetStore, resyncSession, revealStore } from './session';

/** Action type derived from {@linkcode Action2} for the quiz contract. */
type Action = Action2<typeof contract>;

/**
 * Quiz state machine built on the quiz {@linkcode contract}, wiring the
 * actions, guards and delays used to move through the session.
 */
export const QuizMachine = createMachine(contract)
  .provide(({ assign, action }) => ({
    actions: { view: assign(buildView) },
    plugins: {
      reveal: (reveal: boolean) => {
        return action(({ pContext, context }) =>
          revealStore(pContext, context.index, reveal),
        );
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
      { action, assign },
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
              SELECT: ({ pContext, context, payload }) => {
                const answer = pContext.answers[context.index];
                if (!answer || answer.revealed) return;
                pContext.answers[context.index] = { ...answer, choice: payload };
              },
            }),
          ),

          reveal: rebatch(reveal(true)),
          timeout: rebatch(reveal(false)),

          changeBank: action({
            CHANGE_BANK: ({ payload, pContext }) => {
              pContext.bank = payload;
            },
          }),

          resyncSession: rebatch(
            action({
              CHANGE_BANK: ({ pContext }) => {
                if (pContext.session.length === 0) return;
                pContext.session = resyncSession(pContext.session, pContext.bank);
              },
            }),
          ),

          setDelay: action({
            SET_DELAY: ({ payload, pContext }) => {
              pContext.delay = payload;
            },
          }),

          next: rebatch(
            assign('index', ({ context, pContext }) =>
              Math.min(context.index + 1, Math.max(pContext.session.length - 1, 0)),
            ),
          ),

          previous: rebatch(
            assign('index', ({ context }) => Math.max(context.index - 1, 0)),
          ),

          reset: rebatch(
            action(resetStore),
            assign('index', () => 0),
          ),
        },

        guards: {
          canSelect: ({ pContext, context }) => {
            const current = pContext.answers[context.index];
            return !!current && !current.revealed;
          },

          canReveal: ({ pContext, context }) => {
            const current = pContext.answers[context.index];
            return !!current && !current.revealed && current.choice >= 0;
          },

          canNext: ({ pContext, context }) => {
            const current = pContext.answers[context.index];

            return (
              !!current &&
              current.revealed &&
              context.index < pContext.session.length - 1
            );
          },

          lastRevealed: ({ pContext, context }) => {
            const current = pContext.answers[context.index];

            return (
              !!current &&
              current.revealed &&
              context.index >= pContext.session.length - 1
            );
          },

          canPrevious: ({ context }) => context.index > 0,
          hasDelay: ({ pContext }) => !!pContext.delay,
          isEmpty: ({ pContext }) => pContext.bank.length === 0,
        },

        delays: { TIMEOUT: ({ pContext }) => pContext.delay ?? -1 },
      };
    },
  );
