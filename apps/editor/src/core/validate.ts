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
        message: 'La racine du document est absente.',
      },
    ];
  }

  const children = childrenOf(document, root.id);
  if (children.length === 0) {
    diagnostics.push({
      severity: 'error',
      code: 'E_ROOT_EMPTY',
      message: 'La machine ne contient aucun état.',
    });
  }

  for (const state of document.states) {
    if (state.parentId === undefined) continue;

    if (!state.name.trim()) {
      diagnostics.push({
        severity: 'error',
        code: 'E_EMPTY_NAME',
        message: 'Un état a un nom vide.',
        stateId: state.id,
      });
    }

    if (state.name.includes('/')) {
      diagnostics.push({
        severity: 'error',
        code: 'E_NAME_SLASH',
        message: `Le nom "${state.name}" ne doit pas contenir "/".`,
        stateId: state.id,
      });
    }

    const siblings = childrenOf(document, state.parentId);
    const dups = duplicates(siblings.map(s => s.name));
    if (dups.includes(state.name)) {
      diagnostics.push({
        severity: 'error',
        code: 'E_DUP_SIBLING_NAME',
        message: `Nom dupliqué entre frères : "${state.name}".`,
        stateId: state.id,
      });
    }

    if (state.kind === 'compound' && !state.initialChildId) {
      diagnostics.push({
        severity: 'error',
        code: 'E_COMPOUND_NO_INITIAL',
        message: `L'état composé "${state.name}" n'a pas d'état initial.`,
        stateId: state.id,
      });
    }

    if (state.kind === 'parallel' && state.initialChildId) {
      diagnostics.push({
        severity: 'error',
        code: 'E_PARALLEL_INITIAL',
        message: `L'état parallèle "${state.name}" ne doit pas avoir d'initial.`,
        stateId: state.id,
      });
    }

    if (state.kind === 'atomic' && childrenOf(document, state.id).length > 0) {
      diagnostics.push({
        severity: 'error',
        code: 'E_ATOMIC_CHILDREN',
        message: `L'état atomique "${state.name}" ne doit pas avoir d'enfants.`,
        stateId: state.id,
      });
    }
  }

  for (const transition of document.transitions) {
    if (transition.targetId && transition.targetId === transition.sourceId) {
      diagnostics.push({
        severity: 'error',
        code: 'E_SELF_TARGET',
        message: 'Une transition ne peut pas avoir la même source et la même cible.',
        transitionId: transition.id,
      });
    }

    if (!transition.targetId && !transition.targetPath) {
      if (transition.kind === 'always') {
        diagnostics.push({
          severity: 'error',
          code: 'E_ALWAYS_NO_TARGET',
          message: 'Une transition "always" doit avoir une cible.',
          transitionId: transition.id,
        });
      }

      if (transition.actions.length === 0) {
        diagnostics.push({
          severity: 'error',
          code: 'E_INTERNAL_NO_ACTIONS',
          message: 'Une transition interne doit avoir au moins une action.',
          transitionId: transition.id,
        });
      }
    }

    if (transition.kind === 'on' && !transition.event?.trim()) {
      diagnostics.push({
        severity: 'error',
        code: 'E_EVENT_MISSING',
        message: 'Une transition "on" doit avoir un événement.',
        transitionId: transition.id,
      });
    }

    if (transition.kind === 'after' && !transition.delay?.trim()) {
      diagnostics.push({
        severity: 'error',
        code: 'E_DELAY_MISSING',
        message: 'Une transition "after" doit avoir un delay.',
        transitionId: transition.id,
      });
    }

    if (transition.targetPath && !transition.targetId) {
      diagnostics.push({
        severity: 'error',
        code: 'E_MISSING_TARGET',
        message: `Cible introuvable : "${transition.targetPath}".`,
        transitionId: transition.id,
      });
    }
  }

  return diagnostics;
};
