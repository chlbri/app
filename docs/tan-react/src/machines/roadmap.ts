import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

/**
 * The six stages of the "contract → app" pipeline, one machine state each.
 *
 * The roadmap section of the documentation home page is driven by this machine:
 * - `after AUTO` advances automatically (a delayed transition),
 * - `NEXT` / `PREV` navigate manually, and wrap around the cycle,
 * - `CONTRACT`, `GENERATE`, `OPTIONS`, `MACHINE`, `SERVICE` and `APP`
 *   jump directly to their stage from anywhere,
 * - the `tick` action counts every observed transition in the context,
 *   proving that `assign` runs on each move.
 */
export const ROADMAP_STAGES = [
  'contract',
  'generate',
  'options',
  'machine',
  'service',
  'app',
] as const;

export type RoadmapStage = (typeof ROADMAP_STAGES)[number];

export const roadmapMachine = createMachine(
  {
    initial: 'contract',
    on: {
      CONTRACT: '/contract',
      GENERATE: '/generate',
      OPTIONS: '/options',
      MACHINE: '/machine',
      SERVICE: '/service',
      APP: '/app',
    },
    states: {
      contract: {
        tags: ['stage_contract'],
        after: { AUTO: { target: '/generate', actions: 'tick' } },
        on: {
          NEXT: { target: '/generate', actions: 'tick' },
          PREV: { target: '/app', actions: 'tick' },
        },
      },
      generate: {
        tags: ['stage_generate'],
        after: { AUTO: { target: '/options', actions: 'tick' } },
        on: {
          NEXT: { target: '/options', actions: 'tick' },
          PREV: { target: '/contract', actions: 'tick' },
        },
      },
      options: {
        tags: ['stage_options'],
        after: { AUTO: { target: '/machine', actions: 'tick' } },
        on: {
          NEXT: { target: '/machine', actions: 'tick' },
          PREV: { target: '/generate', actions: 'tick' },
        },
      },
      machine: {
        tags: ['stage_machine'],
        after: { AUTO: { target: '/service', actions: 'tick' } },
        on: {
          NEXT: { target: '/service', actions: 'tick' },
          PREV: { target: '/options', actions: 'tick' },
        },
      },
      service: {
        tags: ['stage_service'],
        after: { AUTO: { target: '/app', actions: 'tick' } },
        on: {
          NEXT: { target: '/app', actions: 'tick' },
          PREV: { target: '/machine', actions: 'tick' },
        },
      },
      app: {
        tags: ['stage_app'],
        after: { AUTO: { target: '/contract', actions: 'tick' } },
        on: {
          NEXT: { target: '/contract', actions: 'tick' },
          PREV: { target: '/service', actions: 'tick' },
        },
      },
    },
  },
  {
    context: type({ ticks: 'number' }),
    eventsMap: type({
      NEXT: 'never',
      PREV: 'never',
      CONTRACT: 'never',
      GENERATE: 'never',
      OPTIONS: 'never',
      MACHINE: 'never',
      SERVICE: 'never',
      APP: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: { tick: assign('ticks', ({ context }) => context.ticks + 1) },
  delays: { AUTO: 10_000 },
}));

export type RoadmapService = SyncInterpreterFrom<typeof roadmapMachine>;
