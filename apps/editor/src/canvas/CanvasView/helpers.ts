import type { EditorTheme, Position, Rect } from '../../core/types';
import type { BadgeKind, BadgePalette } from './types';

/** Radius of a port handle when drawn in its emphasised state. */
export const HANDLE_RADIUS = 6;
/** Base padding between the layout bounds and the container frame. */
export const FRAME_PADDING = 44;
/** Minimum padding kept between the frame and inner content. */
export const MIN_FRAME_PADDING = 25;
/** Radius of the circular "add" and "delete" action buttons. */
export const ACTION_RADIUS = 10;
/** Margin kept around the frame when fitting the viewport. */
export const FIT_MARGIN = 15;
/** Vertical space reserved above the frame for the parent label when fitting. */
export const LABEL_FIT_HEIGHT = 59;
/** Gap between the last routed point and the arrow tip. */
export const EDGE_ARROW_GAP = 4;

/** Ordered badge categories rendered left to right. */
export const BADGE_KINDS: BadgeKind[] = ['states', 'events', 'activities'];

/** Palette applied to a badge whose count is zero. */
export const MUTED_BADGE: BadgePalette = {
  background: 'rgba(30, 41, 59, 0.55)',
  border: 'rgba(71, 85, 105, 0.45)',
  text: '#64748b',
};

/**
 * Returns the singular or plural noun for a badge kind.
 *
 * @param kind - Badge category of type {@linkcode BadgeKind}.
 * @param count - Number of items represented by the badge.
 *
 * @returns The matching noun, singular when `count` is 1.
 */
export const badgeLabel = (kind: BadgeKind, count: number): string => {
  if (kind === 'states') return count === 1 ? 'state' : 'states';
  if (kind === 'events') return count === 1 ? 'event' : 'events';
  return count === 1 ? 'activity' : 'activities';
};

/**
 * Computes the shortest distance between a point and a line segment.
 *
 * @param point - Point to measure from of type {@linkcode Position}.
 * @param a - First segment endpoint of type {@linkcode Position}.
 * @param b - Second segment endpoint of type {@linkcode Position}.
 *
 * @returns The distance in world units.
 */
export const distanceToSegment = (
  point: Position,
  a: Position,
  b: Position,
): number => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return Math.hypot(point.x - a.x, point.y - a.y);

  const t = Math.max(
    0,
    Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared),
  );
  return Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy));
};

/**
 * Tells whether a point lies inside a rectangle (borders included).
 *
 * @param point - Point to test of type {@linkcode Position}.
 * @param rect - Rectangle to test against of type {@linkcode Rect}.
 *
 * @returns `true` when the point is within the rectangle.
 */
export const pointInRect = (point: Position, rect: Rect): boolean =>
  point.x >= rect.x &&
  point.x <= rect.x + rect.width &&
  point.y >= rect.y &&
  point.y <= rect.y + rect.height;

/**
 * Returns the midpoint of one side of a rectangle.
 *
 * @param rect - Source rectangle of type {@linkcode Rect}.
 * @param side - Side to anchor on.
 *
 * @returns The anchor point of type {@linkcode Position}.
 */
export const anchor = (rect: Rect, side: 'left' | 'right' | 'top' | 'bottom') => {
  switch (side) {
    case 'left':
      return { x: rect.x, y: rect.y + rect.height / 2 };
    case 'right':
      return { x: rect.x + rect.width, y: rect.y + rect.height / 2 };
    case 'top':
      return { x: rect.x + rect.width / 2, y: rect.y };
    case 'bottom':
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height };
  }
};

/**
 * Begins a rounded-rectangle path on the canvas context.
 *
 * @param ctx - Canvas 2D context of type {@linkcode CanvasRenderingContext2D}.
 * @param rect - Rectangle to trace of type {@linkcode Rect}.
 * @param radius - Corner radius in world units.
 */
export const roundedRect = (
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  radius: number,
) => {
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.width, rect.height, radius);
};

