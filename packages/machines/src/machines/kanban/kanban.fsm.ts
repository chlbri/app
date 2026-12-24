import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Kanban state machine built on the kanban contract.
 */
export const KanbanMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      start: assign(({ context }) => ({
        ...context,
        moves: context.moves + 1,
        message: 'Ticket pulled into progress. WIP limit acknowledged.',
      })),
      block: assign(({ context }) => ({
        ...context,
        moves: context.moves + 1,
        message: 'Blocked on a dependency. The column is honest about it.',
      })),
      unblock: assign(({ context }) => ({
        ...context,
        moves: context.moves + 1,
        message: 'Dependency cleared. Back in progress.',
      })),
      review: assign(({ context }) => ({
        ...context,
        moves: context.moves + 1,
        message: 'Review requested. A second pair of eyes.',
      })),
      approve: assign(({ context }) => ({
        ...context,
        moves: context.moves + 1,
        message: 'Approved. The ticket reached its terminal column.',
      })),
      reopen: assign(({ context }) => ({
        ...context,
        moves: context.moves + 1,
        message: 'Review returned the ticket to progress.',
      })),
      reopenDone: assign(({ context }) => ({
        ...context,
        moves: context.moves + 1,
        message: 'Reopened. The card goes back to review, not to the backlog.',
      })),
      reset: assign(({ context }) => ({
        ...context,
        moves: 0,
        message: 'Board reset. A fresh ticket waits in backlog.',
      })),
    },
  }),
);
