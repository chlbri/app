import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { thermostatMachine } from './-machine';

/**
 * Interpreter service type for the {@linkcode thermostatMachine}.
 */
export type ThermostatService = SyncInterpreterFrom<typeof thermostatMachine>;

/**
 * Creates a fresh thermostat interpreter seeded with a room at 20.5 °C and a
 * 22.0 °C target.
 *
 * @returns A new type {@linkcode ThermostatService} in the idle mode.
 */
export const createThermostatService = () =>
  interpret(thermostatMachine, {
    context: {
      current: 20.5,
      target: 22,
      mode: 'idle',
      cycles: 0,
      message: 'Room at 20.5 °C. Target is 22.0 °C.',
    },
  });
