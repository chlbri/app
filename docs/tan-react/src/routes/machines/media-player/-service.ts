import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { mediaPlayerMachine } from './-machine';

/**
 * Interpreter service type for the {@linkcode mediaPlayerMachine} transport.
 */
export type MediaPlayerService = SyncInterpreterFrom<typeof mediaPlayerMachine>;

/**
 * Creates a fresh media player interpreter seeded with the first track and
 * mid-range volume.
 *
 * @returns A new type {@linkcode MediaPlayerService} starting in the stopped transport.
 */
export const createMediaPlayerService = () =>
  interpret(mediaPlayerMachine, {
    context: { track: 1, volume: 6, plays: 0, message: 'No transport. Press play.' },
  });
