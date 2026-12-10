import { childrenOf } from './paths';
import type {
  GraphTransition,
  LayoutResult,
  MachineDocument,
  Port,
  Position,
  Rect,
  RoutedEdge,
} from './types';

const RADIUS = 14;
const LABEL_HEIGHT = 24;
const MIN_LEAD = 28;
const MIN_STUB = 15;
// Keep at least MIN_STUB px of straight line after the rounded corner.
const PORT_STUB = RADIUS + MIN_STUB;
const SAFE_MARGIN = 18;
const BEND_COST = 24;

const anchor = (rect: Rect, port: Port): Position => {
  switch (port) {
    case 'top':
      return { x: rect.x + rect.width / 2, y: rect.y };
    case 'bottom':
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height };
    case 'left':
      return { x: rect.x, y: rect.y + rect.height / 2 };
    case 'right':
      return { x: rect.x + rect.width, y: rect.y + rect.height / 2 };
  }
};

const chooseSides = (
  source: Rect,
  target: Rect,
): { sourcePort: Port; targetPort: Port } => {
  const gap = 24;
  if (target.x >= source.x + source.width + gap) {
    return { sourcePort: 'right', targetPort: 'left' };
  }
  if (target.x + target.width + gap <= source.x) {
    return { sourcePort: 'left', targetPort: 'right' };
  }
  if (target.y >= source.y + source.height + gap) {
    return { sourcePort: 'bottom', targetPort: 'top' };
  }
  return { sourcePort: 'top', targetPort: 'bottom' };
};

const labelOf = (transition: GraphTransition): string => {
  if (transition.kind === 'on') return transition.event ?? 'EVENT';
  if (transition.kind === 'after') return `after ${transition.delay ?? 'DELAY'}`;
  return 'always';
};

const pathMidpoint = (points: Position[]): Position => {
  const segments = points.slice(0, -1).map((a, index) => {
    const b = points[index + 1];
    return { a, b, length: Math.hypot(b.x - a.x, b.y - a.y) };
  });
  const total = segments.reduce((sum, segment) => sum + segment.length, 0);
  if (total === 0) return points[0] ?? { x: 0, y: 0 };

  let remaining = total / 2;
  for (const segment of segments) {
    if (remaining <= segment.length) {
      const ratio = segment.length === 0 ? 0 : remaining / segment.length;
      return {
        x: segment.a.x + (segment.b.x - segment.a.x) * ratio,
        y: segment.a.y + (segment.b.y - segment.a.y) * ratio,
      };
    }
    remaining -= segment.length;
  }

  return points[points.length - 1];
};

const selfLoopPoints = (rect: Rect): Position[] => {
  const right = anchor(rect, 'right');
  const top = anchor(rect, 'top');
  const loopX = right.x + 56;
  const loopY = rect.y - 56;
  return [
    right,
    { x: loopX, y: right.y },
    { x: loopX, y: loopY },
    { x: top.x, y: loopY },
    top,
  ];
};

const segmentIntersectsRect = (a: Position, b: Position, rect: Rect): boolean => {
  if (a.x === b.x && a.y === b.y) return false;

  if (a.y === b.y) {
    const minX = Math.min(a.x, b.x);
    const maxX = Math.max(a.x, b.x);
    return (
      a.y >= rect.y &&
      a.y <= rect.y + rect.height &&
      maxX >= rect.x &&
      minX <= rect.x + rect.width
    );
  }

  if (a.x === b.x) {
    const minY = Math.min(a.y, b.y);
    const maxY = Math.max(a.y, b.y);
    return (
      a.x >= rect.x &&
      a.x <= rect.x + rect.width &&
      maxY >= rect.y &&
      minY <= rect.y + rect.height
    );
  }

  return false;
};

const countIntersections = (points: Position[], obstacles: Rect[]): number => {
  let count = 0;
  for (let index = 0; index < points.length - 1; index++) {
    const a = points[index];
    const b = points[index + 1];
    for (const rect of obstacles) {
      if (segmentIntersectsRect(a, b, rect)) count++;
    }
  }
  return count;
};

