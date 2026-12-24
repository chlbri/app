import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the media player machine.
 */
export const context = type({
  track: 'number',
  volume: 'number',
  plays: 'number',
  message: 'string',
});

/** Inferred public media player machine context. */
export type MediaPlayerContext = inferT<typeof context>;
