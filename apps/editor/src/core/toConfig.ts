import { GuardConfig } from '@bemedev/app-contract';

import { childrenOf, pathOf } from './paths';
import type {
  GraphState,
  GraphTransition,
  MachineDocument,
  TransitionKind,
} from './types';

const oneOrArray = <T>(values: T[]): T | T[] =>
  values.length === 1 ? values[0] : values;

const entryOf = (
  document: MachineDocument,
  transition: GraphTransition,
): string | Record<string, unknown> => {
  const target = transition.targetId
    ? pathOf(document, transition.targetId)
    : transition.targetPath;

  const payload: Record<string, unknown> = {};
  if (target) payload.target = target;
  if (transition.actions.length > 0) {
    payload.actions = oneOrArray(transition.actions);
  }
  if (transition.guards.length > 0) {
    payload.guards = oneOrArray(transition.guards as GuardConfig[]);
  }

  const keys = Object.keys(payload);
  if (keys.length === 1 && target) return target;
  return payload;
};

const groupBy = <T>(items: T[], key: (item: T) => string): Map<string, T[]> => {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    const list = map.get(k) ?? [];
    list.push(item);
    map.set(k, list);
  }
  return map;
};

const byOrder = (a: GraphTransition, b: GraphTransition) => a.order - b.order;

const transitionsOf = (
  document: MachineDocument,
  stateId: string,
  kind: TransitionKind,
): GraphTransition[] =>
  document.transitions
    .filter(t => t.sourceId === stateId && t.kind === kind)
    .sort(byOrder);

const buildNode = (
  document: MachineDocument,
  state: GraphState,
): Record<string, unknown> => {
  const config: Record<string, unknown> = {};

  if (state.entry.length > 0) config.entry = oneOrArray(state.entry);
  if (state.exit.length > 0) config.exit = oneOrArray(state.exit);
  if (state.tags.length > 0) config.tags = oneOrArray(state.tags);
  if (state.activities !== undefined) config.activities = state.activities;
  if (state.actors !== undefined) config.actors = state.actors;

  const on = transitionsOf(document, state.id, 'on');
  if (on.length > 0) {
    const groups = groupBy(on, t => t.event ?? '');
    const map: Record<string, unknown> = {};
    for (const [event, list] of groups) {
      const entries = list.sort(byOrder).map(t => entryOf(document, t));
      map[event] = entries.length === 1 ? entries[0] : entries;
    }
    config.on = map;
  }

  const after = transitionsOf(document, state.id, 'after');
  if (after.length > 0) {
    const groups = groupBy(after, t => t.delay ?? '');
    const map: Record<string, unknown> = {};
    for (const [delay, list] of groups) {
      const entries = list.sort(byOrder).map(t => entryOf(document, t));
      map[delay] = entries.length === 1 ? entries[0] : entries;
    }
    config.after = map;
  }

  const always = transitionsOf(document, state.id, 'always');
  if (always.length > 0) {
    const entries = always.map(t => entryOf(document, t));
    config.always = entries.length === 1 ? entries[0] : entries;
  }

  if (state.kind === 'compound' || state.kind === 'parallel') {
    const children = childrenOf(document, state.id);
    const states: Record<string, unknown> = {};
    for (const child of children) {
      states[child.name] = buildNode(document, child);
    }
    config.states = states;

    if (state.kind === 'parallel') {
      config.type = 'parallel';
    } else {
      const initial = children.find(child => child.id === state.initialChildId);
      config.initial = initial?.name ?? children[0]?.name;
    }
  }

  return config;
};

export const toMachineConfig = (
  document: MachineDocument,
): Record<string, unknown> => {
  const root = document.states.find(state => state.parentId === undefined);
  if (!root) return { initial: 'idle', states: {} };

  const children = childrenOf(document, root.id);
  const states: Record<string, unknown> = {};
  for (const child of children) {
    states[child.name] = buildNode(document, child);
  }

  const initial = children.find(child => child.id === root.initialChildId);
  const config: Record<string, unknown> = {
    initial: initial?.name ?? children[0]?.name,
    states,
  };

  if (document.meta.strict !== undefined) config.strict = document.meta.strict;
  if (document.meta.longRuns !== undefined) {
    config.__longRuns = document.meta.longRuns;
  }

  return config;
};
