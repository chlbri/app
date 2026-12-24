import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { MediaPlayerMachine } from '@bemedev/machines/media-player';

/**
 * Interpreter service type for the {@linkcode MediaPlayerMachine} transport.
 */
export type MediaPlayerService = SyncInterpreterFrom<typeof MediaPlayerMachine>;

/**
 * Creates a fresh media player interpreter seeded with the first track and
 * mid-range volume.
 *
 * @returns A new type {@linkcode MediaPlayerService} starting in the stopped transport.
 */
export const createMediaPlayerService = () =>
  interpret(MediaPlayerMachine, {
    context: { track: 1, volume: 6, plays: 0, message: 'No transport. Press play.' },
  });
