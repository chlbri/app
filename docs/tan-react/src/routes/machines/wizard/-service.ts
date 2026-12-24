import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { WizardMachine } from '@bemedev/machines/wizard';

/**
 * Interpreter service type for the {@linkcode WizardMachine} form.
 */
export type WizardService = SyncInterpreterFrom<typeof WizardMachine>;

/**
 * Creates a fresh wizard interpreter with an empty profile at the first step.
 *
 * @returns A new type {@linkcode WizardService} ready to collect a name.
 */
export const createWizardService = () =>
  interpret(WizardMachine, {
    context: {
      name: '',
      email: '',
      role: '',
      submittedAt: '',
      message: 'Form ready. A step at a time.',
    },
  });
