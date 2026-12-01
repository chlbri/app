import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { wizardMachine } from './-machine';

export type WizardService = SyncInterpreterFrom<typeof wizardMachine>;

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
