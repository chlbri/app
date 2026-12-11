import type { EditorContext, EditorTheme, Position } from '../../core/types';

/**
 * Minimal editor service contract consumed by the canvas view.
 *
 * The view only needs read access to the machine state, a subscription
 * channel, and a way to dispatch events.
 *
 * @see -- type {@linkcode EditorContext}
 */
export type EditorService = {
  /** Current machine snapshot holding the editor context. */
  state: { context: EditorContext; value: unknown };
  /** Starts the underlying machine. */
  start: () => void;
  /**
   * Registers a listener notified on every machine transition.
   */
  subscribe: (listener: (state: { context: EditorContext }) => void) => {
    unsubscribe: () => void;
    close?: () => void;
  };
  /** Dispatches an event into the machine. */
  send: (event: any) => any;
};

/**
 * Arrowhead queued during edge rendering.
 *
 * @see -- type {@linkcode Position}
 */
export type EdgeArrow = { from: Position; to: Position; color: string };

/** Badge category drawn on cards and on the container frame. */
export type BadgeKind = keyof EditorTheme['badge'];

/**
 * Colour palette used to draw a single badge.
 *
 * @see -- type {@linkcode EditorTheme}
 */
export type BadgePalette = EditorTheme['badge'][BadgeKind];

/** Interactive action discovered under the pointer. */
export type CanvasAction =
  | { type: 'add-child'; stateId: string }
  | { type: 'delete-state'; stateId: string }
  | { type: 'delete-transition'; transitionId: string };
