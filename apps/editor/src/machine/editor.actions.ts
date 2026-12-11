import { ROOT_ID } from '../core/ids';
import { focusPathOf } from '../core/paths';
import type {
  EditorContext,
  EditorEvent,
  GraphState,
  MachineDocument,
} from '../core/types';
import { validateDocument } from '../core/validate';

const MAX_HISTORY = 80;

const withDocument = (
  context: EditorContext,
  document: MachineDocument,
): Partial<EditorContext> => ({
  revision: context.revision + 1,
  document,
  diagnostics: validateDocument(document),
  history: {
    past: [...context.history.past, context.document].slice(-MAX_HISTORY),
    future: [],
  },
});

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

const withFocus = (
  document: MachineDocument,
  focusId: string,
): Pick<EditorContext, 'focusId' | 'focusPath'> => ({
  focusId,
  focusPath: focusPathOf(document, focusId),
});

const addState = (
  context: EditorContext,
  state: GraphState,
): Partial<EditorContext> => {
  const states = [...context.document.states, state];

  if (!state.parentId) {
    return withDocument(context, { ...context.document, states });
  }

  const parent = states.find(item => item.id === state.parentId);
  if (!parent) {
    return withDocument(context, { ...context.document, states });
  }

  const promote =
    parent.kind === 'atomic' ||
    (parent.kind === 'compound' && !parent.initialChildId);

  if (!promote) {
    return withDocument(context, { ...context.document, states });
  }

  return withDocument(context, {
    ...context.document,
    states: states.map(item =>
      item.id === parent.id
        ? {
            ...item,
            kind: parent.kind === 'atomic' ? 'compound' : item.kind,
            initialChildId: item.initialChildId ?? state.id,
          }
        : item,
    ),
  });
};

const updateState = (
  context: EditorContext,
  stateId: string,
  patch: Partial<GraphState>,
): Partial<EditorContext> => {
  // The whole machine is represented by the root state: its name is fixed and
  // must never change.
  const nextPatch = { ...patch };
  if (stateId === ROOT_ID) delete nextPatch.name;

  const document: MachineDocument = {
    ...context.document,
    states: context.document.states.map(state =>
      state.id === stateId ? { ...state, ...nextPatch, id: state.id } : state,
    ),
  };
  return withDocument(context, document);
};

const deleteStates = (
  context: EditorContext,
  stateIds: string[],
): Partial<EditorContext> => {
  const removed = new Set<string>();

  for (const stateId of stateIds) {
    for (const id of descendantsOf(context.document, stateId)) removed.add(id);
  }

  const states = context.document.states.filter(state => !removed.has(state.id));
  const transitions = context.document.transitions.filter(
    transition =>
      !removed.has(transition.sourceId) &&
      (!transition.targetId || !removed.has(transition.targetId)),
  );

  // Repair initial links and demote containers that lost their last child.
  const repaired = states.map(state => {
    let next = state;

    if (next.initialChildId && removed.has(next.initialChildId)) {
      const child = states.find(item => item.parentId === next.id);
      next = { ...next, initialChildId: child?.id };
    }

    const hasChildren = states.some(item => item.parentId === next.id);
    if (next.parentId !== undefined && next.kind !== 'atomic' && !hasChildren) {
      next = { ...next, kind: 'atomic', initialChildId: undefined };
    }

    return next;
  });

  const focusExists = repaired.some(state => state.id === context.focusId);
  const focusId = focusExists ? context.focusId : 'root';

  return {
    ...withDocument(context, { ...context.document, states: repaired, transitions }),
    ...withFocus({ ...context.document, states: repaired, transitions }, focusId),
    selection: { stateIds: [], transitionIds: [] },
  };
};

const setInitial = (
  context: EditorContext,
  parentId: string,
  childId: string,
): Partial<EditorContext> => {
  const document: MachineDocument = {
    ...context.document,
    states: context.document.states.map(state =>
      state.id === parentId ? { ...state, initialChildId: childId } : state,
    ),
  };
  return withDocument(context, document);
};

const addTransition = (
  context: EditorContext,
  transition: EditorContext['document']['transitions'][number],
): Partial<EditorContext> => {
  if (transition.targetId && transition.targetId === transition.sourceId) {
    return {};
  }

  return withDocument(context, {
    ...context.document,
    transitions: [...context.document.transitions, transition],
  });
};

const updateTransition = (
  context: EditorContext,
  transitionId: string,
  patch: Partial<EditorContext['document']['transitions'][number]>,
): Partial<EditorContext> => {
  const current = context.document.transitions.find(
    transition => transition.id === transitionId,
  );
  if (!current) return {};

  let next = { ...current, ...patch, id: current.id };
  const touchesEndpoints =
    patch.sourceId !== undefined || patch.targetId !== undefined;

  if (touchesEndpoints && next.targetId && next.targetId === next.sourceId) {
    if (patch.targetId !== undefined) {
      next = { ...next, targetId: current.targetId };
    }
    if (
      next.targetId &&
      next.targetId === next.sourceId &&
      patch.sourceId !== undefined
    ) {
      next = { ...next, sourceId: current.sourceId };
    }
  }

  // A transition can never target its own source. Ignore the conflicting
  // endpoint change while still applying the rest of the patch.
  if (touchesEndpoints && next.targetId && next.targetId === next.sourceId) {
    return {};
  }

  const changesOtherFields = Object.keys(patch).some(
    key => key !== 'sourceId' && key !== 'targetId',
  );
  if (
    !changesOtherFields &&
    next.sourceId === current.sourceId &&
    next.targetId === current.targetId
  ) {
    return {};
  }

  return withDocument(context, {
    ...context.document,
    transitions: context.document.transitions.map(transition =>
      transition.id === transitionId ? next : transition,
    ),
  });
};

