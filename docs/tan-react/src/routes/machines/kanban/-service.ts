import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { kanbanMachine } from './-machine';

export type KanbanService = SyncInterpreterFrom<typeof kanbanMachine>;

export const createKanbanService = () =>
  interpret(kanbanMachine, {
    context: {
      task: 'Machine gallery',
      moves: 0,
      message: 'Ticket parked in backlog. Pull it when ready.',
    },
  });