/**
 * Grows a rectangle by the same amount on every side.
 *
 * @param rect - Rectangle to inflate of type {@linkcode Rect}.
 * @param amount - Padding added on each side.
 *
 * @returns The inflated rectangle of type {@linkcode Rect}.
 */
export const inflateRect = (rect: Rect, amount: number): Rect => ({
  x: rect.x - amount,
  y: rect.y - amount,
  width: rect.width + amount * 2,
  height: rect.height + amount * 2,
});

/**
 * Returns the smallest rectangle enclosing two rectangles.
 *
 * @param a - First rectangle of type {@linkcode Rect}.
 * @param b - Second rectangle of type {@linkcode Rect}.
 *
 * @returns The union rectangle of type {@linkcode Rect}.
 */
export const unionRect = (a: Rect, b: Rect): Rect => {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {
    x,
    y,
    width: Math.max(a.x + a.width, b.x + b.width) - x,
    height: Math.max(a.y + a.height, b.y + b.height) - y,
  };
};

/**
 * Strokes a straight line between two points.
 *
 * @param ctx - Canvas 2D context of type {@linkcode CanvasRenderingContext2D}.
 * @param a - Start point of type {@linkcode Position}.
 * @param b - End point of type {@linkcode Position}.
 */
export const line = (ctx: CanvasRenderingContext2D, a: Position, b: Position) => {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
};

/**
 * Draws a filled triangular arrowhead pointing from `from` toward `to`.
 *
 * @param ctx - Canvas 2D context of type {@linkcode CanvasRenderingContext2D}.
 * @param from - Point the arrow comes from of type {@linkcode Position}.
 * @param to - Point the arrow tip lands on of type {@linkcode Position}.
 * @param color - Fill colour of the arrowhead.
 * @param size - Length of the arrowhead in world units.
 */
export const arrowHead = (
  ctx: CanvasRenderingContext2D,
  from: Position,
  to: Position,
  color: string,
  size = 9,
) => {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(
    to.x - size * Math.cos(angle - Math.PI / 7),
    to.y - size * Math.sin(angle - Math.PI / 7),
  );
  ctx.lineTo(
    to.x - size * Math.cos(angle + Math.PI / 7),
    to.y - size * Math.sin(angle + Math.PI / 7),
  );
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
};

/**
 * Pulls the final routed point back toward the previous one so the stroke
 * stops short of the arrow tip.
 *
 * @param points - Polyline points of type {@linkcode Position}.
 * @param gap - Distance to trim from the end.
 *
 * @returns A new point list of type {@linkcode Position} with the last point
 *   shortened, or the original list when it cannot be trimmed.
 */
export const trimEnd = (points: Position[], gap: number): Position[] => {
  if (points.length < 2) return points;

  const last = points[points.length - 1];
  const before = points[points.length - 2];
  const dx = last.x - before.x;
  const dy = last.y - before.y;
  const length = Math.hypot(dx, dy);
  if (length === 0) return points;

  const distance = Math.min(gap, Math.max(0, length - 1));
  return [
    ...points.slice(0, -1),
    { x: last.x - (dx / length) * distance, y: last.y - (dy / length) * distance },
  ];
};

/**
 * Strokes a polyline while rounding its intermediate corners.
 *
 * @param ctx - Canvas 2D context of type {@linkcode CanvasRenderingContext2D}.
 * @param points - Polyline points of type {@linkcode Position}.
 * @param radius - Maximum corner rounding radius.
 */
