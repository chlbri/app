import type { AnyInterpreter, inferT } from '@bemedev/app';
import { type } from '@bemedev/app';

export const stateKind = type(({ litterals }) =>
  litterals('atomic', 'compound', 'parallel'),
);
export type StateKind = inferT<typeof stateKind>;

export const position = type(() => ({ x: 'number', y: 'number' }));
export type Position = inferT<typeof position>;

export const rect = type(() => ({
  x: 'number',
  y: 'number',
  width: 'number',
  height: 'number',
}));
export type Rect = inferT<typeof rect>;

export const port = type(({ litterals }) =>
  litterals('top', 'right', 'bottom', 'left'),
);
export type Port = inferT<typeof port>;

export const transitionKind = type(({ litterals }) =>
  litterals('on', 'after', 'always'),
);
export type TransitionKind = inferT<typeof transitionKind>;

export type GuardRef = string | { and: GuardRef[] } | { or: GuardRef[] };

export const graphState = type(({ array, optional, use }) => ({
  id: 'string',
  name: 'string',
  parentId: optional('string'),
  kind: use(stateKind),
  initialChildId: optional('string'),
  entry: array('string'),
  exit: array('string'),
  tags: array('string'),
  activities: optional('json'),
  actors: optional('json'),
}));
export type GraphState = inferT<typeof graphState>;

export const graphTransition = type(({ array, optional, use }) => ({
  id: 'string',
  sourceId: 'string',
  targetId: optional('string'),
  /** Chemin brut si la cible n'a pas pu être résolue. */
  targetPath: optional('string'),
  kind: use(transitionKind),
  event: optional('string'),
  delay: optional('string'),
  guards: array('any'),
  actions: array('string'),
  order: 'number',
}));
export type GraphTransition = inferT<typeof graphTransition>;

export const document = type(({ array, optional, use, litterals }) => ({
  version: litterals(1),
  meta: {
    name: 'string',
    strict: optional('boolean'),
    longRuns: optional('boolean'),
  },
  states: array(use(graphState)),
  transitions: array(use(graphTransition)),
}));
export type MachineDocument = inferT<typeof document>;

export const selection = type(({ array }) => ({
  stateIds: array('string'),
  transitionIds: array('string'),
}));
export type Selection = inferT<typeof selection>;

export const simulationSnapshot = type(({ array, optional }) => ({
  running: 'boolean',
  activePaths: array('string'),
  activeStateIds: array('string'),
  activeTransitionIds: array('string'),
  possibleEvents: array('string'),
  log: array('string'),
  error: optional('string'),
}));
export type SimulationSnapshot = inferT<typeof simulationSnapshot>;

export type SimulationService = AnyInterpreter;

export type SimulationRuntime = {
  service?: SimulationService;
  document?: MachineDocument;
  previousPaths: string[];
  unsubscribe?: () => void;
  snapshot: SimulationSnapshot;
  notify?: (snapshot: SimulationSnapshot) => void;
};

export const editorPrivateContext = type(
  ({ array, use, fn, optional, tuple, custom }) => ({
    simulation: {
      service: optional(custom<SimulationService>()),
      document: optional(use(document)),
      previousPaths: array('string'),
      unsubscribe: optional(fn()),
      snapshot: use(simulationSnapshot),
      notify: optional(fn(tuple(use(simulationSnapshot)))),
    },
  }),
);
export type EditorPrivateContext = inferT<typeof editorPrivateContext>;

export const viewport = type(() => ({ x: 'number', y: 'number', zoom: 'number' }));
export type Viewport = inferT<typeof viewport>;

export const interaction = type(({ optional, union, use, litterals }) =>
  union.discriminated(
    'mode',
    { mode: litterals('idle') },
    {
      mode: litterals('connecting'),
      sourceId: 'string',
      point: use(position),
      targetId: optional('string'),
      sourcePort: optional(use(port)),
    },
    { mode: litterals('panning'), start: use(position), origin: use(viewport) },
  ),
);
export type Interaction = inferT<typeof interaction>;

export const history = type(({ array, use }) => ({
  past: array(use(document)),
  future: array(use(document)),
}));
export type History = inferT<typeof history>;

export const diagnostic = type(({ optional, litterals }) => ({
  severity: litterals('error', 'warning'),
  code: 'string',
  message: 'string',
  stateId: optional('string'),
  transitionId: optional('string'),
}));
export type Diagnostic = inferT<typeof diagnostic>;

export const editorContext = type(({ array, use }) => ({
  /** Incrémenté à chaque commit du document. */
  revision: 'number',
  document: use(document),
  selection: use(selection),
  viewport: use(viewport),
  focusId: 'string',
  focusPath: array('string'),
  interaction: use(interaction),
  history: use(history),
  diagnostics: array(use(diagnostic)),
  simulation: use(simulationSnapshot),
}));
export type EditorContext = inferT<typeof editorContext>;

