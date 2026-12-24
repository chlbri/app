import { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the kanban machine.
 */
export const context = type({ task: 'string', moves: 'number', message: 'string' });

/** Inferred public kanban machine context. */
export type KanbanContext = inferT<typeof context>;
