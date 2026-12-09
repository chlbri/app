import { createMachine } from '@bemedev/app';

export const editorMachine = createMachine(
  {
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
          START_CONNECT: { target: '/connecting', actions: 'startConnect' },
          START_PAN: { target: '/panning', actions: 'startPan' },
        },
      },

      connecting: {
        on: {
          CONNECT_MOVE: { actions: 'connectMove' },
          END_CONNECT: { target: '/idle', actions: 'endConnect' },
          CANCEL: { target: '/idle', actions: 'cancel' },
        },
      },

      panning: {
        on: {
          PAN_MOVE: { actions: 'panMove' },
          END_PAN: { target: '/idle', actions: 'endPan' },
          CANCEL: { target: '/idle', actions: 'cancel' },
        },
      },
    },
  },
  { sync: true },
);
