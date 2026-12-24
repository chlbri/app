import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { ThermostatMachine } from '@bemedev/machines/thermostat';

/**
 * Interpreter service type for the {@linkcode ThermostatMachine}.
 */
export type ThermostatService = SyncInterpreterFrom<typeof ThermostatMachine>;

/**
 * Creates a fresh thermostat interpreter seeded with a room at 20.5 °C and a
 * 22.0 °C target.
 *
 * @returns A new type {@linkcode ThermostatService} in the idle mode.
 */
export const createThermostatService = () =>
  interpret(ThermostatMachine, {
    context: {
      current: 20.5,
      target: 22,
      mode: 'idle',
      cycles: 0,
      message: 'Room at 20.5 °C. Target is 22.0 °C.',
    },
  });