const totalLength = (points: Position[]): number => {
  let total = 0;
  for (let index = 0; index < points.length - 1; index++) {
    total += Math.hypot(
      points[index + 1].x - points[index].x,
      points[index + 1].y - points[index].y,
    );
  }
  return total;
};

const simplify = (points: Position[]): Position[] =>
  points.filter(
    (point, index) =>
      index === 0 ||
      point.x !== points[index - 1].x ||
      point.y !== points[index - 1].y,
  );

const dedupe = (candidates: Position[][]): Position[][] => {
  const seen = new Set<string>();
  const out: Position[][] = [];
  for (const candidate of candidates) {
    const clean = simplify(candidate);
    const key = clean
      .map(point => `${Math.round(point.x)},${Math.round(point.y)}`)
      .join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out;
};

const routeCandidates = (
  source: Rect,
  target: Rect,
  sourcePort: Port,
  targetPort: Port,
  offset: number,
): Position[][] => {
  const start = anchor(source, sourcePort);
  const end = anchor(target, targetPort);
  const candidates: Position[][] = [];

  if (sourcePort === 'right' || sourcePort === 'left') {
    const direction = sourcePort === 'right' ? 1 : -1;
    const lead =
      start.x + direction * Math.max(MIN_LEAD, Math.abs(end.x - start.x) / 2);
    const midX =
      sourcePort === 'right'
        ? Math.max(lead, (start.x + end.x) / 2) + offset
        : Math.min(lead, (start.x + end.x) / 2) - offset;

    candidates.push([start, { x: midX, y: start.y }, { x: midX, y: end.y }, end]);

    candidates.push([start, { x: end.x, y: start.y }, end]);
    candidates.push([start, { x: start.x, y: end.y }, end]);
    candidates.push([
      start,
      { x: start.x + direction * MIN_LEAD + offset, y: start.y },
      { x: start.x + direction * MIN_LEAD + offset, y: end.y },
      end,
    ]);
  } else {
    const direction = sourcePort === 'bottom' ? 1 : -1;
    const lead =
      start.y + direction * Math.max(MIN_LEAD, Math.abs(end.y - start.y) / 2);
    const midY =
      sourcePort === 'bottom'
        ? Math.max(lead, (start.y + end.y) / 2) + offset
        : Math.min(lead, (start.y + end.y) / 2) - offset;

    candidates.push([start, { x: start.x, y: midY }, { x: end.x, y: midY }, end]);

    candidates.push([start, { x: start.x, y: end.y }, end]);
    candidates.push([start, { x: end.x, y: start.y }, end]);
    candidates.push([
      start,
      { x: start.x, y: start.y + direction * MIN_LEAD + offset },
      { x: end.x, y: start.y + direction * MIN_LEAD + offset },
      end,
    ]);
  }

  return dedupe(candidates);
};

const isHorizontal = (a: Position, b: Position): boolean =>
  Math.abs(a.y - b.y) < 0.01;

const isVertical = (a: Position, b: Position): boolean => Math.abs(a.x - b.x) < 0.01;

const alignmentPenalty = (
  points: Position[],
  sourcePort: Port,
  targetPort: Port,
): number => {
  let penalty = 0;
  const first = points[0];
  const second = points[1];
  const prev = points[points.length - 2];
  const last = points[points.length - 1];

  if (sourcePort === 'left' || sourcePort === 'right') {
    if (!isHorizontal(first, second)) penalty += 1_000_000;
  } else if (!isVertical(first, second)) {
    penalty += 1_000_000;
  }

  if (targetPort === 'left' || targetPort === 'right') {
    if (!isHorizontal(prev, last)) penalty += 1_000_000;
  } else if (!isVertical(prev, last)) {
    penalty += 1_000_000;
  }

  return penalty;
};

const chooseRoute = (
  candidates: Position[][],
  obstacles: Rect[],
  sourcePort: Port,
  targetPort: Port,
): Position[] => {
  let best = candidates[0] ?? [];
  let bestScore = Number.POSITIVE_INFINITY;

  for (const candidate of candidates) {
    if (candidate.length < 2) continue;
    const intersections = countIntersections(candidate, obstacles);
    const score =
      intersections * 10000 +
      totalLength(candidate) +
      alignmentPenalty(candidate, sourcePort, targetPort);
    if (score < bestScore) {
      best = candidate;
      bestScore = score;
    }
  }

  return best;
};

const inferPorts = (
  points: Position[],
  sourcePort: Port,
  targetPort: Port,
): { sourcePort: Port; targetPort: Port } => {
  const start = points[0];
  const next = points[1];
  const prev = points[points.length - 2];
  const end = points[points.length - 1];

  let inferredSource = sourcePort;
  let inferredTarget = targetPort;

  if (next) {
    if (isVertical(start, next)) {
      inferredSource = next.y < start.y ? 'top' : 'bottom';
    } else if (isHorizontal(start, next)) {
      inferredSource = next.x > start.x ? 'right' : 'left';
    }
  }

  if (prev) {
    if (isVertical(prev, end)) {
      inferredTarget = prev.y < end.y ? 'top' : 'bottom';
    } else if (isHorizontal(prev, end)) {
      inferredTarget = prev.x < end.x ? 'left' : 'right';
    }
  }

  return { sourcePort: inferredSource, targetPort: inferredTarget };
};

const ALL_PORTS: Port[] = ['right', 'left', 'top', 'bottom'];

const routeScore = (
  points: Position[],
  obstacles: Rect[],
  sourcePort: Port,
  targetPort: Port,
): number =>
  countIntersections(points, obstacles) * 1_000_000 +
  totalLength(points) +
  alignmentPenalty(points, sourcePort, targetPort);

type Direction = 0 | 1 | 2 | 3;

const DIRECTIONS: Array<{ dx: number; dy: number }> = [
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 0, dy: -1 },
];

