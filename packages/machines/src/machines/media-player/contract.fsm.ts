import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Media player contract: transport is a state, metadata is context.
 */
export default createContract(
  'media-player',
  {
    initial: 'stopped',
    on: { VOLUME_UP: { actions: 'louder' }, VOLUME_DOWN: { actions: 'quieter' } },
    states: {
      stopped: {
        tags: ['transport', 'stopped'],
        on: {
          PLAY: { target: '/playing', actions: 'play' },
          NEXT_TRACK: { actions: 'next' },
          PREV_TRACK: { actions: 'previous' },
        },
      },
      playing: {
        tags: ['transport', 'playing'],
        after: { TRACK_END: { target: '/advancing', actions: 'autoNext' } },
        on: {
          PAUSE: { target: '/paused', actions: 'pause' },
          STOP: { target: '/stopped', actions: 'stop' },
          NEXT_TRACK: { target: '/advancing', actions: 'next' },
          PREV_TRACK: { target: '/advancing', actions: 'previous' },
        },
      },
      advancing: { tags: ['transport', 'playing'], always: '/playing' },
      paused: {
        tags: ['transport', 'paused'],
        on: {
          PLAY: { target: '/playing', actions: 'play' },
          STOP: { target: '/stopped', actions: 'stop' },
          NEXT_TRACK: { actions: 'next' },
          PREV_TRACK: { actions: 'previous' },
        },
      },
    },
  },
  {
    context,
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
);
