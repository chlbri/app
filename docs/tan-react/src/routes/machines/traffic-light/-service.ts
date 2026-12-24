import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { TrafficLightMachine } from '@bemedev/machines/traffic-light';

/**
 * Interpreter service type for the {@linkcode TrafficLightMachine}.
 */
export type TrafficLightService = SyncInterpreterFrom<typeof TrafficLightMachine>;

/**
 * Creates a fresh traffic-light interpreter with zeroed switch and emergency
 * counters.
 *
 * @returns A new type {@linkcode TrafficLightService} starting in the red phase.
 */
export const createTrafficLightService = () =>
  interpret(TrafficLightMachine, { context: { switches: 0, emergencies: 0 } });
