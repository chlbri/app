import type { GraphState, MachineDocument } from './types';

export const childrenOf = (
  document: MachineDocument,
  parentId: string,
): GraphState[] => document.states.filter(state => state.parentId === parentId);

export const stateById = (
  document: MachineDocument,
  stateId: string,
): GraphState | undefined => document.states.find(state => state.id === stateId);

export const pathOf = (document: MachineDocument, stateId: string): string => {
  const segments: string[] = [];
  let current = stateById(document, stateId);

  while (current && current.parentId !== undefined) {
    segments.unshift(current.name);
    current = stateById(document, current.parentId);
  }

  return '/' + segments.join('/');
};

export const pathOfState = (states: GraphState[], stateId: string): string => {
  const segments: string[] = [];
  let current = states.find(state => state.id === stateId);

  while (current && current.parentId !== undefined) {
    segments.unshift(current.name);
    current = states.find(state => state.id === current!.parentId);
  }

  return '/' + segments.join('/');
};

export const focusPathOf = (
  document: MachineDocument,
  focusId: string,
): string[] => {
  const path: string[] = [];
  let current = stateById(document, focusId);

  while (current) {
    if (current.id === focusId) path.unshift(current.name || 'root');
    else path.unshift(current.name);

    if (current.parentId === undefined) break;
    current = stateById(document, current.parentId);
  }

  return path.length > 0 ? path : ['root'];
};

export const isDescendant = (
  document: MachineDocument,
  stateId: string,
  ancestorId: string,
): boolean => {
  let current = stateById(document, stateId);

  while (current) {
    if (current.parentId === ancestorId) return true;
    if (current.parentId === undefined) return false;
    current = stateById(document, current.parentId);
  }

  return false;
};
