import { createMachine, type } from '@bemedev/app';

import { ROOT_ID } from '../core/ids';
import { focusPathOf } from '../core/paths';
import {
  editorEvents,
  editorMachineContext,
  type EditorMachineContext,
  type EditorPrivateContext,
  type GraphState,
  type GraphTransition,
  type MachineDocument,
  type Port,
  type Position,
  type SimulationSnapshot,
  type Viewport,
} from '../core/types';
import { validateDocument } from '../core/validate';
import {
  restartSimulationRuntime,
  sendSimulationRuntime,
  startSimulationRuntime,
  stopSimulationRuntime,
} from '../simulation/simulation';

const MAX_HISTORY = 80;

/** Extracts an event payload with the type declared by the event map. */
const payloadOf = <T>(event: unknown): T => (event as { payload: T }).payload;

/** State shape received by an action callback. */
type ActionState = {
  context: EditorMachineContext;
  event: unknown;
  pContext: EditorPrivateContext;
};

/** Action produced by the helpers below. */
type EditorAction = (state: ActionState) => unknown;

/**
 * Local helper surface.
 *
 * The generated register entry closes the event union (`children`/`emitters`
 * are `never`), so the library `SyncAssign<Ct>` type expands one handler per
 * event and pushes TypeScript past its instantiation depth limit. Typing the
 * helpers locally keeps the same shape while staying within the limit.
 */
