import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the wizard machine.
 */
export const context = type({
  name: 'string',
  email: 'string',
  role: 'string',
  submittedAt: 'string',
  message: 'string',
});

/** Inferred public Wizard machine context. */
export type WizardContext = inferT<typeof context>;
