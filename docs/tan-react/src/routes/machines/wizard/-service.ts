import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { wizardMachine } from './-machine';

/**
 * Interpreter service type for the {@linkcode wizardMachine} form.
 */
export type WizardService = SyncInterpreterFrom<typeof wizardMachine>;

/**
 * Creates a fresh wizard interpreter with an empty profile at the first step.
 *
 * @returns A new type {@linkcode WizardService} ready to collect a name.
 */
export const createWizardService = () =>
  interpret(wizardMachine, {
    context: {
      name: '',
      email: '',
      role: '',
      submittedAt: '',
      message: 'Form ready. A step at a time.',
    },
  });
