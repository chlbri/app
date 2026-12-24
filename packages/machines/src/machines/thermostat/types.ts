import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the thermostat machine.
 */
export const context = type({
  current: 'number',
  target: 'number',
  mode: 'string',
  cycles: 'number',
  message: 'string',
});

/** Inferred public Thermostat machine context. */
export type ThermostatContext = inferT<typeof context>;
