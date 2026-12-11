import { interpret } from '@bemedev/app';

import type { EditorService } from '../canvas/CanvasView/index';
import { fromContract } from '../core/fromContract';
import type { SimulationSnapshot } from '../core/types';
import { sampleContract } from '../sample-machine';
import { createInitialContext, createInitialPrivateContext } from './editor.context';
import editorMachine from './editor.machine';

const document = fromContract(sampleContract);

/**
 * 1. Every option provided to the machine: the initial public and private
 * contexts. The actions themselves live on the machine definition.
 */
const privateContext = createInitialPrivateContext();
const options = {
  context: createInitialContext(document),
  pContext: privateContext,
};

/** 2. The service declaration. */
export const editorService: EditorService = interpret(editorMachine as any, options);

/**
 * Simulations built from `after` transitions evolve without a user event, so
 * they are forwarded to the machine as `SIMULATION_SYNC` events.
 */
privateContext.simulation.notify = (snapshot: SimulationSnapshot) => {
  queueMicrotask(() => {
    editorService.send({ type: 'SIMULATION_SYNC', payload: snapshot });
  });
};

editorService.start();

export default editorService;
