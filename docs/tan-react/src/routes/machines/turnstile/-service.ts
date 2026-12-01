import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { turnstileMachine } from './-machine';

export type TurnstileService = SyncInterpreterFrom<typeof turnstileMachine>;

export const createTurnstileService = () =>
  interpret(turnstileMachine, {
    context: {
      entries: 0,
      alerts: 0,
      message: 'Gate locked. Tap a card or try to push.',
    },
  });
