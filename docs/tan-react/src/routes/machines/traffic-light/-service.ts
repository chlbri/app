import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { trafficLightMachine } from './-machine';

export type TrafficLightService = SyncInterpreterFrom<typeof trafficLightMachine>;

export const createTrafficLightService = () =>
  interpret(trafficLightMachine, { context: { switches: 0, emergencies: 0 } });