const outwardDirection: Record<Port, Direction> = {
  right: 0,
  bottom: 1,
  left: 2,
  top: 3,
};

const opposite = (direction: Direction): Direction =>
  ((direction + 2) % 4) as Direction;

const stateKey = (x: number, y: number, direction: Direction): string =>
  `${x}|${y}|${direction}`;

const simplifyPath = (points: Position[]): Position[] => {
  const out: Position[] = [];
  for (const point of points) {
    const last = out[out.length - 1];
    if (last && last.x === point.x && last.y === point.y) continue;
    out.push(point);
  }

  for (let index = 1; index < out.length - 1;) {
    const prev = out[index - 1];
    const point = out[index];
    const next = out[index + 1];
    const collinear =
      (prev.x === point.x && point.x === next.x) ||
      (prev.y === point.y && point.y === next.y);
    if (collinear) out.splice(index, 1);
    else index++;
  }

  return out;
};

/**
 * Shortest orthogonal path on a sparse visibility grid built from the node
 * borders and the obstacle borders. Used when the direct candidates all cross
 * a state: the line is forced above or below (or around) the blocking node.
 */
const routeOnGrid = (
  source: Rect,
  target: Rect,
  sourcePort: Port,
  targetPort: Port,
  obstacles: Rect[],
): Position[] | undefined => {
  const start = anchor(source, sourcePort);
  const end = anchor(target, targetPort);
  const startOut = DIRECTIONS[outwardDirection[sourcePort]];
  const endOut = DIRECTIONS[outwardDirection[targetPort]];
  const startStub = {
    x: start.x + startOut.dx * MIN_STUB,
    y: start.y + startOut.dy * MIN_STUB,
  };
  const endStub = {
    x: end.x + endOut.dx * MIN_STUB,
    y: end.y + endOut.dy * MIN_STUB,
  };

  const xs = new Set<number>();
  const ys = new Set<number>();

  for (const rect of [source, target, ...obstacles]) {
    xs.add(rect.x);
    xs.add(rect.x + rect.width);
    xs.add(rect.x + rect.width / 2);
    ys.add(rect.y);
    ys.add(rect.y + rect.height);
    ys.add(rect.y + rect.height / 2);
  }

  for (const rect of obstacles) {
    xs.add(rect.x - SAFE_MARGIN);
    xs.add(rect.x + rect.width + SAFE_MARGIN);
    ys.add(rect.y - SAFE_MARGIN);
    ys.add(rect.y + rect.height + SAFE_MARGIN);
  }

  xs.add(start.x);
  xs.add(end.x);
  ys.add(start.y);
  ys.add(end.y);
  xs.add(startStub.x);
  xs.add(endStub.x);
  ys.add(startStub.y);
  ys.add(endStub.y);

  const xValues = [...xs].sort((a, b) => a - b);
  const yValues = [...ys].sort((a, b) => a - b);
  const xIndex = new Map(xValues.map((value, index) => [value, index]));
  const yIndex = new Map(yValues.map((value, index) => [value, index]));

  const startX = xIndex.get(startStub.x);
  const startY = yIndex.get(startStub.y);
  const endX = xIndex.get(endStub.x);
  const endY = yIndex.get(endStub.y);
  if (
    startX === undefined ||
    startY === undefined ||
    endX === undefined ||
    endY === undefined
  ) {
    return undefined;
  }

  const startDirection = outwardDirection[sourcePort];
  const forbiddenEndDirection = outwardDirection[targetPort];

  const distances = new Map<string, number>();
  const previous = new Map<string, string>();
  const positions = new Map<string, { x: number; y: number }>();
  const startKey = stateKey(startX, startY, startDirection);
  distances.set(startKey, 0);
  positions.set(startKey, startStub);

  // Small graphs: a plain priority queue over the state map is enough.
  const queue: Array<{
    key: string;
    x: number;
    y: number;
    direction: Direction;
    cost: number;
  }> = [{ key: startKey, x: startX, y: startY, direction: startDirection, cost: 0 }];

  let goalKey: string | undefined;

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const current = queue.shift()!;
    if (current.cost > (distances.get(current.key) ?? Number.POSITIVE_INFINITY)) {
      continue;
    }

    if (
      current.x === endX &&
      current.y === endY &&
      current.direction !== forbiddenEndDirection
    ) {
      goalKey = current.key;
      break;
    }

    for (let nextDirection = 0; nextDirection < 4; nextDirection++) {
      const direction = nextDirection as Direction;
      if (direction === opposite(current.direction)) continue;

      const step = DIRECTIONS[direction];
      const nextX = current.x + step.dx;
      const nextY = current.y + step.dy;
      if (nextX < 0 || nextX >= xValues.length) continue;
      if (nextY < 0 || nextY >= yValues.length) continue;

      const from = positions.get(current.key) ?? {
        x: xValues[current.x],
        y: yValues[current.y],
      };
      const to = { x: xValues[nextX], y: yValues[nextY] };
      if (to.x === from.x && to.y === from.y) continue;
      if (obstacles.some(rect => segmentIntersectsRect(from, to, rect))) {
        continue;
      }

      const nextKey = stateKey(nextX, nextY, direction);
      const length = Math.hypot(to.x - from.x, to.y - from.y);
      const cost =
        current.cost + length + (direction === current.direction ? 0 : BEND_COST);

      if (cost >= (distances.get(nextKey) ?? Number.POSITIVE_INFINITY)) {
        continue;
      }

      distances.set(nextKey, cost);
      previous.set(nextKey, current.key);
      positions.set(nextKey, to);
      queue.push({ key: nextKey, x: nextX, y: nextY, direction, cost });
    }
  }

  if (!goalKey) return undefined;

  const path: Position[] = [];
  let cursor: string | undefined = goalKey;
  while (cursor) {
    const point = positions.get(cursor);
    if (point) path.push(point);
    cursor = previous.get(cursor);
  }
  path.reverse();

  return simplifyPath([start, ...path, end]);
};

