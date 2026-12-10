import { childrenOf, stateById } from './paths';
import type { MachineDocument } from './types';

export type StateStats = { states: number; events: number; activities: number };

/**
 * Counts the top-level entries of an `activities` value.
 *
 * Activities can be stored as an array, a keyed object or a single value.
 */
export const countActivities = (activities: unknown): number => {
  if (activities === undefined || activities === null) return 0;
  if (Array.isArray(activities)) return activities.length;
  if (typeof activities === 'object') {
    return Object.keys(activities as Record<string, unknown>).length;
  }
  return 1;
};

/** Stats for a single state: direct children, outgoing transitions, activities. */
export const stateStatsOf = (
  document: MachineDocument,
  stateId: string,
): StateStats => ({
  states: childrenOf(document, stateId).length,
  events: document.transitions.filter(transition => transition.sourceId === stateId)
    .length,
  activities: countActivities(stateById(document, stateId)?.activities),
});

const isInSubtree = (
  document: MachineDocument,
  stateId: string,
  rootId: string,
): boolean => {
  let current = stateById(document, stateId);

  while (current?.parentId !== undefined) {
    if (current.parentId === rootId) return true;
    current = stateById(document, current.parentId);
  }

  return false;
};

/**
 * Aggregate stats for the whole subtree below a container.
 *
 * Used by the dashed frame so the overview shows the machine totals rather
 * than only the root-level entries.
 */
export const subtreeStatsOf = (
  document: MachineDocument,
  containerId: string,
): StateStats => {
  const states = document.states.filter(state =>
    isInSubtree(document, state.id, containerId),
  );
  const ids = new Set(states.map(state => state.id));

  return {
    states: states.length,
    events: document.transitions.filter(transition => ids.has(transition.sourceId))
      .length,
    activities: states.reduce(
      (total, state) => total + countActivities(state.activities),
      0,
    ),
  };
};
