import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A single kanban ticket.
 *
 * The philosophy of this machine: **the board is the transition map**.
 * A card cannot jump from backlog to done; it must occupy each column in
 * order, and blocking is a branch that only returns to `inProgress`.
 */
export const kanbanMachine = createMachine(
  {
    initial: 'backlog',
    on: { RESET: { target: '/backlog', actions: 'reset' } },
    states: {
      backlog: {
        tags: ['column', 'backlog'],
        on: { START: { target: '/inProgress', actions: 'start' } },
      },
      inProgress: {
        tags: ['column', 'inProgress'],
        on: {
          BLOCK: { target: '/blocked', actions: 'block' },
          REVIEW: { target: '/inReview', actions: 'review' },
        },
      },
      blocked: {
        tags: ['column', 'blocked'],
        on: { UNBLOCK: { target: '/inProgress', actions: 'unblock' } },
      },
      inReview: {
        tags: ['column', 'inReview'],
        on: {
          APPROVE: { target: '/done', actions: 'approve' },
          REOPEN: { target: '/inProgress', actions: 'reopen' },
        },
      },
      done: {
        tags: ['column', 'done'],
        on: { REOPEN: { target: '/inReview', actions: 'reopenDone' } },
      },
    },
  },
  {
    context: type({ task: 'string', moves: 'number', message: 'string' }),
    eventsMap: type({
      START: 'never',
      BLOCK: 'never',
      UNBLOCK: 'never',
      REVIEW: 'never',
      APPROVE: 'never',
      REOPEN: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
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
}));