type EditorHelpers = {
  assign: {
    <K extends keyof EditorMachineContext>(
      key: K,
      fn: (state: ActionState) => EditorMachineContext[K],
    ): EditorAction;
    (fn: (state: ActionState) => EditorMachineContext): EditorAction;
  };
  batch: (...actions: EditorAction[]) => EditorAction;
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
const isSelfTarget = (event: unknown): boolean => {
  const transition = payloadOf<GraphTransition>(event);
  return !!transition.targetId && transition.targetId === transition.sourceId;
};

export default createMachine(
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
).provideOptions((({ assign, batch }: EditorHelpers) => {
  // Document-derived fields, reused by every commit.
  const history = assign('history', ({ context }) => historyOf(context));
  const revision = assign('revision', ({ context }) => context.revision + 1);
  const diagnostics = assign('diagnostics', ({ context }) =>
    validateDocument(context.document),
  );
  const focusPath = assign('focusPath', ({ context }) =>
    focusPathOf(context.document, context.focusId),
  );

  /** Commits a document and recomputes its derived fields. */
  const commit = (document: (state: ActionState) => MachineDocument) =>
    batch(history, assign('document', document), revision, diagnostics);

  return {
    actions: {
      // ── View preparation ──────────────────────────────────────────
      prepareView: batch(diagnostics, focusPath),

      // ── States ────────────────────────────────────────────────────
      addState: commit(({ context, event }) => {
        const state = payloadOf<GraphState>(event);
        const current: MachineDocument = context.document;
        const document: MachineDocument = {
          ...current,
          states: [...current.states, state],
        };

        if (state.parentId) {
          const parent = document.states.find(item => item.id === state.parentId);

          if (parent && parent.kind === 'compound' && !parent.initialChildId) {
            const states = document.states.map(item =>
              item.id === parent.id ? { ...item, initialChildId: state.id } : item,
            );

            return { ...document, states };
          }
        }

        return document;
      }),

      updateState: commit(({ context, event }) => {
        const { stateId, patch } = payloadOf<{
          stateId: string;
          patch?: Partial<GraphState>;
        }>(event);
        const current: MachineDocument = context.document;

        return {
          ...current,
          states: current.states.map(state =>
            state.id === stateId ? { ...state, ...patch, id: state.id } : state,
          ),
        };
      }),

      deleteStates: batch(
        commit(({ context, event }) => {
          const { stateIds } = payloadOf<{ stateIds: string[] }>(event);
          const current: MachineDocument = context.document;
          const removed = new Set<string>();

          for (const stateId of stateIds) {
            for (const id of descendantsOf(current, stateId)) removed.add(id);
          }

          const states = current.states.filter(state => !removed.has(state.id));
          const transitions = current.transitions.filter(
            transition =>
              !removed.has(transition.sourceId) &&
              (!transition.targetId || !removed.has(transition.targetId)),
          );

          // Repair initial links pointing at a removed state.
          const repaired = states.map(state => {
            if (!state.initialChildId || !removed.has(state.initialChildId)) {
              return state;
            }

            const child = states.find(item => item.parentId === state.id);
            return { ...state, initialChildId: child?.id };
          });

          return { ...current, states: repaired, transitions };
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

      setInitial: commit(({ context, event }) => {
        const { parentId, childId } = payloadOf<{
          parentId: string;
          childId: string;
        }>(event);
        const current: MachineDocument = context.document;

        return {
          ...current,
          states: current.states.map(state =>
            state.id === parentId ? { ...state, initialChildId: childId } : state,
          ),
        };
      }),

      // ── Transitions ───────────────────────────────────────────────
      addTransition: assign(({ context, event }) => {
        if (isSelfTarget(event)) return context;

        const transition = payloadOf<GraphTransition>(event);
        const current: MachineDocument = context.document;

        return {
          ...context,
          ...commitDocument(context, {
            ...current,
            transitions: [...current.transitions, transition],
          }),
        };
      }),

      updateTransition: assign(({ context, event }) => {
        const { transitionId, patch = {} } = payloadOf<{
          transitionId: string;
          patch?: Partial<GraphTransition>;
        }>(event);
        const current: MachineDocument = context.document;
        const previous = current.transitions.find(
          transition => transition.id === transitionId,
        );

        if (!previous) return context;

        let next = { ...previous, ...patch, id: previous.id };
        const touchesEndpoints =
          patch.sourceId !== undefined || patch.targetId !== undefined;

        if (touchesEndpoints && next.targetId && next.targetId === next.sourceId) {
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
          (touchesEndpoints && next.targetId && next.targetId === next.sourceId)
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
      }),

      deleteTransitions: commit(({ context, event }) => {
        const { transitionIds } = payloadOf<{ transitionIds: string[] }>(event);
        const current: MachineDocument = context.document;
        const removed = new Set(transitionIds);

        return {
          ...current,
          transitions: current.transitions.filter(
            transition => !removed.has(transition.id),
          ),
        };
      }),

      // ── Selection & viewport ───────────────────────────────────────
      select: assign('selection', ({ event }) => {
        const payload = payloadOf<{ stateIds?: string[]; transitionIds?: string[] }>(
          event,
        );

        return {
          stateIds: payload?.stateIds ?? [],
          transitionIds: payload?.transitionIds ?? [],
        };
      }),

      clearSelection: assign('selection', () => noSelection()),

      setViewport: assign('viewport', ({ event }) => payloadOf<Viewport>(event)),

      // ── Focus ─────────────────────────────────────────────────────
      focusContainer: batch(
        assign('focusId', ({ context, event }) => {
          const { stateId } = payloadOf<{ stateId: string }>(event);
          const found = context.document.states.find(
            (state: GraphState) => state.id === stateId,
          );

          return found && found.kind !== 'atomic' ? stateId : context.focusId;
        }),
        assign('focusPath', ({ context, event }) => {
          const { stateId } = payloadOf<{ stateId: string }>(event);
          const found = context.document.states.find(
            (state: GraphState) => state.id === stateId,
          );

          return found && found.kind !== 'atomic'
            ? focusPathOf(context.document, context.focusId)
            : context.focusPath;
        }),
        assign('selection', ({ context, event }) => {
          const { stateId } = payloadOf<{ stateId: string }>(event);
          const found = context.document.states.find(
            (state: GraphState) => state.id === stateId,
          );

          return found && found.kind !== 'atomic'
            ? noSelection()
            : context.selection;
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
        assign('focusId', ({ context, event }) => {
          const { stateId } = payloadOf<{ stateId: string }>(event);
          const found = context.document.states.find(
            (state: GraphState) => state.id === stateId,
          );

          if (!found) return context.focusId;
          return found.kind === 'atomic' ? (found.parentId ?? ROOT_ID) : stateId;
        }),
        assign('focusPath', ({ context, event }) => {
          const { stateId } = payloadOf<{ stateId: string }>(event);
          const found = context.document.states.find(
            (state: GraphState) => state.id === stateId,
          );

          return found
            ? focusPathOf(context.document, context.focusId)
            : context.focusPath;
        }),
        assign('selection', ({ context, event }) => {
          const { stateId } = payloadOf<{ stateId: string }>(event);
          const found = context.document.states.find(
            (state: GraphState) => state.id === stateId,
          );

          return found ? noSelection() : context.selection;
        }),
      ),

      // ── History ───────────────────────────────────────────────────
      undo: assign(({ context }) => {
        const history = context.history;
        const previous: MachineDocument | undefined = history.past.at(-1);

        if (!previous) return context;

        const past = history.past.slice(0, -1);
        const future = [context.document, ...history.future].slice(0, MAX_HISTORY);
        const valid = previous.states.some(state => state.id === context.focusId);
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
      startConnect: assign('interaction', ({ event }) => {
        const { sourceId, point, sourcePort } = payloadOf<{
          sourceId: string;
          point: Position;
          sourcePort?: Port;
        }>(event);

        return { mode: 'connecting' as const, sourceId, point, sourcePort };
      }),

      connectMove: assign('interaction', ({ context, event }) => {
        if (context.interaction.mode !== 'connecting') {
          return context.interaction;
        }

        const { point, targetId } = payloadOf<{
          point: Position;
          targetId?: string;
        }>(event);

        return { ...context.interaction, point, targetId };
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
      startPan: assign('interaction', ({ context, event }) => {
        const { point } = payloadOf<{ point: Position }>(event);

        return { mode: 'panning' as const, start: point, origin: context.viewport };
      }),

      panMove: assign('viewport', ({ context, event }) => {
        if (context.interaction.mode !== 'panning') return context.viewport;

        const { point } = payloadOf<{ point: Position }>(event);
        const { start, origin } = context.interaction;

        return {
          ...origin,
          x: origin.x + (point.x - start.x),
          y: origin.y + (point.y - start.y),
        };
      }),

      endPan: assign('interaction', () => ({ mode: 'idle' as const })),

      cancel: assign('interaction', () => ({ mode: 'idle' as const })),

      // ── Simulation ────────────────────────────────────────────────
      startSimulation: assign(({ context, pContext }) => {
        const runtime = (pContext as EditorPrivateContext).simulation;
        const simulation = startSimulationRuntime(context.document, runtime);

        return { ...context, simulation };
      }),

      stopSimulation: assign(({ context, pContext }) => {
        const runtime = (pContext as EditorPrivateContext).simulation;
        const simulation = stopSimulationRuntime(runtime);

        return { ...context, simulation };
      }),

      restartSimulation: assign(({ context, pContext }) => {
        const runtime = (pContext as EditorPrivateContext).simulation;
        const simulation = restartSimulationRuntime(context.document, runtime);

        return { ...context, simulation };
      }),

      sendSimulationEvent: assign(({ context, event, pContext }) => {
        const runtime = (pContext as EditorPrivateContext).simulation;
        const { event: name } = payloadOf<{ event: string }>(event);
        const simulation = name
          ? sendSimulationRuntime(runtime, name)
          : runtime.snapshot;

        return { ...context, simulation };
      }),

      syncSimulation: assign(({ context, event, pContext }) => {
        const runtime = (pContext as EditorPrivateContext).simulation;
        const simulation = payloadOf<SimulationSnapshot>(event);
        runtime.snapshot = simulation;

        return { ...context, simulation };
      }),
    },
  };
}) as any);
