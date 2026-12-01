import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { trafficLightMachine } from './-machine';

/**
 * Interpreter service type for the {@linkcode trafficLightMachine}.
 */
export type TrafficLightService = SyncInterpreterFrom<typeof trafficLightMachine>;

/**
 * Creates a fresh traffic-light interpreter with zeroed switch and emergency
 * counters.
 *
 * @returns A new type {@linkcode TrafficLightService} starting in the red phase.
 */
export const createTrafficLightService = () =>
  interpret(trafficLightMachine, { context: { switches: 0, emergencies: 0 } });
