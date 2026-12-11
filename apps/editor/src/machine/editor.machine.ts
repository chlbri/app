import { createMachine } from '@bemedev/app';

import { ROOT_ID } from '../core/ids';
import { focusPathOf } from '../core/paths';
import {
  editorEvents,
  editorMachineContext,
  editorPrivateContext,
  type EditorEvents,
  type EditorMachineContext,
  type GraphState,
  type GraphTransition,
  type MachineDocument,
} from '../core/types';
import { validateDocument } from '../core/validate';
import {
  restartSimulationRuntime,
  sendSimulationRuntime,
  startSimulationRuntime,
  stopSimulationRuntime,
} from '../simulation/simulation';

const MAX_HISTORY = 80;

/** State received by an event-keyed document mapper. */
type DocumentState<K extends keyof EditorEvents> = {
  context: EditorMachineContext;
  payload: EditorEvents[K];
};

/** Maps each event to the document it commits. */
type DocumentMap = {
  [K in keyof EditorEvents]?: (state: DocumentState<K>) => MachineDocument;
};

/** Appends the current document to the past and clears the future. */
const historyOf = (
  context: EditorMachineContext,
): NonNullable<EditorMachineContext['history']> => ({
  past: [...context.history.past, context.document].slice(-MAX_HISTORY),
  future: [],
});

/**
 * Commits a new document to the machine context.
 *
 * Used by the actions whose updates are interdependent (document + history +
 * revision + diagnostics), so the four fields stay consistent in one step.
 */
const commitDocument = (
  context: EditorMachineContext,
  document: MachineDocument,
): Partial<EditorMachineContext> => ({
  revision: context.revision + 1,
  document,
  diagnostics: validateDocument(document),
  history: historyOf(context),
});

/** Collects a state and every state below it. */
const descendantsOf = (document: MachineDocument, stateId: string): Set<string> => {
  const out = new Set<string>([stateId]);
  let changed = true;

  while (changed) {
    changed = false;
    for (const state of document.states) {
      if (state.parentId && out.has(state.parentId) && !out.has(state.id)) {
        out.add(state.id);
        changed = true;
      }
    }
  }

  return out;
};

/** Empty selection produced by every selection reset. */
const noSelection = () => ({
  stateIds: [] as string[],
  transitionIds: [] as string[],
});

/** Whether an added transition targets its own source. */
const isSelfTarget = (transition: GraphTransition): boolean =>
  !!transition.targetId && transition.targetId === transition.sourceId;

