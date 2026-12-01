import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

/**
 * The playground machine of the documentation home page.
 *
 * It demonstrates, in one tiny config:
 * - states and tags (`ready`, `busy`, `done`, `failed`),
 * - an event-driven transition gated by a guard (`FETCH` / `canFetch`),
 * - a delayed transition (`after RESOLVE`) that the CANCEL and FAIL paths
 *   can short-circuit — leaving `loading` cancels the pending timer,
 * - context updates through `assign` actions only.
 */
export const docsMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['ready'],
        on: {
          FETCH: [
            { guards: 'canFetch', target: '/loading', actions: ['tick', 'stamp'] },
            { actions: ['signal'], guards: 'noRetry' },
            { actions: 'tick' },
          ],
          RESET: { actions: ['clearResult', 'resetAttempts'] },
        },
      },
      loading: {
        tags: ['busy'],
        after: { RESOLVE: { target: '/success', actions: ['setResult'] } },
        on: {
          CANCEL: { target: '/idle', actions: ['markCancelled'] },
          FAIL: { target: '/error', actions: ['markError'] },
        },
      },
      success: {
        tags: ['done'],
        on: {
          RESET: { target: '/idle', actions: ['clearResult', 'resetAttempts'] },
        },
      },
      error: {
        tags: ['failed'],
        on: {
          RETRY: [
            { target: '/loading', actions: ['tick', 'stamp'], guards: 'canFetch' },
            { actions: ['signal'], guards: 'noRetry' },
            { actions: 'tick' },
          ],
          RESET: { target: '/idle', actions: ['clearResult', 'resetAttempts'] },
        },
      },
    },
  },
  {
    context: type({ attempts: 'number', result: 'string', startedAt: 'string' }),
    eventsMap: type({
      FETCH: 'never',
      CANCEL: 'never',
      FAIL: 'never',
      RETRY: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    tick: assign('attempts', ({ context }) => context.attempts + 1),
    stamp: assign('startedAt', () => new Date().toISOString()),
    setResult: assign(
      'result',
      () => 'RESOLVE fired — the delayed transition completed by itself',
    ),
    markCancelled: assign(
      'result',
      () => 'CANCEL left loading — the timer was discarded',
    ),
    markError: assign('result', () => 'FAIL short-circuited the delayed transition'),
    clearResult: assign('result', () => ''),
    resetAttempts: assign('attempts', () => 0),
  },
  guards: {
    canFetch: ({ context }) => context.attempts < 3,
    noRetry: ({ context }) => context.attempts >= 4,
  },
  delays: { RESOLVE: 5_000 },
}));

export type DocsService = SyncInterpreterFrom<typeof docsMachine>;
