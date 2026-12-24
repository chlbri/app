import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Wizard contract: a step is a state, a validation is a guard.
 */
export default createContract(
  'wizard',
  {
    initial: 'step1',
    on: { RESET: { target: '/step1', actions: 'reset' } },
    states: {
      step1: {
        tags: ['step', 'identity'],
        on: {
          SET_NAME: { actions: 'setName' },
          NEXT: { guards: 'nameValid', target: '/step2' },
        },
      },
      step2: {
        tags: ['step', 'contact'],
        on: {
          SET_EMAIL: { actions: 'setEmail' },
          NEXT: { guards: 'emailValid', target: '/step3' },
          BACK: { target: '/step1' },
        },
      },
      step3: {
        tags: ['step', 'role'],
        on: {
          SET_ROLE: { actions: 'setRole' },
          NEXT: { guards: 'roleValid', target: '/review' },
          BACK: { target: '/step2' },
        },
      },
      review: {
        tags: ['step', 'review'],
        on: {
          SUBMIT: { guards: 'allValid', target: '/submitted', actions: 'stamp' },
          BACK: { target: '/step3' },
        },
      },
      submitted: { tags: ['done'] },
    },
  },
  {
    context,
    eventsMap: type({
      SET_NAME: 'string',
      SET_EMAIL: 'string',
      SET_ROLE: 'string',
      NEXT: 'never',
      BACK: 'never',
      SUBMIT: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
);
