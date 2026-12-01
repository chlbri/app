import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { kanbanMachine } from './-machine';

/**
 * Interpreter service type for the {@linkcode kanbanMachine} board.
 */
export type KanbanService = SyncInterpreterFrom<typeof kanbanMachine>;

/**
 * Creates a fresh kanban interpreter seeded with a parked ticket.
 *
 * @returns A new type {@linkcode KanbanService} starting in the backlog column.
 */
export const createKanbanService = () =>
  interpret(kanbanMachine, {
    context: {
      task: 'Machine gallery',
      moves: 0,
      message: 'Ticket parked in backlog. Pull it when ready.',
    },
  });
