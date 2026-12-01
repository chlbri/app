import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { thermostatMachine } from './-machine';

export type ThermostatService = SyncInterpreterFrom<typeof thermostatMachine>;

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