const deleteTransitions = (
  context: EditorContext,
  transitionIds: string[],
): Partial<EditorContext> => {
  const removed = new Set(transitionIds);
  return withDocument(context, {
    ...context.document,
    transitions: context.document.transitions.filter(
      transition => !removed.has(transition.id),
    ),
  });
};

const undo = (context: EditorContext): Partial<EditorContext> => {
  const previous = context.history.past.at(-1);
  if (!previous) return {};

  const past = context.history.past.slice(0, -1);
  const future = [context.document, ...context.history.future].slice(0, MAX_HISTORY);
  const focusId = previous.states.some(state => state.id === context.focusId)
    ? context.focusId
    : 'root';

  return {
    revision: context.revision + 1,
    document: previous,
    diagnostics: validateDocument(previous),
    history: { past, future },
    focusId,
    focusPath: focusPathOf(previous, focusId),
    selection: { stateIds: [], transitionIds: [] },
  };
};

const redo = (context: EditorContext): Partial<EditorContext> => {
  const next = context.history.future[0];
  if (!next) return {};

  const future = context.history.future.slice(1);
  const past = [...context.history.past, context.document].slice(-MAX_HISTORY);
  const focusId = next.states.some(state => state.id === context.focusId)
    ? context.focusId
    : 'root';

  return {
    revision: context.revision + 1,
    document: next,
    diagnostics: validateDocument(next),
    history: { past, future },
    focusId,
    focusPath: focusPathOf(next, focusId),
    selection: { stateIds: [], transitionIds: [] },
  };
};

export const reduceEditor = (
  context: EditorContext,
  event: EditorEvent | { type: string; payload?: any },
): Partial<EditorContext> => {
  switch (event.type) {
    case 'ADD_STATE':
      return addState(context, event.payload as GraphState);

    case 'UPDATE_STATE':
      return updateState(context, event.payload.stateId, event.payload.patch);

    case 'DELETE_STATES':
      return deleteStates(context, event.payload.stateIds);

    case 'SET_INITIAL':
      return setInitial(context, event.payload.parentId, event.payload.childId);

    case 'ADD_TRANSITION':
      return addTransition(context, event.payload);

    case 'UPDATE_TRANSITION':
      return updateTransition(
        context,
        event.payload.transitionId,
        event.payload.patch,
      );

    case 'DELETE_TRANSITIONS':
      return deleteTransitions(context, event.payload.transitionIds);

    case 'SELECT':
      return {
        selection: {
          stateIds: event.payload?.stateIds ?? [],
          transitionIds: event.payload?.transitionIds ?? [],
        },
      };

    case 'CLEAR_SELECTION':
      return { selection: { stateIds: [], transitionIds: [] } };

    case 'SET_VIEWPORT':
      return { viewport: event.payload };

    case 'FOCUS_CONTAINER': {
      const stateId = event.payload?.stateId;
      const found = context.document.states.find(state => state.id === stateId);
      if (!found || found.kind === 'atomic') return {};
      return {
        ...withFocus(context.document, stateId),
        selection: { stateIds: [], transitionIds: [] },
      };
    }

    case 'FOCUS_PARENT': {
      const focus = context.document.states.find(
        state => state.id === context.focusId,
      );
      if (!focus?.parentId) return {};
      return {
        ...withFocus(context.document, focus.parentId),
        selection: { stateIds: [], transitionIds: [] },
      };
    }

    case 'SET_FOCUS': {
      const stateId = event.payload?.stateId;
      const found = context.document.states.find(state => state.id === stateId);
      if (!found) return {};
      if (found.kind === 'atomic') {
        return {
          ...withFocus(context.document, found.parentId ?? 'root'),
          selection: { stateIds: [], transitionIds: [] },
        };
      }
      return {
        ...withFocus(context.document, stateId),
        selection: { stateIds: [], transitionIds: [] },
      };
    }

    case 'UNDO':
      return undo(context);

    case 'REDO':
      return redo(context);

    case 'START_CONNECT':
      return {
        interaction: {
          mode: 'connecting',
          sourceId: event.payload.sourceId,
          point: event.payload.point,
          sourcePort: event.payload.sourcePort,
        },
      };

    case 'CONNECT_MOVE': {
      if (context.interaction.mode !== 'connecting') return {};
      return {
        interaction: {
          ...context.interaction,
          point: event.payload.point,
          targetId: event.payload.targetId,
        },
      };
    }

    case 'END_CONNECT': {
      if (context.interaction.mode !== 'connecting') return {};
      const { sourceId, targetId } = context.interaction;
      if (!targetId || targetId === sourceId)
        return { interaction: { mode: 'idle' } };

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

      const steps = addTransition(
        { ...context, interaction: { mode: 'idle' } },
        transition,
      );
      return {
        ...steps,
        selection: { stateIds: [], transitionIds: [transition.id] },
        interaction: { mode: 'idle' },
      };
    }

    case 'START_PAN':
      return {
        interaction: {
          mode: 'panning',
          start: event.payload.point,
          origin: context.viewport,
        },
      };

    case 'PAN_MOVE': {
      if (context.interaction.mode !== 'panning') return {};
      const { start, origin } = context.interaction;
      return {
        viewport: {
          ...origin,
          x: origin.x + (event.payload.point.x - start.x),
          y: origin.y + (event.payload.point.y - start.y),
        },
      };
    }

    case 'END_PAN':
      return { interaction: { mode: 'idle' } };

    case 'CANCEL':
      return { interaction: { mode: 'idle' } };

    default:
      return {};
  }
};