/**
 * Machine context schema.
 *
 * It mirrors {@linkcode EditorContext} but keeps the deeply recursive
 * `document` and `history` values loose so the option helpers can decompose
 * the context without hitting TypeScript's instantiation depth limit.
 */
export const editorMachineContext = type(({ array, use, primitiveObject }) =>
  primitiveObject({
    revision: 'number',
    document: 'any',
    selection: use(selection),
    viewport: use(viewport),
    focusId: 'string',
    focusPath: array('string'),
    interaction: use(interaction),
    history: 'any',
    diagnostics: array(use(diagnostic)),
    simulation: use(simulationSnapshot),
  }),
);
export type EditorMachineContext = inferT<typeof editorMachineContext>;

export const editorEvents = type(
  ({ array, optional, partial, use, primitiveObject }) =>
    primitiveObject.map({
      ADD_STATE: use(graphState),
      UPDATE_STATE: { stateId: 'string', patch: partial(use(graphState)) },
      DELETE_STATES: { stateIds: array('string') },
      SET_INITIAL: { parentId: 'string', childId: 'string' },
      ADD_TRANSITION: use(graphTransition),
      UPDATE_TRANSITION: {
        transitionId: 'string',
        patch: partial(use(graphTransition)),
      },
      DELETE_TRANSITIONS: { transitionIds: array('string') },
      SELECT: partial({ stateIds: array('string'), transitionIds: array('string') }),
      CLEAR_SELECTION: 'never',
      SET_VIEWPORT: use(viewport),
      FOCUS_CONTAINER: { stateId: 'string' },
      FOCUS_PARENT: 'never',
      SET_FOCUS: { stateId: 'string' },
      UNDO: 'never',
      REDO: 'never',
      START_CONNECT: {
        sourceId: 'string',
        point: use(position),
        sourcePort: optional(use(port)),
      },
      CONNECT_MOVE: { point: use(position), targetId: optional('string') },
      END_CONNECT: 'never',
      START_PAN: { point: use(position) },
      PAN_MOVE: { point: use(position) },
      END_PAN: 'never',
      CANCEL: 'never',
      START_SIMULATION: 'never',
      STOP_SIMULATION: 'never',
      SIMULATION_RESTART: 'never',
      SIMULATION_SEND: { event: 'string' },
      SIMULATION_SYNC: use(simulationSnapshot),
    }),
);

export type EditorEvents = inferT<typeof editorEvents>;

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
  /** Arête d'entrée inter-niveaux, dessinée depuis le haut du conteneur. */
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

export type EditorEvent =
  | { type: 'ADD_STATE'; payload: GraphState }
  | {
      type: 'UPDATE_STATE';
      payload: { stateId: string; patch: Partial<GraphState> };
    }
  | { type: 'DELETE_STATES'; payload: { stateIds: string[] } }
  | { type: 'SET_INITIAL'; payload: { parentId: string; childId: string } }
  | { type: 'ADD_TRANSITION'; payload: GraphTransition }
  | {
      type: 'UPDATE_TRANSITION';
      payload: { transitionId: string; patch: Partial<GraphTransition> };
    }
  | { type: 'DELETE_TRANSITIONS'; payload: { transitionIds: string[] } }
  | { type: 'SELECT'; payload: { stateIds?: string[]; transitionIds?: string[] } }
  | { type: 'CLEAR_SELECTION'; payload?: undefined }
  | { type: 'SET_VIEWPORT'; payload: Viewport }
  | { type: 'FOCUS_CONTAINER'; payload: { stateId: string } }
  | { type: 'FOCUS_PARENT'; payload?: undefined }
  | { type: 'SET_FOCUS'; payload: { stateId: string } }
  | { type: 'UNDO'; payload?: undefined }
  | { type: 'REDO'; payload?: undefined }
  | {
      type: 'START_CONNECT';
      payload: { sourceId: string; point: Position; sourcePort?: Port };
    }
  | { type: 'CONNECT_MOVE'; payload: { point: Position; targetId?: string } }
  | { type: 'END_CONNECT'; payload?: undefined }
  | { type: 'START_PAN'; payload: { point: Position } }
  | { type: 'PAN_MOVE'; payload: { point: Position } }
  | { type: 'END_PAN'; payload?: undefined }
  | { type: 'CANCEL'; payload?: undefined }
  | { type: 'START_SIMULATION'; payload?: undefined }
  | { type: 'STOP_SIMULATION'; payload?: undefined }
  | { type: 'SIMULATION_RESTART'; payload?: undefined }
  | { type: 'SIMULATION_SEND'; payload: { event: string } }
  | { type: 'SIMULATION_SYNC'; payload: SimulationSnapshot };