const routeAround = (
  source: Rect,
  target: Rect,
  obstacles: Rect[],
): ReverseRoute | undefined => {
  let best: ReverseRoute | undefined;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const sourcePort of ALL_PORTS) {
    for (const targetPort of ALL_PORTS) {
      const points = routeOnGrid(source, target, sourcePort, targetPort, obstacles);
      if (!points || points.length < 2) continue;

      const score = routeScore(points, obstacles, sourcePort, targetPort);
      if (score < bestScore) {
        best = { points, sourcePort, targetPort };
        bestScore = score;
      }
    }
  }

  return best;
};

const routeNormal = (
  source: Rect,
  target: Rect,
  sourcePort: Port,
  targetPort: Port,
  offset: number,
  obstacles: Rect[],
): ReverseRoute => {
  let ports = { sourcePort, targetPort };

  const build = (ports: { sourcePort: Port; targetPort: Port }): Position[] =>
    chooseRoute(
      routeCandidates(source, target, ports.sourcePort, ports.targetPort, offset),
      obstacles,
      ports.sourcePort,
      ports.targetPort,
    );

  let points = build(ports);

  // If the chosen path enters a side port vertically, or exits a side port
  // vertically, move that port to the matching top/bottom dot.
  for (let pass = 0; pass < 2; pass++) {
    const inferred = inferPorts(points, ports.sourcePort, ports.targetPort);
    if (
      inferred.sourcePort === ports.sourcePort &&
      inferred.targetPort === ports.targetPort
    ) {
      break;
    }

    ports = inferred;
    points = build(ports);
  }

  if (countIntersections(points, obstacles) === 0) return { points, ...ports };

  // The default pair forces the line through a state. Try every port pair and
  // keep the shortest route that avoids the obstacles. This is what makes an
  // edge leave from the top or the bottom dot when a state blocks its way.
  let best: ReverseRoute = { points, ...ports };
  let bestScore = routeScore(points, obstacles, ports.sourcePort, ports.targetPort);

  for (const nextSource of ALL_PORTS) {
    for (const nextTarget of ALL_PORTS) {
      if (nextSource === ports.sourcePort && nextTarget === ports.targetPort) {
        continue;
      }

      const candidatePorts = { sourcePort: nextSource, targetPort: nextTarget };
      const candidate = build(candidatePorts);
      const score = routeScore(
        candidate,
        obstacles,
        candidatePorts.sourcePort,
        candidatePorts.targetPort,
      );

      if (score < bestScore) {
        best = { points: candidate, ...candidatePorts };
        bestScore = score;
      }
    }
  }

  if (countIntersections(best.points, obstacles) === 0) return best;

  // Still blocked: build a true orthogonal path around the states. The grid
  // contains the node and obstacle borders, so the shortest valid path naturally
  // goes above or below the state that stands in the way.
  return routeAround(source, target, obstacles) ?? best;
};

