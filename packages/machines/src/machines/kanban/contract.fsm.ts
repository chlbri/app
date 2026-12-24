import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Kanban contract: the board is the transition map.
 */
export default createContract(
  'kanban',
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
    context,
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
);