export const strokeRoundedPolyline = (
  ctx: CanvasRenderingContext2D,
  points: Position[],
  radius: number,
) => {
  if (points.length < 2) return;

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (let index = 1; index < points.length - 1; index++) {
    const prev = points[index - 1];
    const corner = points[index];
    const next = points[index + 1];
    const prevLength = Math.hypot(corner.x - prev.x, corner.y - prev.y);
    const nextLength = Math.hypot(next.x - corner.x, next.y - corner.y);
    const r = Math.min(radius, prevLength / 2, nextLength / 2);
    if (r <= 0.5) {
      ctx.lineTo(corner.x, corner.y);
      continue;
    }

    const a = {
      x: corner.x + ((prev.x - corner.x) / prevLength) * r,
      y: corner.y + ((prev.y - corner.y) / prevLength) * r,
    };
    const b = {
      x: corner.x + ((next.x - corner.x) / nextLength) * r,
      y: corner.y + ((next.y - corner.y) / nextLength) * r,
    };

    ctx.lineTo(a.x, a.y);
    ctx.quadraticCurveTo(corner.x, corner.y, b.x, b.y);
  }

  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
};

/**
 * Truncates text with an ellipsis so it fits within `maxWidth`.
 *
 * @param ctx - Canvas 2D context used to measure text of type
 *   {@linkcode CanvasRenderingContext2D}.
 * @param text - Text to fit.
 * @param maxWidth - Maximum allowed width in pixels.
 *
 * @returns The original text when it fits, otherwise an ellipsised version.
 */
export const fitText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string => {
  if (ctx.measureText(text).width <= maxWidth) return text;

  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
};

/**
 * Draws the glyph that illustrates a badge category.
 *
 * @param ctx - Canvas 2D context of type {@linkcode CanvasRenderingContext2D}.
 * @param kind - Badge category of type {@linkcode BadgeKind}.
 * @param x - Horizontal origin of the glyph.
 * @param y - Vertical centre of the glyph.
 * @param color - Stroke and fill colour of the glyph.
 */