export const machine = createMachine(
  'editor',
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
        entry: ['clearSelection', 'startSimulation'],
        exit: 'stopSimulation',
        on: {
          SIMULATION_SEND: { actions: 'sendSimulationEvent' },
          SIMULATION_RESTART: { actions: 'restartSimulation' },
          SIMULATION_SYNC: { actions: 'syncSimulation' },
          STOP_SIMULATION: { target: '/configuration' },
          FOCUS_CONTAINER: { actions: 'focusContainer' },
          SET_FOCUS: { actions: 'setFocus' },
          SET_VIEWPORT: { actions: 'setViewport' },
        },
      },
    },
  },
  {
    context: editorMachineContext,
    pContext: editorPrivateContext,
    eventsMap: editorEvents,
    sync: true,
  },
)
  .provideOptions(({ assign }) => ({
    /**
     * Document-derived fields, reused by every commit.
     */
    actions: {
      history: assign('history', ({ context }) => historyOf(context)),
      revision: assign('revision', ({ context }) => context.revision + 1),

      diagnostics: assign('diagnostics', ({ context }) =>
        validateDocument(context.document),
      ),

      focusPath: assign('focusPath', ({ context }) =>
        focusPathOf(context.document, context.focusId),
      ),
    },
  }))
  .provideOptions(
    (
      { assign, batch, action },
      {
        _legacy: {
          actions: { diagnostics, focusPath, history, revision },
        },
      },
    ) => {
      /** Commits a document and recomputes its derived fields. */
      const commit = (document: DocumentMap) =>
        batch(history, assign('document', document), revision, diagnostics);

      return {
        actions: {
          history,
          // ── View preparation ──────────────────────────────────────────
          prepareView: batch(diagnostics, focusPath),

          // ── States ────────────────────────────────────────────────────
          addState: commit({
            ADD_STATE: ({ context, payload: state }) => {
              const current: MachineDocument = context.document;
              const states = [...current.states, state];

              if (!state.parentId) return { ...current, states };

              const parent = states.find(item => item.id === state.parentId);
              if (!parent) return { ...current, states };

              // A state that receives its first child becomes a compound
              // container. Children added to an already-compound container
              // can also fill in a missing initial child.
              const promote =
                parent.kind === 'atomic' ||
                (parent.kind === 'compound' && !parent.initialChildId);

              if (!promote) return { ...current, states };

              return {
                ...current,
                states: states.map(item =>
                  item.id === parent.id
                    ? {
                        ...item,
                        kind: parent.kind === 'atomic' ? 'compound' : item.kind,
                        initialChildId: item.initialChildId ?? state.id,
                      }
                    : item,
                ),
              };
            },
          }),

          updateState: commit({
            UPDATE_STATE: ({ context, payload: { stateId, patch } }) => {
              const current: MachineDocument = context.document;
              // The whole machine is represented by the root state: its name is
              // fixed and must never change.
              const nextPatch = { ...patch };
              if (stateId === ROOT_ID) delete nextPatch.name;

              return {
                ...current,
                states: current.states.map(state =>
                  state.id === stateId
                    ? { ...state, ...nextPatch, id: state.id }
                    : state,
                ),
              };
            },
          }),

          deleteStates: batch(
            commit({
              DELETE_STATES: ({ context, payload: { stateIds } }) => {
                const current: MachineDocument = context.document;
                const removed = new Set<string>();

                for (const stateId of stateIds) {
                  for (const id of descendantsOf(current, stateId)) removed.add(id);
                }

                const states = current.states.filter(
                  state => !removed.has(state.id),
                );
                const transitions = current.transitions.filter(
                  transition =>
                    !removed.has(transition.sourceId) &&
                    (!transition.targetId || !removed.has(transition.targetId)),
                );

                // Repair initial links pointing at a removed state, then demote
                // containers that lost their last child back to atomic.
                const repaired = states.map(state => {
                  let next = state;

                  if (next.initialChildId && removed.has(next.initialChildId)) {
                    const child = states.find(item => item.parentId === next.id);
                    next = { ...next, initialChildId: child?.id };
                  }

                  const hasChildren = states.some(item => item.parentId === next.id);
                  if (
                    next.parentId !== undefined &&
                    next.kind !== 'atomic' &&
                    !hasChildren
                  ) {
                    next = { ...next, kind: 'atomic', initialChildId: undefined };
                  }

                  return next;
                });

                return { ...current, states: repaired, transitions };
              },
            }),

            // Focus falls back to the root when its state was removed.
            assign('focusId', ({ context }) =>
              context.document.states.some(
                (state: GraphState) => state.id === context.focusId,
              )
                ? context.focusId
                : ROOT_ID,
            ),
            focusPath,
            assign('selection', () => noSelection()),
          ),

          setInitial: commit({
            SET_INITIAL: ({ context, payload: { parentId, childId } }) => {
              const current: MachineDocument = context.document;

              return {
                ...current,
                states: current.states.map(state =>
                  state.id === parentId
                    ? { ...state, initialChildId: childId }
                    : state,
                ),
              };
            },
          }),

          // ── Transitions ───────────────────────────────────────────────
          addTransition: assign({
            ADD_TRANSITION: ({ context, payload }) => {
              if (isSelfTarget(payload)) return context;

              const current: MachineDocument = context.document;

              return {
                ...context,
                ...commitDocument(context, {
                  ...current,
                  transitions: [...current.transitions, payload],
                }),
              };
            },
          }),

          updateTransition: assign({
            UPDATE_TRANSITION: ({
              context,
              payload: { transitionId, patch = {} },
            }) => {
              const current: MachineDocument = context.document;
              const previous = current.transitions.find(
                transition => transition.id === transitionId,
              );

              if (!previous) return context;

              let next = { ...previous, ...patch, id: previous.id };

              const touchesEndpoints =
                patch.sourceId !== undefined || patch.targetId !== undefined;

              if (
                touchesEndpoints &&
                next.targetId &&
                next.targetId === next.sourceId
              ) {
                if (patch.targetId !== undefined) {
                  next = { ...next, targetId: previous.targetId };
                }
                if (
                  next.targetId &&
                  next.targetId === next.sourceId &&
                  patch.sourceId !== undefined
                ) {
                  next = { ...next, sourceId: previous.sourceId };
                }
              }

              const changesOtherFields = Object.keys(patch).some(
                key => key !== 'sourceId' && key !== 'targetId',
              );

              if (
                (!changesOtherFields &&
                  next.sourceId === previous.sourceId &&
                  next.targetId === previous.targetId) ||
                (touchesEndpoints &&
                  next.targetId &&
                  next.targetId === next.sourceId)
              ) {
                return context;
              }

              return {
                ...context,
                ...commitDocument(context, {
                  ...current,
                  transitions: current.transitions.map(transition =>
                    transition.id === transitionId ? next : transition,
                  ),
                }),
              };
            },
          }),

          deleteTransitions: commit({
            DELETE_TRANSITIONS: ({ context, payload: { transitionIds } }) => {
              const current: MachineDocument = context.document;
              const removed = new Set(transitionIds);

              return {
                ...current,
                transitions: current.transitions.filter(
                  transition => !removed.has(transition.id),
                ),
              };
            },
          }),

          // ── Selection & viewport ───────────────────────────────────────
          select: assign('selection', {
            SELECT: ({ payload }) => {
              return {
                stateIds: payload?.stateIds ?? [],
                transitionIds: payload?.transitionIds ?? [],
              };
            },
          }),

          clearSelection: assign('selection', noSelection),

          setViewport: assign('viewport', {
            SET_VIEWPORT: ({ payload }) => payload,
          }),

          // ── Focus ─────────────────────────────────────────────────────
          focusContainer: batch(
            assign('focusId', {
              FOCUS_CONTAINER: ({ context, payload: { stateId } }) => {
                const found = context.document.states.find(
                  (state: GraphState) => state.id === stateId,
                );

                return found && found.kind !== 'atomic' ? stateId : context.focusId;
              },
            }),
            assign('focusPath', {
              FOCUS_CONTAINER: ({ context, payload: { stateId } }) => {
                const found = context.document.states.find(
                  (state: GraphState) => state.id === stateId,
                );

                return found && found.kind !== 'atomic'
                  ? focusPathOf(context.document, context.focusId)
                  : context.focusPath;
              },
            }),
            assign('selection', {
              FOCUS_CONTAINER: ({ context, payload: { stateId } }) => {
                const found = context.document.states.find(
                  (state: GraphState) => state.id === stateId,
                );

                return found && found.kind !== 'atomic'
                  ? noSelection()
                  : context.selection;
              },
            }),
          ),

          focusParent: batch(
            assign('focusId', ({ context }) => {
              const focus = context.document.states.find(
                (state: GraphState) => state.id === context.focusId,
              );

              return focus?.parentId ?? context.focusId;
            }),
            assign('focusPath', ({ context }) => {
              const focus = context.document.states.find(
                (state: GraphState) => state.id === context.focusId,
              );

              return focus?.parentId
                ? focusPathOf(context.document, context.focusId)
                : context.focusPath;
            }),
            assign('selection', ({ context }) => {
              const focus = context.document.states.find(
                (state: GraphState) => state.id === context.focusId,
              );

              return focus?.parentId ? noSelection() : context.selection;
            }),
          ),

          setFocus: batch(
            assign('focusId', {
              SET_FOCUS: ({ context, payload: { stateId } }) => {
                const found = context.document.states.find(
                  (state: GraphState) => state.id === stateId,
                );

                if (!found) return context.focusId;
                return found.kind === 'atomic'
                  ? (found.parentId ?? ROOT_ID)
                  : stateId;
              },
            }),
            assign('focusPath', {
              SET_FOCUS: ({ context, payload: { stateId } }) => {
                const found = context.document.states.find(
                  (state: GraphState) => state.id === stateId,
                );

                return found
                  ? focusPathOf(context.document, context.focusId)
                  : context.focusPath;
              },
            }),
            assign('selection', {
              SET_FOCUS: ({ context, payload: { stateId } }) => {
                const found = context.document.states.find(
                  (state: GraphState) => state.id === stateId,
                );

                return found ? noSelection() : context.selection;
              },
            }),
          ),

          // ── History ───────────────────────────────────────────────────
          undo: assign(({ context }) => {
            const history = context.history;
            const previous: MachineDocument | undefined = history.past.at(-1);

            if (!previous) return context;

            const past = history.past.slice(0, -1);
            const future = [context.document, ...history.future].slice(
              0,
              MAX_HISTORY,
            );
            const valid = previous.states.some(
              state => state.id === context.focusId,
            );
            const focusId = valid ? context.focusId : ROOT_ID;

            return {
              ...context,
              revision: context.revision + 1,
              document: previous,
              diagnostics: validateDocument(previous),
              history: { past, future },
              focusId,
              focusPath: focusPathOf(previous, focusId),
              selection: noSelection(),
            };
          }),

          redo: assign(({ context }) => {
            const history = context.history;
            const next: MachineDocument | undefined = history.future[0];

            if (!next) return context;

            const future = history.future.slice(1);
            const past = [...history.past, context.document].slice(-MAX_HISTORY);
            const valid = next.states.some(state => state.id === context.focusId);
            const focusId = valid ? context.focusId : ROOT_ID;

            return {
              ...context,
              revision: context.revision + 1,
              document: next,
              diagnostics: validateDocument(next),
              history: { past, future },
              focusId,
              focusPath: focusPathOf(next, focusId),
              selection: noSelection(),
            };
          }),

          // ── Connection interaction ────────────────────────────────────
          startConnect: assign('interaction', {
            START_CONNECT: ({ payload: { sourceId, point, sourcePort } }) => ({
              mode: 'connecting' as const,
              sourceId,
              point,
              sourcePort,
            }),
          }),

          connectMove: assign('interaction', {
            CONNECT_MOVE: ({ context, payload: { point, targetId } }) => {
              if (context.interaction.mode !== 'connecting') {
                return context.interaction;
              }

              return { ...context.interaction, point, targetId };
            },
          }),

          endConnect: assign(({ context }) => {
            if (context.interaction.mode !== 'connecting') return context;

            const { sourceId, targetId } = context.interaction;

            if (!targetId || targetId === sourceId) {
              return { ...context, interaction: { mode: 'idle' } };
            }

            const transition = {
              id: `transition:${Date.now().toString(36)}`,
              sourceId,
              targetId,
              kind: 'on' as const,
              event: 'EVENT_1',
              guards: [],
              actions: [],
              order: 0,
            };
            const current: MachineDocument = context.document;
            const document: MachineDocument = {
              ...current,
              transitions: [...current.transitions, transition],
            };

            return {
              ...context,
              ...commitDocument(context, document),
              interaction: { mode: 'idle' },
              selection: { stateIds: [], transitionIds: [transition.id] },
            };
          }),

          // ── Panning interaction ───────────────────────────────────────
          startPan: assign('interaction', {
            START_PAN: ({ context, payload: { point } }) => ({
              mode: 'panning' as const,
              start: point,
              origin: context.viewport,
            }),
          }),

          panMove: assign('viewport', {
            PAN_MOVE: ({ context, payload: { point } }) => {
              if (context.interaction.mode !== 'panning') return context.viewport;

              const { start, origin } = context.interaction;

              return {
                ...origin,
                x: origin.x + (point.x - start.x),
                y: origin.y + (point.y - start.y),
              };
            },
          }),

          endPan: assign('interaction', () => ({ mode: 'idle' as const })),

          cancel: assign('interaction', () => ({ mode: 'idle' as const })),

          // ── Simulation ────────────────────────────────────────────────
          startSimulation: assign(
            'simulation',
            ({ context, pContext: { simulation } }) => {
              return startSimulationRuntime(context.document, simulation);
            },
          ),

          stopSimulation: assign('simulation', ({ pContext: { simulation } }) => {
            return stopSimulationRuntime(simulation);
          }),

          restartSimulation: assign('simulation', ({ context, pContext }) => {
            const runtime = pContext.simulation;
            return restartSimulationRuntime(context.document, runtime);
          }),

          sendSimulationEvent: assign('simulation', {
            SIMULATION_SEND: ({ payload, pContext }) => {
              const runtime = pContext.simulation;
              return payload.event
                ? sendSimulationRuntime(runtime, payload.event)
                : runtime.snapshot;
            },
          }),

          syncSimulation: batch(
            action({
              SIMULATION_SYNC: ({ payload, pContext }) => {
                pContext.simulation.snapshot = payload;
              },
            }),
            assign('simulation', { SIMULATION_SYNC: ({ payload }) => payload }),
          ),
        },
      };
    },
  );

export default machine;
