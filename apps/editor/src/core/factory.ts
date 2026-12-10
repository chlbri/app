import { createId } from './ids';
import { childrenOf } from './paths';
import type { GraphState, MachineDocument } from './types';

const uniqueName = (base: string, siblings: GraphState[]): string => {
  const names = new Set(siblings.map(state => state.name));
  if (!names.has(base)) return base;

  let index = 2;
  while (names.has(`${base}_${index}`)) index++;
  return `${base}_${index}`;
};

/**
 * Builds a child state with a sibling-unique name.
 *
 * The parent kind is not changed here: the `ADD_STATE` reducer promotes an
 * atomic parent to `compound` when it receives its first child.
 */
export const createChildState = (
  document: MachineDocument,
  parentId: string,
  kind: GraphState['kind'] = 'atomic',
): GraphState => {
  const siblings = childrenOf(document, parentId);

  return {
    id: createId('state'),
    name: uniqueName(kind === 'atomic' ? 'state' : 'container', siblings),
    parentId,
    kind,
    entry: [],
    exit: [],
    tags: [],
  };
};
