import { interpret } from '@bemedev/app';

import { CanvasView } from './canvas/CanvasView';
import { fromContract } from './core/fromContract';
import { reduceEditor } from './machine/editor.actions';
import { createInitialContext } from './machine/editor.context';
import { editorMachine } from './machine/editor.machine';
import { sampleContract } from './sample-machine';
import { SimulationEngine } from './simulation/engine';

import './styles.css';
import { createHostUI } from './ui/host-ui';

const machineDocument = fromContract(sampleContract);
const context = createInitialContext(machineDocument);

const actionNames = [
  'addState',
  'updateState',
  'deleteStates',
  'setInitial',
  'addTransition',
  'updateTransition',
  'deleteTransitions',
  'select',
  'clearSelection',
  'setViewport',
  'focusContainer',
  'focusParent',
  'setFocus',
  'undo',
  'redo',
  'startConnect',
  'connectMove',
  'endConnect',
  'startPan',
  'panMove',
  'endPan',
  'cancel',
] as const;

const optionsHelper = ({ assign }: any) => ({
  actions: Object.fromEntries(
    actionNames.map(name => [
      name,
      assign((state: any) => ({
        ...state.context,
        ...reduceEditor(state.context, state.event),
      })),
    ]),
  ),
});

const service = interpret(
  editorMachine.provideOptions(optionsHelper as any) as any,
  { context },
) as any;

service.start();

const canvas = globalThis.document.querySelector<HTMLCanvasElement>('#canvas');
if (!canvas) throw new Error('Canvas element is missing.');

const canvasView = new CanvasView(canvas, service);
const simulation = new SimulationEngine();

simulation.subscribe(snapshot => {
  canvasView.setSimulation(snapshot.activeStateIds, snapshot.activeTransitionIds);
});

createHostUI(service, canvasView, {
  sourceContract: sampleContract,
  simulation,
  onChange: contract => {
    // The host receives a new Contract on every document commit.
    (window as any).__lastContract = contract;
  },
});

canvasView.fitView();