type ReverseRoute = { points: Position[]; sourcePort: Port; targetPort: Port };

const chooseReverseRoute = (
  source: Rect,
  target: Rect,
  obstacles: Rect[],
): ReverseRoute => {
  // For a reverse edge (B → A when A → B exists), avoid the forward
  // corridor. The dedicated lane candidates include a stub (PORT_STUB) long
  // enough to keep a visible straight lead before the rounded corner.
  const candidates: ReverseRoute[] = [];

  const bottomStart = anchor(source, 'bottom');
  const bottomEnd = anchor(target, 'bottom');
  const bottomLaneY = Math.max(bottomStart.y, bottomEnd.y) + PORT_STUB;
  candidates.push({
    sourcePort: 'bottom',
    targetPort: 'bottom',
    points: [
      bottomStart,
      { x: bottomStart.x, y: bottomLaneY },
      { x: bottomEnd.x, y: bottomLaneY },
      bottomEnd,
    ],
  });

  const topStart = anchor(source, 'top');
  const topEnd = anchor(target, 'top');
  const topLaneY = Math.min(topStart.y, topEnd.y) - PORT_STUB;
  candidates.push({
    sourcePort: 'top',
    targetPort: 'top',
    points: [
      topStart,
      { x: topStart.x, y: topLaneY },
      { x: topEnd.x, y: topLaneY },
      topEnd,
    ],
  });

  const rightStart = anchor(source, 'right');
  const rightEnd = anchor(target, 'right');
  const rightLaneX = Math.max(rightStart.x, rightEnd.x) + PORT_STUB;
  candidates.push({
    sourcePort: 'right',
    targetPort: 'right',
    points: [
      rightStart,
      { x: rightLaneX, y: rightStart.y },
      { x: rightLaneX, y: rightEnd.y },
      rightEnd,
    ],
  });

  const leftStart = anchor(source, 'left');
  const leftEnd = anchor(target, 'left');
  const leftLaneX = Math.min(leftStart.x, leftEnd.x) - PORT_STUB;
  candidates.push({
    sourcePort: 'left',
    targetPort: 'left',
    points: [
      leftStart,
      { x: leftLaneX, y: leftStart.y },
      { x: leftLaneX, y: leftEnd.y },
      leftEnd,
    ],
  });

  let best = candidates[0];
  let bestScore = Number.POSITIVE_INFINITY;

  for (const candidate of candidates) {
    if (candidate.points.length < 2) continue;
    const score =
      countIntersections(candidate.points, obstacles) * 10000 +
      totalLength(candidate.points);
    if (score < bestScore) {
      best = candidate;
      bestScore = score;
    }
  }

  if (countIntersections(best.points, obstacles) === 0) return best;

  // No dedicated lane is free: prefer a real detour around the state over a
  // line that crosses it, even if it may overlap the forward edge.
  return routeAround(source, target, obstacles) ?? best;
};

