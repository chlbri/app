import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Wizard state machine built on the wizard contract.
 */
export const WizardMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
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
  }),
);
