import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A three-step profile wizard.
 *
 * The philosophy of this machine: **a step is a state, a validation is a
 * guard**. The form cannot skip ahead because `NEXT` is refused until the
 * active step is valid; the review step is the only place where `SUBMIT`
 * exists at all.
 */
export const wizardMachine = createMachine(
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
    context: type({
      name: 'string',
      email: 'string',
      role: 'string',
      submittedAt: 'string',
      message: 'string',
    }),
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
).provideOptions(({ assign }) => ({
  actions: {
    setName: assign('name', { SET_NAME: ({ payload }) => payload }),
    setEmail: assign('email', { SET_EMAIL: ({ payload }) => payload }),
    setRole: assign('role', { SET_ROLE: ({ payload }) => payload }),
    stamp: assign(({ context }) => ({
      ...context,
      submittedAt: '2026 · validated locally',
      message: 'Profile submitted. No request left the browser.',
    })),
    reset: assign(() => ({
      name: '',
      email: '',
      role: '',
      submittedAt: '',
      message: 'Form cleared. Start with your name.',
    })),
  },
  guards: {
    nameValid: ({ context }) => context.name.trim().length >= 2,
    emailValid: ({ context }) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(context.email),
    roleValid: ({ context }) => context.role !== '',
    allValid: ({ context }) =>
      context.name.trim().length >= 2 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(context.email) &&
      context.role !== '',
  },
}));
