import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';
import { trackAt } from './tracks';

/**
 * Media player state machine built on the media-player contract.
 */
export const MediaPlayerMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      play: assign(({ context }) => ({
        ...context,
        plays: context.plays + 1,
        message: 'Transport rolling. The room is yours.',
      })),
      pause: assign('message', () => 'Held in place. The needle is still down.'),
      stop: assign('message', () => 'Stopped. The track is rewound.'),
      next: assign('track', ({ context }) => (context.track % 4) + 1),
      previous: assign('track', ({ context }) => ((context.track + 2) % 4) + 1),
      autoNext: assign(({ context }) => ({
        ...context,
        track: (context.track % 4) + 1,
        message: 'Track ended by itself — the machine advanced the queue.',
      })),
      louder: assign('volume', ({ context }) => Math.min(10, context.volume + 1)),
      quieter: assign('volume', ({ context }) => Math.max(0, context.volume - 1)),
    },
    delays: { TRACK_END: ({ context }) => trackAt(context.track).duration * 1_000 },
  }),
);
