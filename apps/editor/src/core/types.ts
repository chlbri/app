export type StateKind = 'atomic' | 'compound' | 'parallel';
export type Position = { x: number; y: number };
export type Rect = { x: number; y: number; width: number; height: number };

export type GraphState = {
  id: string;
  name: string;
  parentId: string | null;
  kind: StateKind;
  initialChildId?: string;
  entry: string[];
  exit: string[];
  tags: string[];
  activities?: unknown;
  actors?: unknown;
};

export type TransitionKind = 'on' | 'after' | 'always';
export type GuardRef = string | { and: GuardRef[] } | { or: GuardRef[] };

export type GraphTransition = {
  id: string;
  sourceId: string;
  targetId?: string;
  /** Chemin brut si la cible n'a pas pu être résolue. */
  targetPath?: string;
  kind: TransitionKind;
  event?: string;
  delay?: string;
  guards: GuardRef[];
  actions: string[];
  order: number;
};

export type MachineDocument = {
  version: 1;
  meta: { name: string; strict?: boolean; longRuns?: boolean };
  states: GraphState[];
  transitions: GraphTransition[];
};

export type Selection = { stateIds: string[]; transitionIds: string[] };

export type Viewport = { x: number; y: number; zoom: number };

export type Interaction =
  | { mode: 'idle' }
  | {
      mode: 'connecting';
      sourceId: string;
      point: Position;
      targetId?: string;
      sourcePort?: Port;
    }
  | { mode: 'panning'; start: Position; origin: Viewport };

export type History = { past: MachineDocument[]; future: MachineDocument[] };

export type Diagnostic = {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  stateId?: string;
  transitionId?: string;
};

export type EditorContext = {
  /** Incrémenté à chaque commit du document. */
  revision: number;
  document: MachineDocument;
  selection: Selection;
  viewport: Viewport;
  focusId: string;
  focusPath: string[];
  interaction: Interaction;
  history: History;
  diagnostics: Diagnostic[];
};

export type LayoutResult = {
  rects: Map<string, Rect>;
  bounds: Rect;
  initial: { stateId: string; from: Position; to: Position } | null;
};

export type Port = 'top' | 'right' | 'bottom' | 'left';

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
  | { type: 'START_CONNECT'; payload: { sourceId: string; point: Position } }
  | { type: 'CONNECT_MOVE'; payload: { point: Position; targetId?: string } }
  | { type: 'END_CONNECT'; payload?: undefined }
  | { type: 'START_PAN'; payload: { point: Position } }
  | { type: 'PAN_MOVE'; payload: { point: Position } }
  | { type: 'END_PAN'; payload?: undefined }
  | { type: 'CANCEL'; payload?: undefined };