export const drawBadgeIcon = (
  ctx: CanvasRenderingContext2D,
  kind: BadgeKind,
  x: number,
  y: number,
  color: string,
) => {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.25;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (kind === 'states') {
    ctx.beginPath();
    ctx.roundRect(x, y - 5, 6, 6, 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(x + 4, y - 1, 6, 6, 1.5);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (kind === 'events') {
    ctx.beginPath();
    ctx.moveTo(x + 6.4, y - 6);
    ctx.lineTo(x + 1.4, y + 0.5);
    ctx.lineTo(x + 4.8, y + 0.5);
    ctx.lineTo(x + 3.2, y + 6);
    ctx.lineTo(x + 8.6, y - 1.5);
    ctx.lineTo(x + 5.2, y - 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  ctx.beginPath();
  ctx.moveTo(x, y + 0.5);
  ctx.lineTo(x + 2.4, y + 0.5);
  ctx.lineTo(x + 3.8, y - 4);
  ctx.lineTo(x + 5.6, y + 4);
  ctx.lineTo(x + 7.2, y + 0.5);
  ctx.lineTo(x + 9.5, y + 0.5);
  ctx.stroke();
  ctx.restore();
};

/**
 * Draws a pill-shaped count badge with its category icon.
 *
 * @param ctx - Canvas 2D context of type {@linkcode CanvasRenderingContext2D}.
 * @param options - Badge layout and styling options.
 * @param options.x - Left edge of the badge.
 * @param options.y - Top edge of the badge.
 * @param options.kind - Badge category of type {@linkcode BadgeKind}.
 * @param options.count - Value shown in the badge.
 * @param options.palette - Colour palette of type {@linkcode BadgePalette}.
 * @param options.family - Font family used for the count.
 * @param options.height - Badge height, defaults to 18.
 * @param options.fontSize - Count font size, defaults to 9.
 * @param options.padding - Horizontal padding, defaults to 7.
 * @param options.label - Whether to append the category noun to the count.
 *
 * @returns The rendered width of the badge in world units.
 */
export const drawBadge = (
  ctx: CanvasRenderingContext2D,
  options: {
    x: number;
    y: number;
    kind: BadgeKind;
    count: number;
    palette: BadgePalette;
    family: string;
    height?: number;
    fontSize?: number;
    padding?: number;
    label?: boolean;
  },
): number => {
  const height = options.height ?? 18;
  const fontSize = options.fontSize ?? 9;
  const padding = options.padding ?? 7;
  const text = options.label
    ? `${options.count} ${badgeLabel(options.kind, options.count)}`
    : `${options.count}`;

  ctx.save();
  ctx.font = `600 ${fontSize}px ${options.family}`;
  const textWidth = ctx.measureText(text).width;
  const iconWidth = 10;
  const gap = 5;
  const width = padding * 2 + iconWidth + gap + textWidth;

  roundedRect(ctx, { x: options.x, y: options.y, width, height }, height / 2);
  ctx.fillStyle = options.palette.background;
  ctx.fill();
  ctx.strokeStyle = options.palette.border;
  ctx.lineWidth = 1;
  ctx.stroke();

  drawBadgeIcon(
    ctx,
    options.kind,
    options.x + padding,
    options.y + height / 2,
    options.palette.text,
  );

  ctx.fillStyle = options.palette.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    text,
    options.x + padding + iconWidth + gap,
    options.y + height / 2 + 0.5,
  );
  ctx.restore();

  return width;
};

/**
 * Draws a circular "add" or "delete" action button.
 *
 * @param ctx - Canvas 2D context of type {@linkcode CanvasRenderingContext2D}.
 * @param center - Centre of the button of type {@linkcode Position}.
 * @param kind - Which glyph to draw.
 * @param hoverProgress - Hover amount in the range `0..1`.
 * @param theme - Editor theme of type {@linkcode EditorTheme}.
 */
export const drawCircleAction = (
  ctx: CanvasRenderingContext2D,
  center: Position,
  kind: 'add' | 'delete',
  hoverProgress: number,
  theme: EditorTheme,
) => {
  const hovered = hoverProgress > 0.5;
  // The "+" action grows to 110% on hover; the delete action keeps its size.
  const scale = kind === 'add' ? 1 + 0.1 * hoverProgress : 1;
  const radius = ACTION_RADIUS * scale;

  ctx.save();
  ctx.beginPath();
  ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);

  if (kind === 'add') {
    ctx.fillStyle = hovered ? 'rgba(79, 140, 255, 0.28)' : '#161e2b';
    ctx.strokeStyle = hovered ? theme.selection : '#3b4a61';
  } else {
    ctx.fillStyle = hovered ? '#fb7185' : theme.danger;
    ctx.strokeStyle = hovered ? '#fecdd3' : 'rgba(255, 255, 255, 0.18)';
  }

  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.strokeStyle = kind === 'add' ? (hovered ? '#dbeafe' : '#94a3b8') : '#fff1f2';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();

  const arm = (kind === 'add' ? 3.6 : 3.2) * scale;
  if (kind === 'add') {
    ctx.moveTo(center.x - arm, center.y);
    ctx.lineTo(center.x + arm, center.y);
    ctx.moveTo(center.x, center.y - arm);
    ctx.lineTo(center.x, center.y + arm);
  } else {
    ctx.moveTo(center.x - arm, center.y - arm);
    ctx.lineTo(center.x + arm, center.y + arm);
    ctx.moveTo(center.x + arm, center.y - arm);
    ctx.lineTo(center.x - arm, center.y + arm);
  }

  ctx.stroke();
  ctx.restore();
};

/**
 * Draws a small, subtle "double-click to enter" affordance on container cards:
 * a translucent plate with a chevron icon rendered at 10% opacity.
 */
export const drawEnterHint = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  theme: EditorTheme,
) => {
  ctx.save();

  // Little translucent plate.
  roundedRect(ctx, { x, y, width: size, height: size }, 4);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.06)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Icon at 15% opacity to signal "double-click to enter".
  ctx.globalAlpha = 0.15;
  ctx.strokeStyle = theme.node.text;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x + size * 0.4, y + size * 0.28);
  ctx.lineTo(x + size * 0.64, y + size * 0.5);
  ctx.lineTo(x + size * 0.4, y + size * 0.72);
  ctx.stroke();

  ctx.restore();
};
