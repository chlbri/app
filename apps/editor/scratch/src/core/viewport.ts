import type { Position, Rect, Viewport } from './types';

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.4;

export const clampZoom = (zoom: number): number =>
  Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));

export const screenToWorld = (
  point: Position,
  canvasRect: Rect,
  viewport: Viewport,
): Position => ({
  x: (point.x - canvasRect.x - viewport.x) / viewport.zoom,
  y: (point.y - canvasRect.y - viewport.y) / viewport.zoom,
});

export const zoomAtPoint = (
  viewport: Viewport,
  canvasRect: Rect,
  pointer: Position,
  factor: number,
): Viewport => {
  const world = screenToWorld(pointer, canvasRect, viewport);
  const zoom = clampZoom(viewport.zoom * factor);
  return {
    zoom,
    x: pointer.x - canvasRect.x - world.x * zoom,
    y: pointer.y - canvasRect.y - world.y * zoom,
  };
};

export const fitView = (bounds: Rect, canvasRect: Rect, padding = 64): Viewport => {
  const width = Math.max(1, canvasRect.width - padding * 2);
  const height = Math.max(1, canvasRect.height - padding * 2);
  const zoom = clampZoom(
    Math.min(width / Math.max(bounds.width, 1), height / Math.max(bounds.height, 1)),
  );

  return {
    zoom,
    x: canvasRect.width / 2 - (bounds.x + bounds.width / 2) * zoom,
    y: canvasRect.height / 2 - (bounds.y + bounds.height / 2) * zoom,
  };
};
