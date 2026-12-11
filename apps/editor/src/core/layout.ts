import { childrenOf } from './paths';
import type {
  GraphState,
  InitialMarker,
  LayoutResult,
  MachineDocument,
  Rect,
} from './types';

const NODE_WIDTH = 240;
// Compact card: title at the top, then a `space-x-6` (1.5rem = 24px) gap before
// the badges row, with 10px of breathing room below it.
const NODE_HEIGHT = 76;
const GAP_X = 140;
const GAP_Y = 80;

const rankNodes = (
  document: MachineDocument,
  focusId: string,
  children: GraphState[],
): Map<string, number> => {
  const ids = new Set(children.map(child => child.id));
  const adjacency = new Map<string, string[]>();
  for (const child of children) adjacency.set(child.id, []);

  const visibleAncestorId = (stateId: string): string | undefined => {
    let current = document.states.find(state => state.id === stateId);
    while (current) {
      if (current.parentId === focusId) return current.id;
      if (current.parentId === undefined) return undefined;
      current = document.states.find(state => state.id === current!.parentId);
    }
    return undefined;
  };

  for (const transition of document.transitions) {
    if (!transition.targetId) continue;

    const sourceVisible = ids.has(transition.sourceId);
    const sourceAnchor = sourceVisible
      ? transition.sourceId
      : visibleAncestorId(transition.sourceId);

    const targetVisible = ids.has(transition.targetId);
    const targetAnchor = targetVisible
      ? transition.targetId
      : visibleAncestorId(transition.targetId);

    if (!sourceAnchor || !targetAnchor || sourceAnchor === targetAnchor) continue;
    adjacency.get(sourceAnchor)?.push(targetAnchor);
  }

  const focus = document.states.find(state => state.id === focusId);
  const initial =
    children.find(child => child.id === focus?.initialChildId) ?? children[0];

  const ranks = new Map<string, number>();
  if (!initial) return ranks;

  const queue: Array<{ id: string; rank: number }> = [{ id: initial.id, rank: 0 }];
  ranks.set(initial.id, 0);

  while (queue.length > 0) {
    const { id, rank } = queue.shift()!;

    for (const next of adjacency.get(id) ?? []) {
      if (ranks.has(next)) continue;
      ranks.set(next, rank + 1);
      queue.push({ id: next, rank: rank + 1 });
    }
  }

  for (const child of children) {
    if (!ranks.has(child.id)) ranks.set(child.id, 0);
  }

  return ranks;
};

export const computeLayout = (
  document: MachineDocument,
  focusId: string,
): LayoutResult => {
  const children = childrenOf(document, focusId);
  const ranks = rankNodes(document, focusId, children);

  const groups = new Map<number, GraphState[]>();
  for (const child of children) {
    const rank = ranks.get(child.id) ?? 0;
    const list = groups.get(rank) ?? [];
    list.push(child);
    groups.set(rank, list);
  }

  const orderedRanks = [...groups.keys()].sort((a, b) => a - b);
  const maxRows = Math.max(
    1,
    ...orderedRanks.map(rank => groups.get(rank)?.length ?? 0),
  );

  const rects = new Map<string, Rect>();
  let maxX = 0;
  let maxY = 0;

  for (const rank of orderedRanks) {
    const group = groups.get(rank) ?? [];
    const offsetY = ((maxRows - group.length) * (NODE_HEIGHT + GAP_Y)) / 2;

    group.forEach((state, index) => {
      const rect: Rect = {
        x: rank * (NODE_WIDTH + GAP_X),
        y: offsetY + index * (NODE_HEIGHT + GAP_Y),
        width: NODE_WIDTH,
        height: NODE_HEIGHT,
      };
      rects.set(state.id, rect);
      maxX = Math.max(maxX, rect.x + rect.width);
      maxY = Math.max(maxY, rect.y + rect.height);
    });
  }

  const focus = document.states.find(state => state.id === focusId);

  const markerFor = (stateId: string, rect: Rect): InitialMarker => ({
    stateId,
    from: { x: rect.x - 28, y: rect.y - 34 },
    to: { x: rect.x + 18, y: rect.y },
  });

  // Parallel containers have no single initial child: every region carries
  // its own initial marker so their concurrent entry points stay explicit.
  const initials: InitialMarker[] = [];
  if (focus?.kind === 'parallel') {
    for (const child of children) {
      const rect = rects.get(child.id);
      if (rect) initials.push(markerFor(child.id, rect));
    }
  } else {
    const initialState = children.find(child => child.id === focus?.initialChildId);
    const initialRect = initialState ? rects.get(initialState.id) : undefined;
    if (initialState && initialRect) {
      initials.push(markerFor(initialState.id, initialRect));
    }
  }

  return {
    rects,
    bounds: { x: 0, y: 0, width: Math.max(maxX, 1), height: Math.max(maxY, 1) },
    initial: initials[0] ?? null,
    initials,
  };
};
