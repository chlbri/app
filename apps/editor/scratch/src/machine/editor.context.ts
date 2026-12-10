import { ROOT_ID } from '../core/ids';
import { focusPathOf } from '../core/paths';
import type {
  EditorContext,
  EditorPrivateContext,
  MachineDocument,
} from '../core/types';
import { validateDocument } from '../core/validate';
import {
  createSimulationRuntime,
  emptySimulationSnapshot,
} from '../simulation/simulation';

export const createInitialContext = (document: MachineDocument): EditorContext => ({
  revision: 0,
  document,
  selection: { stateIds: [], transitionIds: [] },
  viewport: { x: 0, y: 0, zoom: 1 },
  focusId: ROOT_ID,
  focusPath: focusPathOf(document, ROOT_ID),
  interaction: { mode: 'idle' },
  history: { past: [], future: [] },
  diagnostics: validateDocument(document),
  simulation: emptySimulationSnapshot(),
});

export const createInitialPrivateContext = (): EditorPrivateContext => ({
  simulation: createSimulationRuntime(),
});
