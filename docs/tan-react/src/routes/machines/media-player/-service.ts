import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { mediaPlayerMachine } from './-machine';

export type MediaPlayerService = SyncInterpreterFrom<typeof mediaPlayerMachine>;

export const createMediaPlayerService = () =>
  interpret(mediaPlayerMachine, {
    context: { track: 1, volume: 6, plays: 0, message: 'No transport. Press play.' },
  });