type DisplayTransition = {
  transition: GraphTransition;
  sourceId: string;
  targetId?: string;
  boundary?: 'incoming';
};

export const routeEdges = (
  document: MachineDocument,
  layout: LayoutResult,
  focusId: string,
): Map<string, RoutedEdge> => {
  const visible = childrenOf(document, focusId);
  const ids = new Set(visible.map(state => state.id));
  const routes = new Map<string, RoutedEdge>();

  const visibleAncestorId = (stateId: string): string | undefined => {
    let current = document.states.find(state => state.id === stateId);
    while (current) {
      if (current.parentId === focusId) return current.id;
      if (current.parentId === undefined) return undefined;
      current = document.states.find(state => state.id === current!.parentId);
    }
    return undefined;
  };

  // The display collapses cross-level transitions to the visible ancestor.
  // A transition targeting a hidden child is drawn to the compound parent at
  // this level; inside the parent, it becomes a boundary entry arrow.
  const displays: DisplayTransition[] = [];

  for (const transition of document.transitions) {
    const sourceVisible = ids.has(transition.sourceId);
    const sourceAnchor = sourceVisible
      ? transition.sourceId
      : visibleAncestorId(transition.sourceId);

    if (!transition.targetId) {
      if (sourceVisible) {
        displays.push({ transition, sourceId: transition.sourceId });
      }
      continue;
    }

    const targetVisible = ids.has(transition.targetId);
    const targetAnchor = targetVisible
      ? transition.targetId
      : visibleAncestorId(transition.targetId);

    // Both endpoints are inner states of the same visible parent: the event
    // belongs inside that parent. Do not collapse it to a self-loop outside.
    if (!sourceVisible && !targetVisible && sourceAnchor === targetAnchor) {
      continue;
    }

    if (sourceAnchor && targetAnchor) {
      displays.push({ transition, sourceId: sourceAnchor, targetId: targetAnchor });
      continue;
    }

    if (!sourceAnchor && targetAnchor) {
      // Entering the focused container from outside: draw a boundary entry
      // arrow from the top of the view to the visible child.
      displays.push({
        transition,
        sourceId: targetAnchor,
        targetId: targetAnchor,
        boundary: 'incoming',
      });
    }
  }

  const pairCount = new Map<string, number>();
  const firstByPair = new Map<string, DisplayTransition>();
  const boundaryCount = new Map<string, number>();

  for (const display of displays) {
    if (display.boundary) {
      const key = display.targetId!;
      boundaryCount.set(key, (boundaryCount.get(key) ?? 0) + 1);
      continue;
    }

    const key = `${display.sourceId}->${display.targetId ?? 'internal'}`;
    pairCount.set(key, (pairCount.get(key) ?? 0) + 1);

    if (display.targetId) {
      const undirected = [display.sourceId, display.targetId].sort().join('|');
      if (!firstByPair.has(undirected)) firstByPair.set(undirected, display);
    }
  }

  const pairIndex = new Map<string, number>();
  const boundaryIndex = new Map<string, number>();

  // Inset obstacles so a segment leaving/entering a node boundary is not
  // counted as crossing that node. A segment that actually goes through the
  // node interior still intersects the inset rect.
  const obstacles = [...layout.rects.values()].map(rect => ({
    x: rect.x + 1,
    y: rect.y + 1,
    width: Math.max(0, rect.width - 2),
    height: Math.max(0, rect.height - 2),
  }));

  for (const display of displays) {
    const { transition } = display;

    if (display.boundary) {
      const targetId = display.targetId!;
      const targetRect = layout.rects.get(targetId);
      if (!targetRect) continue;

      const index = boundaryIndex.get(targetId) ?? 0;
      boundaryIndex.set(targetId, index + 1);
      const count = boundaryCount.get(targetId) ?? 1;
      const offset = (index - (count - 1) / 2) * 20;
      const x = targetRect.x + targetRect.width / 2 + offset;

      const start: Position = { x, y: layout.bounds.y - 58 };
      const end: Position = { x, y: targetRect.y };
      const points = [start, end];
      const point = pathMidpoint(points);
      const text = labelOf(transition);
      const width = Math.max(44, text.length * 7 + 18);

      routes.set(transition.id, {
        transitionId: transition.id,
        points,
        radius: RADIUS,
        label: {
          x: point.x - width / 2,
          y: point.y - LABEL_HEIGHT / 2,
          width,
          height: LABEL_HEIGHT,
        },
        sourcePort: 'top',
        targetPort: 'top',
        boundary: 'incoming',
      });
      continue;
    }

    const sourceRect = layout.rects.get(display.sourceId);
    if (!sourceRect) continue;

    const pairKey = `${display.sourceId}->${display.targetId ?? 'internal'}`;
    const index = pairIndex.get(pairKey) ?? 0;
    pairIndex.set(pairKey, index + 1);
    const count = pairCount.get(pairKey) ?? 1;
    const offset = (index - (count - 1) / 2) * 18;

    let points: Position[];
    let sourcePort: Port;
    let targetPort: Port;

    if (!display.targetId) {
      // Internal transition: small loop on the right.
      const rect = sourceRect;
      const right = anchor(rect, 'right');
      points = [
        right,
        { x: right.x + 42, y: right.y },
        { x: right.x + 42, y: rect.y + rect.height + 26 },
        { x: rect.x + rect.width / 2, y: rect.y + rect.height + 26 },
        { x: rect.x + rect.width / 2, y: rect.y + rect.height },
      ];
      sourcePort = 'right';
      targetPort = 'bottom';
    } else if (display.targetId === display.sourceId) {
      points = selfLoopPoints(sourceRect);
      sourcePort = 'right';
      targetPort = 'top';
    } else {
      const targetRect = layout.rects.get(display.targetId);
      if (!targetRect) continue;

      const undirected = [display.sourceId, display.targetId].sort().join('|');
      const first = firstByPair.get(undirected);
      const isReverse =
        !!first &&
        first.transition.id !== transition.id &&
        first.sourceId !== display.sourceId;

      if (isReverse) {
        const reverse = chooseReverseRoute(sourceRect, targetRect, obstacles);
        points = reverse.points;
        sourcePort = reverse.sourcePort;
        targetPort = reverse.targetPort;
      } else {
        const sides = chooseSides(sourceRect, targetRect);
        const route = routeNormal(
          sourceRect,
          targetRect,
          sides.sourcePort,
          sides.targetPort,
          offset,
          obstacles,
        );
        points = route.points;
        sourcePort = route.sourcePort;
        targetPort = route.targetPort;
      }
    }

    const point = pathMidpoint(points);
    const text = labelOf(transition);
    const width = Math.max(44, text.length * 7 + 18);

    routes.set(transition.id, {
      transitionId: transition.id,
      points,
      radius: RADIUS,
      label: {
        x: point.x - width / 2,
        y: point.y - LABEL_HEIGHT / 2,
        width,
        height: LABEL_HEIGHT,
      },
      sourcePort,
      targetPort,
    });
  }

  return routes;
};
