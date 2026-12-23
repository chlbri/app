import { toArray } from '@bemedev/app';
import type { Contract, GuardConfig } from '@bemedev/app-contract';

import { ROOT_ID, createId } from './ids';
import { pathOfState } from './paths';
import type {
  GraphState,
  GraphTransition,
  MachineDocument,
  StateKind,
  TransitionKind,
} from './types';

type RawTransition = {
  target?: string;
  actions?: string | string[];
  guards?: GuardConfig | GuardConfig[];
};

const normalizeTransition = (value: unknown): RawTransition => {
  if (typeof value === 'string') return { target: value };
  if (value && typeof value === 'object') return value as RawTransition;
  return {};
};

const kindOf = (config: any): StateKind => {
  if (config?.type === 'parallel') return 'parallel';
  if (config?.states && typeof config.states === 'object') return 'compound';
  return 'atomic';
};

const actionsOf = (value: unknown): string[] =>
  toArray(value as string | string[] | undefined);

const guardsOf = (value: unknown): GuardConfig[] =>
  toArray(value as GuardConfig | GuardConfig[] | undefined);

export const fromContract = (contract: Contract): MachineDocument => {
  const config = contract.config as any;
  const states: GraphState[] = [];
  const transitions: GraphTransition[] = [];
  const rawByState = new Map<string, any>();

  const root: GraphState = {
    id: ROOT_ID,
    name: '',
    kind: 'compound',
    entry: [],
    exit: [],
    tags: [],
  };

  states.push(root);
  rawByState.set(ROOT_ID, config);

  const walk = (name: string, node: any, parentId: string): string | undefined => {
    const id = createId('state');
    const kind = kindOf(node);

    const state: GraphState = {
      id,
      name,
      parentId,
      kind,
      entry: toArray(node?.entry as string | string[] | undefined),
      exit: toArray(node?.exit as string | string[] | undefined),
      tags: toArray(node?.tags as string | string[] | undefined),
      activities: node?.activities,
      actors: node?.actors,
    };

    states.push(state);
    rawByState.set(id, node);

    if (node?.states && typeof node.states === 'object') {
      const childIds: string[] = [];

      for (const [childName, childConfig] of Object.entries(node.states)) {
        const childId = walk(childName, childConfig, id);
        if (childId) childIds.push(childId);
      }

      if (kind === 'compound') {
        const initialName = node.initial ?? Object.keys(node.states)[0];
        const initialId = childIds.find(
          childId => states.find(s => s.id === childId)?.name === initialName,
        );
        if (initialId) state.initialChildId = initialId;
      }
    }

    return id;
  };

  // Root children.
  if (config?.states && typeof config.states === 'object') {
    for (const [name, node] of Object.entries(config.states)) {
      walk(name, node, ROOT_ID);
    }
  }

  if (config?.initial) {
    const initial = states.find(
      state => state.parentId === ROOT_ID && state.name === config.initial,
    );
    if (initial) root.initialChildId = initial.id;
  }

  // Path -> id index.
  const idByPath = new Map<string, string>();
  for (const state of states) {
    if (state.parentId === undefined) continue;
    idByPath.set(pathOfState(states, state.id), state.id);
  }

  const addTransitions = (stateId: string, raw: any) => {
    if (!raw) return;

    const groups: Array<{ kind: TransitionKind; label?: string; entries: unknown }> =
      [];

    if (raw.on && typeof raw.on === 'object') {
      for (const [event, entries] of Object.entries(raw.on)) {
        groups.push({ kind: 'on', label: event, entries });
      }
    }

    if (raw.after && typeof raw.after === 'object') {
      for (const [delay, entries] of Object.entries(raw.after)) {
        groups.push({ kind: 'after', label: delay, entries });
      }
    }

    if (raw.always !== undefined) {
      groups.push({ kind: 'always', entries: raw.always });
    }

    for (const group of groups) {
      const list = Array.isArray(group.entries) ? group.entries : [group.entries];

      list.forEach((entry, order) => {
        const normalized = normalizeTransition(entry);

        const transition: GraphTransition = {
          id: createId('transition'),
          sourceId: stateId,
          kind: group.kind,
          event: group.kind === 'on' ? group.label : undefined,
          delay: group.kind === 'after' ? group.label : undefined,
          guards: guardsOf(normalized.guards),
          actions: actionsOf(normalized.actions),
          order,
        };

        if (normalized.target) {
          const targetId = idByPath.get(normalized.target);
          if (targetId) transition.targetId = targetId;
          else transition.targetPath = normalized.target;
        }

        transitions.push(transition);
      });
    }
  };

  for (const state of states) {
    addTransitions(state.id, rawByState.get(state.id));
  }

  return {
    version: 1,
    meta: {
      name: (config as any)?.name ?? 'machine',
      strict: config?.strict,
      longRuns: config?.__longRuns,
    },
    states,
    transitions,
  };
};
