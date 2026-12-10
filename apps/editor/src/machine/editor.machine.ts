import { createMachine, type } from '@bemedev/app';

import { focusPathOf } from '../core/paths';
import {
  editorEvents,
  editorMachineContext,
  type EditorEvent,
  type EditorPrivateContext,
  type SimulationSnapshot,
} from '../core/types';
import { validateDocument } from '../core/validate';
import {
  restartSimulationRuntime,
  sendSimulationRuntime,
  startSimulationRuntime,
  stopSimulationRuntime,
} from '../simulation/simulation';
import { reduceEditor } from './editor.actions';

export default createMachine(
  // 'editor',
  {
    initial: 'idle',
    states: {
      idle: { always: { target: '/configuration', actions: 'prepareView' } },

      configuration: {
        initial: 'idle',
        states: {
          idle: {
            on: {
              ADD_STATE: { actions: 'addState' },
              UPDATE_STATE: { actions: 'updateState' },
              DELETE_STATES: { actions: 'deleteStates' },
              SET_INITIAL: { actions: 'setInitial' },
              ADD_TRANSITION: { actions: 'addTransition' },
              UPDATE_TRANSITION: { actions: 'updateTransition' },
              DELETE_TRANSITIONS: { actions: 'deleteTransitions' },
              SELECT: { actions: 'select' },
              CLEAR_SELECTION: { actions: 'clearSelection' },
              SET_VIEWPORT: { actions: 'setViewport' },
              FOCUS_CONTAINER: { actions: 'focusContainer' },
              FOCUS_PARENT: { actions: 'focusParent' },
              SET_FOCUS: { actions: 'setFocus' },
              UNDO: { actions: 'undo' },
              REDO: { actions: 'redo' },
              END_CONNECT: { actions: 'endConnect' },
              END_PAN: { actions: 'endPan' },
              CANCEL: { actions: 'cancel' },
              START_CONNECT: {
                target: '/configuration/connecting',
                actions: 'startConnect',
              },
              START_PAN: { target: '/configuration/panning', actions: 'startPan' },
              START_SIMULATION: { target: '/simulation' },
            },
          },

          connecting: {
            on: {
              CONNECT_MOVE: { actions: 'connectMove' },
              END_CONNECT: { target: '/configuration/idle', actions: 'endConnect' },
              CANCEL: { target: '/configuration/idle', actions: 'cancel' },
            },
          },

          panning: {
            on: {
              PAN_MOVE: { actions: 'panMove' },
              END_PAN: { target: '/configuration/idle', actions: 'endPan' },
              CANCEL: { target: '/configuration/idle', actions: 'cancel' },
            },
          },
        },
      },

      simulation: {
        entry: 'startSimulation',
        exit: 'stopSimulation',
        on: {
          SIMULATION_SEND: { actions: 'sendSimulationEvent' },
          SIMULATION_RESTART: { actions: 'restartSimulation' },
          SIMULATION_SYNC: { actions: 'syncSimulation' },
          STOP_SIMULATION: { target: '/configuration' },
        },
      },
    },
  } as any,
  {
    context: editorMachineContext,
    pContext: type({
      simulation: {
        service: 'any',
        document: 'any',
        previousPaths: 'any',
        unsubscribe: 'any',
        snapshot: 'any',
        notify: 'any',
      },
    }),
    eventsMap: editorEvents,
    sync: true,
  },
).provideOptions(({ assign }) => {
  const reduce = assign(({ context, event }) => ({
    ...context,
    ...reduceEditor(context, event as EditorEvent),
  }));

  return {
    actions: {
      // ── View preparation ────────────────────────────────────────────
      prepareView: assign(({ context }) => ({
        ...context,
        diagnostics: validateDocument(context.document),
        focusPath: focusPathOf(context.document, context.focusId),
      })),

      // ── Configuration actions ───────────────────────────────────────
      addState: reduce,
      updateState: reduce,
      deleteStates: reduce,
      setInitial: reduce,
      addTransition: reduce,
      updateTransition: reduce,
      deleteTransitions: reduce,
      select: reduce,
      clearSelection: reduce,
      setViewport: reduce,
      focusContainer: reduce,
      focusParent: reduce,
      setFocus: reduce,
      undo: reduce,
      redo: reduce,
      startConnect: reduce,
      connectMove: reduce,
      endConnect: reduce,
      startPan: reduce,
      panMove: reduce,
      endPan: reduce,
      cancel: reduce,

      // ── Simulation actions ──────────────────────────────────────────
      startSimulation: assign('simulation', ({ context, pContext }) => {
        const runtime = (pContext as EditorPrivateContext).simulation;
        return startSimulationRuntime(context.document, runtime);
      }),

      stopSimulation: assign('simulation', ({ pContext }) => {
        const runtime = (pContext as EditorPrivateContext).simulation;
        return stopSimulationRuntime(runtime);
      }),

      restartSimulation: assign('simulation', ({ context, pContext }) => {
        const runtime = (pContext as EditorPrivateContext).simulation;
        return restartSimulationRuntime(context.document, runtime);
      }),

      sendSimulationEvent: assign('simulation', ({ event, pContext }) => {
        const runtime = (pContext as EditorPrivateContext).simulation;
        const name = (event as { payload?: { event?: string } }).payload?.event;
        return name ? sendSimulationRuntime(runtime, name) : runtime.snapshot;
      }),

      syncSimulation: assign('simulation', ({ event, pContext }) => {
        const runtime = (pContext as EditorPrivateContext).simulation;
        const snapshot = (event as unknown as { payload: SimulationSnapshot })
          .payload;
        runtime.snapshot = snapshot;
        return snapshot;
      }),
    },
  } as any;
});
