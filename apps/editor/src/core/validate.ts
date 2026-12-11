import { childrenOf } from './paths';
import type { Diagnostic, MachineDocument } from './types';

const duplicates = (names: string[]): string[] => {
  const seen = new Set<string>();
  const out = new Set<string>();
  for (const name of names) {
    if (seen.has(name)) out.add(name);
    seen.add(name);
  }
  return [...out];
};

export const validateDocument = (document: MachineDocument): Diagnostic[] => {
  const diagnostics: Diagnostic[] = [];
  const root = document.states.find(state => state.parentId === undefined);

  if (!root) {
    return [
      {
        severity: 'error',
        code: 'E_ROOT_EMPTY',
        message: 'The document root is missing.',
      },
    ];
  }

  const children = childrenOf(document, root.id);
  if (children.length === 0) {
    diagnostics.push({
      severity: 'error',
      code: 'E_ROOT_EMPTY',
      message: 'The machine has no states.',
    });
  }

  for (const state of document.states) {
    if (state.parentId === undefined) continue;

    if (!state.name.trim()) {
      diagnostics.push({
        severity: 'error',
        code: 'E_EMPTY_NAME',
        message: 'A state has an empty name.',
        stateId: state.id,
      });
    }

    if (state.name.includes('/')) {
      diagnostics.push({
        severity: 'error',
        code: 'E_NAME_SLASH',
        message: `The name "${state.name}" must not contain "/".`,
        stateId: state.id,
      });
    }

    const siblings = childrenOf(document, state.parentId);
    const dups = duplicates(siblings.map(s => s.name));
    if (dups.includes(state.name)) {
      diagnostics.push({
        severity: 'error',
        code: 'E_DUP_SIBLING_NAME',
        message: `Duplicate name among siblings: "${state.name}".`,
        stateId: state.id,
      });
    }

    if (state.kind === 'compound' && !state.initialChildId) {
      diagnostics.push({
        severity: 'error',
        code: 'E_COMPOUND_NO_INITIAL',
        message: `Compound state "${state.name}" has no initial state.`,
        stateId: state.id,
      });
    }

    if (state.kind === 'parallel' && state.initialChildId) {
      diagnostics.push({
        severity: 'error',
        code: 'E_PARALLEL_INITIAL',
        message: `Parallel state "${state.name}" must not have an initial state.`,
        stateId: state.id,
      });
    }

    if (state.kind === 'atomic' && childrenOf(document, state.id).length > 0) {
      diagnostics.push({
        severity: 'error',
        code: 'E_ATOMIC_CHILDREN',
        message: `Atomic state "${state.name}" must not have children.`,
        stateId: state.id,
      });
    }
  }

  for (const transition of document.transitions) {
    if (transition.targetId && transition.targetId === transition.sourceId) {
      diagnostics.push({
        severity: 'error',
        code: 'E_SELF_TARGET',
        message: 'A transition cannot have the same source and target.',
        transitionId: transition.id,
      });
    }

    if (!transition.targetId && !transition.targetPath) {
      if (transition.kind === 'always') {
        diagnostics.push({
          severity: 'error',
          code: 'E_ALWAYS_NO_TARGET',
          message: 'An "always" transition must have a target.',
          transitionId: transition.id,
        });
      }

      if (transition.actions.length === 0) {
        diagnostics.push({
          severity: 'error',
          code: 'E_INTERNAL_NO_ACTIONS',
          message: 'An internal transition must have at least one action.',
          transitionId: transition.id,
        });
      }
    }

    if (transition.kind === 'on' && !transition.event?.trim()) {
      diagnostics.push({
        severity: 'error',
        code: 'E_EVENT_MISSING',
        message: 'An "on" transition must have an event.',
        transitionId: transition.id,
      });
    }

    if (transition.kind === 'after' && !transition.delay?.trim()) {
      diagnostics.push({
        severity: 'error',
        code: 'E_DELAY_MISSING',
        message: 'An "after" transition must have a delay.',
        transitionId: transition.id,
      });
    }

    if (transition.targetPath && !transition.targetId) {
      diagnostics.push({
        severity: 'error',
        code: 'E_MISSING_TARGET',
        message: `Target not found: "${transition.targetPath}".`,
        transitionId: transition.id,
      });
    }
  }

  return diagnostics;
};
