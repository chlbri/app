import type { AnyInterpreter, EventsR, inferT } from '@bemedev/app';
import { type } from '@bemedev/app';

export const StateKind = type(({ litterals }) =>
  litterals('atomic', 'compound', 'parallel'),
);

export type StateKind = inferT<typeof StateKind>;

export const Position = type(() => ({ x: 'number', y: 'number' }));
export type Position = inferT<typeof Position>;

export const Rect = type(({ intersection, use }) =>
  intersection(use(Position), { width: 'number', height: 'number' }),
);

export type Rect = inferT<typeof Rect>;

export const Port = type(({ litterals }) =>
  litterals('top', 'right', 'bottom', 'left'),
);

export type Port = inferT<typeof Port>;

export const TransitionKind = type(({ litterals }) =>
  litterals('on', 'after', 'always'),
);

export type TransitionKind = inferT<typeof TransitionKind>;

export const GraphState = type(({ array, optional, use }) => ({
  id: 'string',
  name: 'string',
  parentId: optional('string'),
  kind: use(StateKind),
  initialChildId: optional('string'),
  entry: array('string'),
  exit: array('string'),
  tags: array('string'),
  activities: optional('json'),
  actors: optional('json'),
}));
export type GraphState = inferT<typeof GraphState>;

export const GraphTransition = type(({ array, optional, use }) => ({
  id: 'string',
  sourceId: 'string',
  targetId: optional('string'),
  /** Raw path when the target could not be resolved. */
  targetPath: optional('string'),
  kind: use(TransitionKind),
  event: optional('string'),
  delay: optional('string'),
  guards: array('any'),
  actions: array('string'),
  order: 'number',
}));
export type GraphTransition = inferT<typeof GraphTransition>;

export const MachineDocument = type(({ array, optional, use, litterals }) => ({
  version: litterals(1),
  meta: {
    name: 'string',
    strict: optional('boolean'),
    longRuns: optional('boolean'),
  },
  states: array(use(GraphState)),
  transitions: array(use(GraphTransition)),
}));

export type MachineDocument = inferT<typeof MachineDocument>;

export const Selection = type(({ array }) => ({
  stateIds: array('string'),
  transitionIds: array('string'),
}));

export type Selection = inferT<typeof Selection>;

export const SimulationSnapshot = type(({ array, optional }) => ({
  running: 'boolean',
  activePaths: array('string'),
  activeStateIds: array('string'),
  activeTransitionIds: array('string'),
  possibleEvents: array('string'),
  log: array('string'),
  error: optional('string'),
}));

export type SimulationSnapshot = inferT<typeof SimulationSnapshot>;

export type SimulationService = AnyInterpreter;

export type SimulationRuntime = {
  service?: SimulationService;
  document?: MachineDocument;
  previousPaths: string[];
  unsubscribe?: () => void;
  snapshot: SimulationSnapshot;
  notify?: (snapshot: SimulationSnapshot) => void;
};

export const EditorPrivateContext = type(
  ({ array, use, fn, optional, tuple, custom }) => ({
    simulation: {
      service: optional(custom<SimulationService>()),
      document: optional(use(MachineDocument)),
      previousPaths: array('string'),
      unsubscribe: optional(fn()),
      snapshot: use(SimulationSnapshot),
      notify: optional(fn(tuple(use(SimulationSnapshot)))),
    },
  }),
);

export type EditorPrivateContext = inferT<typeof EditorPrivateContext>;

export const Viewport = type(() => ({ x: 'number', y: 'number', zoom: 'number' }));
export type Viewport = inferT<typeof Viewport>;

export const Interaction = type(({ optional, union, use, litterals }) =>
  union.discriminated(
    'mode',
    { mode: litterals('idle') },
    {
      mode: litterals('connecting'),
      sourceId: 'string',
      point: use(Position),
      targetId: optional('string'),
      sourcePort: optional(use(Port)),
    },
    { mode: litterals('panning'), start: use(Position), origin: use(Viewport) },
  ),
);

export type Interaction = inferT<typeof Interaction>;

export const History = type(({ array, use }) => ({
  past: array(use(MachineDocument)),
  future: array(use(MachineDocument)),
}));

export type History = inferT<typeof History>;

export const Diagnostic = type(({ optional, litterals }) => ({
  severity: litterals('error', 'warning'),
  code: 'string',
  message: 'string',
  stateId: optional('string'),
  transitionId: optional('string'),
}));

