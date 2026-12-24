import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the traffic-light machine.
 */
export const context = type({ switches: 'number', emergencies: 'number' });

/** Inferred public TrafficLight machine context. */
export type TrafficLightContext = inferT<typeof context>;
