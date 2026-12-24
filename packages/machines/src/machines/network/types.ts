import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the network machine.
 */
export const context = type({
  attempts: 'number',
  packets: 'number',
  latency: 'number',
  message: 'string',
});

/** Inferred public network machine context. */
export type NetworkContext = inferT<typeof context>;