export type Diagnostic = inferT<typeof Diagnostic>;

export const EditorContext = type(({ array, use }) => ({
  /** Incremented on each document commit. */
  revision: 'number',
  document: use(MachineDocument),
  selection: use(Selection),
  viewport: use(Viewport),
  focusId: 'string',
  focusPath: array('string'),
  interaction: use(Interaction),
  history: use(History),
  diagnostics: array(use(Diagnostic)),
  simulation: use(SimulationSnapshot),
}));

export type EditorContext = inferT<typeof EditorContext>;

/**
 * Machine context schema.
 *
 * It mirrors {@linkcode EditorContext} but keeps the deeply recursive
 * `document` and `history` values loose so the option helpers can decompose
 * the context without hitting TypeScript's instantiation depth limit.
 */
export const EditorMachineContext = type(({ array, use, primitiveObject }) =>
  primitiveObject({
    revision: 'number',
    document: 'any',
    selection: use(Selection),
    viewport: use(Viewport),
    focusId: 'string',
    focusPath: array('string'),
    interaction: use(Interaction),
    history: 'any',
    diagnostics: array(use(Diagnostic)),
    simulation: use(SimulationSnapshot),
  }),
);

export type EditorMachineContext = inferT<typeof EditorMachineContext>;

export const EditorEvents = type(
  ({ array, optional, partial, use, primitiveObject }) =>
    primitiveObject.map({
      ADD_STATE: use(GraphState),
      UPDATE_STATE: { stateId: 'string', patch: partial(use(GraphState)) },
      DELETE_STATES: { stateIds: array('string') },
      SET_INITIAL: { parentId: 'string', childId: 'string' },
      ADD_TRANSITION: use(GraphTransition),
      UPDATE_TRANSITION: {
        transitionId: 'string',
        patch: partial(use(GraphTransition)),
      },
      DELETE_TRANSITIONS: { transitionIds: array('string') },
      SELECT: partial({ stateIds: array('string'), transitionIds: array('string') }),
      CLEAR_SELECTION: 'never',
      SET_VIEWPORT: use(Viewport),
      FOCUS_CONTAINER: { stateId: 'string' },
      FOCUS_PARENT: 'never',
      SET_FOCUS: { stateId: 'string' },
      UNDO: 'never',
      REDO: 'never',
      START_CONNECT: {
        sourceId: 'string',
        point: use(Position),
        sourcePort: optional(use(Port)),
      },
      CONNECT_MOVE: { point: use(Position), targetId: optional('string') },
      END_CONNECT: 'never',
      START_PAN: { point: use(Position) },
      PAN_MOVE: { point: use(Position) },
      END_PAN: 'never',
      CANCEL: 'never',
      START_SIMULATION: 'never',
      STOP_SIMULATION: 'never',
      SIMULATION_RESTART: 'never',
      SIMULATION_SEND: { event: 'string' },
      SIMULATION_SYNC: use(SimulationSnapshot),
    }),
);

export type EditorEvents = inferT<typeof EditorEvents>;

export type InitialMarker = { stateId: string; from: Position; to: Position };

export type LayoutResult = {
  rects: Map<string, Rect>;
  bounds: Rect;
  initial: InitialMarker | null;
  /** One marker per initial child; parallel containers mark every child. */
  initials: InitialMarker[];
};

export type RoutedEdge = {
  transitionId: string;
  points: Position[];
  radius: number;
  label: { x: number; y: number; width: number; height: number };
  sourcePort: Port;
  targetPort: Port;
  /** Inter-level entry edge, drawn from the top of the container. */
  boundary?: 'incoming';
};

export type EditorTheme = {
  background: string;
  grid: { color: string; size: number };
  node: {
    background: string;
    border: string;
    selectedBorder: string;
    text: string;
    mutedText: string;
    radius: number;
  };
  compound: { surface: string; border: string; header: string };
  edge: Record<TransitionKind | 'internal' | 'selected', string>;
  pill: { background: string; border: string; text: string };
  badge: {
    states: { background: string; border: string; text: string };
    events: { background: string; border: string; text: string };
    activities: { background: string; border: string; text: string };
  };
  danger: string;
  selection: string;
  active: string;
  initial: string;
  handle: { fill: string; stroke: string };
  font: { family: string; size: number; weight: string };
};

export type EditorEvent = EventsR<EditorEvents>;
