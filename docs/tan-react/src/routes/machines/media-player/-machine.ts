import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A four-track media player.
 *
 * The philosophy of this machine: **transport is a state, metadata is
 * context**. Whether the media is moving is not a property of the track; it
 * is the difference between `playing` and `paused`. The track index and the
 * volume ride along in context, updated only by `assign`.
 */
export const mediaPlayerMachine = createMachine(
  {
    initial: 'stopped',
    on: {
      NEXT_TRACK: { actions: 'next' },
      PREV_TRACK: { actions: 'previous' },
      VOLUME_UP: { actions: 'louder' },
      VOLUME_DOWN: { actions: 'quieter' },
    },
    states: {
      stopped: {
        tags: ['transport', 'stopped'],
        on: { PLAY: { target: '/playing', actions: 'play' } },
      },
      playing: {
        tags: ['transport', 'playing'],
        after: { TRACK_END: { target: '/playing', actions: 'autoNext' } },
        on: {
          PAUSE: { target: '/paused', actions: 'pause' },
          STOP: { target: '/stopped', actions: 'stop' },
        },
      },
      paused: {
        tags: ['transport', 'paused'],
        on: {
          PLAY: { target: '/playing', actions: 'play' },
          STOP: { target: '/stopped', actions: 'stop' },
        },
      },
    },
  },
  {
    context: type({
      track: 'number',
      volume: 'number',
      plays: 'number',
      message: 'string',
    }),
    eventsMap: type({
      PLAY: 'never',
      PAUSE: 'never',
      STOP: 'never',
      NEXT_TRACK: 'never',
      PREV_TRACK: 'never',
      VOLUME_UP: 'never',
      VOLUME_DOWN: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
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
  delays: { TRACK_END: 12_000 },
}));
