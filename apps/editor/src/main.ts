import { CanvasView } from './canvas/CanvasView/index';
import { editorService } from './machine/service';
import { sampleContract } from './sample-machine';

import './styles.css';
import { createHostUI } from './ui/host-ui';

const canvas = globalThis.document.querySelector<HTMLCanvasElement>('#canvas');
if (!canvas) throw new Error('Canvas element is missing.');

const canvasView = new CanvasView(canvas, editorService);

const renderSimulation = (context: typeof editorService.state.context) => {
  canvasView.setSimulation(
    context.simulation.activeStateIds,
    context.simulation.activeTransitionIds,
  );
};

renderSimulation(editorService.state.context);
editorService.subscribe(state => renderSimulation(state.context));

createHostUI(editorService, canvasView, {
  sourceContract: sampleContract,
  onChange: contract => {
    // The host receives a new Contract on every document commit.
    (window as any).__lastContract = contract;
  },
});

canvasView.fitView();
