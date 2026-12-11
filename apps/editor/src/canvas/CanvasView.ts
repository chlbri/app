import { createChildState } from '../core/factory';
import { computeLayout } from '../core/layout';
import { childrenOf, stateById } from '../core/paths';
import { routeEdges } from '../core/routing';
import { stateStatsOf, subtreeStatsOf } from '../core/stats';
import type {
  EditorContext,
  EditorTheme,
  GraphState,
  GraphTransition,
  LayoutResult,
  Port,
  Position,
  Rect,
  RoutedEdge,
} from '../core/types';
import { fitView, screenToWorld, zoomAtPoint } from '../core/viewport';
import { theme as defaultTheme } from './theme';

export type EditorService = {
  state: { context: EditorContext; value: unknown };
  start: () => void;
  subscribe: (listener: (state: { context: EditorContext }) => void) => {
    unsubscribe: () => void;
    close?: () => void;
  };
  send: (event: any) => any;
};

const HANDLE_RADIUS = 6;
const FRAME_PADDING = 44;
const MIN_FRAME_PADDING = 25;
const ACTION_RADIUS = 10;
// Fit leaves at least this much breathing room around the container.
const FIT_MARGIN = 15;
// Space reserved above the dashed border for the parent label when fitting.
const LABEL_FIT_HEIGHT = 59;
// Keep the tip slightly outside the node border so it does not overlap the
// state, while staying close enough to look attached to the port.
const EDGE_ARROW_GAP = 4;

type EdgeArrow = { from: Position; to: Position; color: string };

type BadgeKind = keyof EditorTheme['badge'];

type BadgePalette = EditorTheme['badge'][BadgeKind];

type CanvasAction =
  | { type: 'add-child'; stateId: string }
  | { type: 'delete-state'; stateId: string }
  | { type: 'delete-transition'; transitionId: string };

const BADGE_KINDS: BadgeKind[] = ['states', 'events', 'activities'];

const MUTED_BADGE: BadgePalette = {
  background: 'rgba(30, 41, 59, 0.55)',
  border: 'rgba(71, 85, 105, 0.45)',
  text: '#64748b',
};

const badgeLabel = (kind: BadgeKind, count: number): string => {
  if (kind === 'states') return count === 1 ? 'state' : 'states';
  if (kind === 'events') return count === 1 ? 'event' : 'events';
  return count === 1 ? 'activity' : 'activities';
};

const distanceToSegment = (point: Position, a: Position, b: Position): number => {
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

const pointInRect = (point: Position, rect: Rect): boolean =>
  point.x >= rect.x &&
  point.x <= rect.x + rect.width &&
  point.y >= rect.y &&
  point.y <= rect.y + rect.height;

const anchor = (rect: Rect, side: 'left' | 'right' | 'top' | 'bottom') => {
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

const roundedRect = (ctx: CanvasRenderingContext2D, rect: Rect, radius: number) => {
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.width, rect.height, radius);
};

const inflateRect = (rect: Rect, amount: number): Rect => ({
  x: rect.x - amount,
  y: rect.y - amount,
  width: rect.width + amount * 2,
  height: rect.height + amount * 2,
});

const unionRect = (a: Rect, b: Rect): Rect => {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {
    x,
    y,
    width: Math.max(a.x + a.width, b.x + b.width) - x,
    height: Math.max(a.y + a.height, b.y + b.height) - y,
  };
};

const line = (ctx: CanvasRenderingContext2D, a: Position, b: Position) => {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
};

const arrowHead = (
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

const trimEnd = (points: Position[], gap: number): Position[] => {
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

const strokeRoundedPolyline = (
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

const fitText = (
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

const drawBadgeIcon = (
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

const drawBadge = (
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

const drawCircleAction = (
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
 * a translucent plate with a chevron icon rendered at 20% opacity.
 */
const drawEnterHint = (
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

  // Icon at 20% opacity to signal "double-click to enter".
  ctx.globalAlpha = 0.2;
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

export class CanvasView {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly service: EditorService;
  private readonly theme: EditorTheme;
  private readonly subscription: { unsubscribe: () => void };
  private readonly resizeObserver: ResizeObserver;

  private context: EditorContext;
  private layout: LayoutResult;
  private routes: Map<string, RoutedEdge>;
  private cssWidth = 1;
  private cssHeight = 1;
  private lastFocusId: string;
  private hoveredStateId?: string;
  private hoveredTransitionId?: string;
  private simulationStates = new Set<string>();
  private simulationTransitions = new Set<string>();
  private labelGroups: string[][] = [];
  private labelGroupByTransition = new Map<string, number>();
  private activeLabelGroup?: number;
  private tooltip?: HTMLDivElement;
  private frameRect?: Rect;
  private frameLabel?: { rect: Rect; stateId: string };
  private hoveredLabel = false;
  private underlineProgress = 0;
  private underlineVelocity = 0;
  private underlineTarget = 0;
  private underlineFrame?: number;
  private underlineLastTime = 0;
  private hoveredActionKey?: string;
  private readonly addHoverProgress = new Map<string, number>();
  private addHoverFrame?: number;
  private addHoverLastTime = 0;
  private actionHint?: HTMLDivElement;
  private actionHintTimeout?: number;
  private actionHintAnchor?: { clientX: number; clientY: number };
  private arrowHeads: EdgeArrow[] = [];
  private readonly addButtons = new Map<string, Position>();
  private readonly stateDeleteButtons = new Map<string, Position>();
  private readonly transitionDeleteButtons = new Map<string, Position>();

  constructor(
    canvas: HTMLCanvasElement,
    service: EditorService,
    theme: EditorTheme = defaultTheme,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is not available.');

    this.canvas = canvas;
    this.ctx = ctx;
    this.service = service;
    this.theme = theme;
    this.context = service.state.context;
    this.layout = computeLayout(this.context.document, this.context.focusId);
    this.routes = routeEdges(
      this.context.document,
      this.layout,
      this.context.focusId,
    );
    this.lastFocusId = this.context.focusId;

    this.subscription = service.subscribe(state => this.onState(state.context));
    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
      this.render();
    });
    this.resizeObserver.observe(canvas.parentElement ?? canvas);

    this.attach();
    this.resize();
    this.render();
  }

  private onState(context: EditorContext) {
    const focusChanged = context.focusId !== this.lastFocusId;
    this.lastFocusId = context.focusId;
    this.context = context;

    if (focusChanged) {
      this.hideLabelTooltip();
      this.hideActionHint();
      // Entering or leaving a container refits the new current container.
      this.fitView();
      return;
    }

    this.render();
  }

  private send(event: any) {
    this.service.send(event);
  }

  /**
   * Springs the underline between its resting and active length. The spring is
   * under-damped, so the line overshoots slightly before settling.
   */
  private setLabelActive(active: boolean) {
    const target = active ? 1 : 0;
    if (target === this.underlineTarget) return;
    this.underlineTarget = target;
    if (this.underlineFrame !== undefined) return;

    this.underlineLastTime = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - this.underlineLastTime) / 1000);
      this.underlineLastTime = now;

      const stiffness = 180;
      const damping = 14;
      const acceleration =
        stiffness * (this.underlineTarget - this.underlineProgress) -
        damping * this.underlineVelocity;
      this.underlineVelocity += acceleration * dt;
      this.underlineProgress += this.underlineVelocity * dt;

      const settled =
        Math.abs(this.underlineTarget - this.underlineProgress) < 0.001 &&
        Math.abs(this.underlineVelocity) < 0.01;

      if (settled) {
        this.underlineProgress = this.underlineTarget;
        this.underlineVelocity = 0;
        this.underlineFrame = undefined;
        this.render();
        return;
      }

      this.render();
      this.underlineFrame = requestAnimationFrame(step);
    };

    this.underlineFrame = requestAnimationFrame(step);
  }

  /**
   * Animates the hover scale of the "+" actions with an exponential ease-out.
   *
   * One shared frame loop steps every tracked action toward its target (1 when
   * hovered, 0 otherwise) and renders until the values settle.
   */
  private animateAddHover() {
    if (this.addHoverFrame !== undefined) return;

    this.addHoverLastTime = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - this.addHoverLastTime) / 1000);
      this.addHoverLastTime = now;

      let settled = true;
      for (const [stateId, progress] of this.addHoverProgress) {
        const target = this.hoveredActionKey === `add-child:${stateId}` ? 1 : 0;
        // Exponential approach: fast at first, then eases into the target.
        const eased = progress + (target - progress) * (1 - Math.exp(-dt * 18));
        const done = Math.abs(target - eased) < 0.001;
        this.addHoverProgress.set(stateId, done ? target : eased);
        if (!done) settled = false;
      }

      if (settled) {
        this.addHoverFrame = undefined;
        this.render();
        return;
      }

      this.render();
      this.addHoverFrame = requestAnimationFrame(step);
    };

    this.addHoverFrame = requestAnimationFrame(step);
  }

  private attach() {
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerleave', this.onPointerLeave);
    this.canvas.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('pointercancel', this.onPointerUp);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.canvas.addEventListener('dblclick', this.onDoubleClick);
    this.canvas.addEventListener('keydown', this.onKeyDown);
  }

  private detach() {
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointercancel', this.onPointerUp);
    this.canvas.removeEventListener('wheel', this.onWheel);
    this.canvas.removeEventListener('dblclick', this.onDoubleClick);
    this.canvas.removeEventListener('keydown', this.onKeyDown);
  }

  private canvasRect(): Rect {
    const rect = this.canvas.getBoundingClientRect();
    return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
  }

  private worldPoint(event: PointerEvent): Position {
    return screenToWorld(
      { x: event.clientX, y: event.clientY },
      this.canvasRect(),
      this.context.viewport,
    );
  }

  private visibleStates(): GraphState[] {
    return childrenOf(this.context.document, this.context.focusId);
  }

  private nodeAt(point: Position): GraphState | undefined {
    const states = this.visibleStates();
    for (let index = states.length - 1; index >= 0; index--) {
      const state = states[index];
      const rect = this.layout.rects.get(state.id);
      if (rect && pointInRect(point, rect)) return state;
    }
    return undefined;
  }

  private handleAt(point: Position): { stateId: string; port: Port } | undefined {
    const ports: Port[] = ['top', 'right', 'bottom', 'left'];
    for (const state of this.visibleStates()) {
      const rect = this.layout.rects.get(state.id);
      if (!rect) continue;
      for (const port of ports) {
        const handle = anchor(rect, port);
        if (Math.hypot(point.x - handle.x, point.y - handle.y) < 15) {
          return { stateId: state.id, port };
        }
      }
    }
    return undefined;
  }

  private labelAt(
    point: Position,
  ): { transitionId: string; group?: number } | undefined {
    for (const route of this.routes.values()) {
      const group = this.labelGroupByTransition.get(route.transitionId);
      if (
        group !== undefined &&
        this.labelGroups[group]?.[0] !== route.transitionId
      ) {
        continue;
      }
      if (pointInRect(point, route.label)) {
        return { transitionId: route.transitionId, group };
      }
    }
    return undefined;
  }

  private edgeAt(point: Position): string | undefined {
    const threshold = 10 / this.context.viewport.zoom;
    for (const route of this.routes.values()) {
      for (let index = 0; index < route.points.length - 1; index++) {
        const distance = distanceToSegment(
          point,
          route.points[index],
          route.points[index + 1],
        );
        if (distance <= threshold) return route.transitionId;
      }
    }
    return undefined;
  }

  private actionAt(point: Position): CanvasAction | undefined {
    if (this.service.state.value === 'simulation') return undefined;

    const hits = (center: Position) =>
      Math.hypot(point.x - center.x, point.y - center.y) <= ACTION_RADIUS + 3;

    for (const [stateId, center] of this.addButtons) {
      if (hits(center)) return { type: 'add-child', stateId };
    }

    for (const [stateId, center] of this.stateDeleteButtons) {
      if (hits(center)) return { type: 'delete-state', stateId };
    }

    for (const [transitionId, center] of this.transitionDeleteButtons) {
      if (hits(center)) return { type: 'delete-transition', transitionId };
    }

    return undefined;
  }

  private actionKey(action: CanvasAction): string {
    if (action.type === 'add-child') return `add-child:${action.stateId}`;
    if (action.type === 'delete-state') return `delete-state:${action.stateId}`;
    return `delete-transition:${action.transitionId}`;
  }

  private addChild(parentId: string) {
    const parent = stateById(this.context.document, parentId);
    if (!parent) return;

    const child = createChildState(this.context.document, parentId);
    this.send({ type: 'ADD_STATE', payload: child });
    this.send({ type: 'FOCUS_CONTAINER', payload: { stateId: parentId } });
    this.send({ type: 'SELECT', payload: { stateIds: [child.id] } });
  }

  private onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    this.canvas.focus();
    this.canvas.setPointerCapture(event.pointerId);
    const point = this.worldPoint(event);

    this.hideLabelTooltip();
    this.hideActionHint();

    if (
      this.frameLabel &&
      pointInRect(point, inflateRect(this.frameLabel.rect, 6))
    ) {
      this.send({
        type: 'SELECT',
        payload: { stateIds: [this.frameLabel.stateId] },
      });
      return;
    }

    const action = this.actionAt(point);
    if (action) {
      if (action.type === 'add-child') {
        this.addChild(action.stateId);
      } else if (action.type === 'delete-state') {
        this.send({
          type: 'DELETE_STATES',
          payload: { stateIds: [action.stateId] },
        });
        this.send({ type: 'CLEAR_SELECTION' });
      } else {
        this.send({
          type: 'DELETE_TRANSITIONS',
          payload: { transitionIds: [action.transitionId] },
        });
        this.send({ type: 'CLEAR_SELECTION' });
      }
      return;
    }

    const handle = this.handleAt(point);
    if (handle) {
      this.send({
        type: 'START_CONNECT',
        payload: { sourceId: handle.stateId, point, sourcePort: handle.port },
      });
      return;
    }

    const label = this.labelAt(point);
    if (label) {
      if (label.group !== undefined) {
        this.showLabelTooltip(label.group, event.clientX, event.clientY);
        this.activeLabelGroup = label.group;
        this.render();
        const first = this.labelGroups[label.group]?.[0];
        if (first) {
          this.send({ type: 'SELECT', payload: { transitionIds: [first] } });
        }
      } else {
        this.send({
          type: 'SELECT',
          payload: { transitionIds: [label.transitionId] },
        });
      }
      return;
    }

    const state = this.nodeAt(point);
    if (state) {
      this.send({ type: 'SELECT', payload: { stateIds: [state.id] } });
      return;
    }

    const edge = this.edgeAt(point);
    if (edge) {
      this.send({ type: 'SELECT', payload: { transitionIds: [edge] } });
      return;
    }

    this.send({ type: 'CLEAR_SELECTION' });
    this.send({ type: 'START_PAN', payload: { point } });
  };

  private onPointerMove = (event: PointerEvent) => {
    const point = this.worldPoint(event);

    if (this.context.interaction.mode === 'connecting') {
      this.hideActionHint();
      const target = this.nodeAt(point);
      this.send({ type: 'CONNECT_MOVE', payload: { point, targetId: target?.id } });
      return;
    }

    if (this.context.interaction.mode === 'panning') {
      this.hideActionHint();
      this.send({ type: 'PAN_MOVE', payload: { point } });
      return;
    }

    const overLabel =
      !!this.frameLabel && pointInRect(point, inflateRect(this.frameLabel.rect, 6));
    const action = overLabel ? undefined : this.actionAt(point);
    const actionKey = action ? this.actionKey(action) : undefined;
    const state = action || overLabel ? undefined : this.nodeAt(point);
    const edge = state || action || overLabel ? undefined : this.edgeAt(point);
    const nextStateId = state?.id;
    const nextTransitionId = edge;

    if (action?.type === 'add-child') {
      const center = this.addButtons.get(action.stateId);
      if (center) {
        const rect = this.canvasRect();
        const viewport = this.context.viewport;
        // Anchor just above the centre of the hovered "+" button.
        const screenX = rect.x + viewport.x + center.x * viewport.zoom;
        const screenY =
          rect.y +
          viewport.y +
          center.y * viewport.zoom -
          ACTION_RADIUS * viewport.zoom -
          8;
        this.queueActionHint('Click to add children', screenX, screenY);
      } else {
        this.queueActionHint('Click to add children', event.clientX, event.clientY);
      }
    } else {
      this.hideActionHint();
    }

    if (
      nextStateId !== this.hoveredStateId ||
      nextTransitionId !== this.hoveredTransitionId ||
      actionKey !== this.hoveredActionKey ||
      overLabel !== this.hoveredLabel
    ) {
      this.hoveredStateId = nextStateId;
      this.hoveredTransitionId = nextTransitionId;
      this.hoveredActionKey = actionKey;
      this.hoveredLabel = overLabel;
      this.canvas.style.cursor = overLabel
        ? 'pointer'
        : action
          ? 'pointer'
          : nextStateId
            ? 'pointer'
            : nextTransitionId
              ? 'pointer'
              : this.handleAt(point)
                ? 'crosshair'
                : 'grab';
      this.render();
    }
  };

  private onPointerLeave = () => {
    this.hideActionHint();
  };

  private onPointerUp = (event: PointerEvent) => {
    if (this.canvas.hasPointerCapture(event.pointerId)) {
      this.canvas.releasePointerCapture(event.pointerId);
    }

    if (this.context.interaction.mode === 'connecting') {
      this.send({ type: 'END_CONNECT' });
    } else if (this.context.interaction.mode === 'panning') {
      this.send({ type: 'END_PAN' });
    }
  };

  private onDoubleClick = (event: MouseEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    const point = screenToWorld(
      { x: event.clientX, y: event.clientY },
      { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
      this.context.viewport,
    );
    const state = this.nodeAt(point);
    if (state && state.kind !== 'atomic') {
      this.send({ type: 'FOCUS_CONTAINER', payload: { stateId: state.id } });
    }
  };

  private onWheel = (event: WheelEvent) => {
    event.preventDefault();
    this.hideLabelTooltip();
    this.hideActionHint();
    const rect = this.canvasRect();
    const factor = Math.exp(-event.deltaY * 0.0015);
    const viewport = zoomAtPoint(
      this.context.viewport,
      rect,
      { x: event.clientX, y: event.clientY },
      factor,
    );
    this.send({ type: 'SET_VIEWPORT', payload: viewport });
  };

  private onKeyDown = (event: KeyboardEvent) => {
    const meta = event.metaKey || event.ctrlKey;

    if (event.key === 'Escape') {
      this.hideLabelTooltip();
      this.hideActionHint();
      this.send({ type: 'CANCEL' });
      return;
    }

    if (meta && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      this.send({ type: event.shiftKey ? 'REDO' : 'UNDO' });
      return;
    }

    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      const { stateIds, transitionIds } = this.context.selection;
      if (stateIds.length > 0) {
        this.send({ type: 'DELETE_STATES', payload: { stateIds } });
      }
      if (transitionIds.length > 0) {
        this.send({ type: 'DELETE_TRANSITIONS', payload: { transitionIds } });
      }
    }
  };

  private resize() {
    const parent = this.canvas.parentElement;
    const width = Math.max(1, parent?.clientWidth ?? this.canvas.clientWidth);
    const height = Math.max(1, parent?.clientHeight ?? this.canvas.clientHeight);
    const dpr = window.devicePixelRatio || 1;

    this.cssWidth = width;
    this.cssHeight = height;
    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Bounds of the current container's dashed frame, including every routed
   * edge and label it holds.
   */
  private containerBounds(): Rect {
    let frame = inflateRect(this.layout.bounds, FRAME_PADDING);

    for (const route of this.routes.values()) {
      frame = unionRect(frame, inflateRect(route.label, MIN_FRAME_PADDING));

      // Boundary arrows intentionally start above the frame.
      if (route.boundary) continue;
      for (const point of route.points) {
        frame = unionRect(
          frame,
          inflateRect(
            { x: point.x, y: point.y, width: 0, height: 0 },
            MIN_FRAME_PADDING,
          ),
        );
      }
    }

    return frame;
  }

  fitView() {
    this.layout = computeLayout(this.context.document, this.context.focusId);
    this.routes = routeEdges(
      this.context.document,
      this.layout,
      this.context.focusId,
    );

    const frame = this.containerBounds();
    const target: Rect = {
      x: frame.x,
      y: frame.y - LABEL_FIT_HEIGHT,
      width: frame.width,
      height: frame.height + LABEL_FIT_HEIGHT,
    };

    const viewport = fitView(
      target,
      { x: 0, y: 0, width: this.cssWidth, height: this.cssHeight },
      FIT_MARGIN,
    );
    this.send({ type: 'SET_VIEWPORT', payload: viewport });
  }

  setSimulation(states: string[], transitions: string[]) {
    this.simulationStates = new Set(states);
    this.simulationTransitions = new Set(transitions);
    this.render();
  }

  render() {
    const { ctx, theme, context } = this;
    const width = this.cssWidth;
    const height = this.cssHeight;

    ctx.setTransform(
      window.devicePixelRatio || 1,
      0,
      0,
      window.devicePixelRatio || 1,
      0,
      0,
    );
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = theme.background;
    ctx.fillRect(0, 0, width, height);

    this.drawGrid();

    this.layout = computeLayout(context.document, context.focusId);
    this.routes = routeEdges(context.document, this.layout, context.focusId);
    this.computeLabelGroups();

    this.addButtons.clear();
    this.stateDeleteButtons.clear();
    this.transitionDeleteButtons.clear();
    this.frameRect = undefined;
    this.frameLabel = undefined;

    ctx.save();
    ctx.translate(context.viewport.x, context.viewport.y);
    ctx.scale(context.viewport.zoom, context.viewport.zoom);

    this.drawContainerFrame();
    this.drawEdgePaths();
    this.drawInitial();
    this.drawNodes();
    // Arrowheads are drawn after the nodes so they stay visible on top of the
    // port handles and point directly at the state boundary.
    this.drawArrowHeads();
    this.drawEdgeLabels();
    this.drawFrameBadges();
    this.drawConnectionPreview();

    ctx.restore();

    if (context.interaction.mode === 'connecting') {
      this.drawConnectingHint();
    }
  }

  private computeLabelGroups() {
    const routes = [...this.routes.values()];
    const visited = new Set<string>();
    this.labelGroups = [];
    this.labelGroupByTransition.clear();

    const intersects = (a: Rect, b: Rect): boolean => {
      const padding = 6;
      return (
        a.x < b.x + b.width + padding &&
        a.x + a.width + padding > b.x &&
        a.y < b.y + b.height + padding &&
        a.y + a.height + padding > b.y
      );
    };

    for (const route of routes) {
      if (visited.has(route.transitionId)) continue;

      const group: string[] = [route.transitionId];
      visited.add(route.transitionId);
      const stack = [route];

      while (stack.length > 0) {
        const current = stack.pop()!;
        for (const other of routes) {
          if (visited.has(other.transitionId)) continue;
          if (intersects(current.label, other.label)) {
            visited.add(other.transitionId);
            group.push(other.transitionId);
            stack.push(other);
          }
        }
      }

      if (group.length > 1) {
        group.sort((a, b) => {
          const routeA = this.routes.get(a)!;
          const routeB = this.routes.get(b)!;
          return routeA.label.y - routeB.label.y || routeA.label.x - routeB.label.x;
        });
        const index = this.labelGroups.length;
        this.labelGroups.push(group);
        const primary = this.routes.get(group[0]);
        if (primary) {
          primary.label.width += 28;
          primary.label.x -= 14;
        }
        for (const transitionId of group) {
          this.labelGroupByTransition.set(transitionId, index);
        }
      }
    }

    if (
      this.activeLabelGroup !== undefined &&
      !this.labelGroups[this.activeLabelGroup]
    ) {
      this.activeLabelGroup = undefined;
    }
  }

  private drawGrid() {
    const { ctx, theme, context } = this;
    const spacing = theme.grid.size * context.viewport.zoom;
    if (spacing < 9) return;

    const offsetX = context.viewport.x % spacing;
    const offsetY = context.viewport.y % spacing;

    ctx.save();
    ctx.strokeStyle = theme.grid.color;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.7;

    for (let x = offsetX; x < this.cssWidth; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.cssHeight);
      ctx.stroke();
    }

    for (let y = offsetY; y < this.cssHeight; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.cssWidth, y);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawContainerFrame() {
    const { ctx, theme, context } = this;

    // The dashed border wraps the cards plus the edges and labels, keeping at
    // least MIN_FRAME_PADDING so it never grazes the inner content.
    const frame = this.containerBounds();

    ctx.save();
    roundedRect(ctx, frame, 22);
    ctx.fillStyle = theme.compound.surface;
    ctx.fill();
    ctx.strokeStyle = theme.compound.border;
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    this.frameRect = frame;

    // The focused state's own name floats 35px above the top border, centered
    // on the state card, underlined, and wrapped in guillemets. The
    // whole-machine frame is just "/".
    const focus = context.document.states.find(
      state => state.id === context.focusId,
    );
    const rawLabel = focus && focus.id !== 'root' ? `«${focus.name}»` : '/';
    const fontSize = 24;
    const baseline = frame.y - 35;
    ctx.font = `600 ${fontSize}px ${theme.font.family}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    // The label is a single line, truncated with an ellipsis when the name is
    // wider than the frame (the canvas equivalent of Tailwind's `truncate`).
    const label = fitText(ctx, rawLabel, Math.max(48, frame.width - 24));
    ctx.fillStyle = theme.compound.header;
    ctx.fillText(label, frame.x + frame.width / 2, baseline);

    const labelWidth = ctx.measureText(label).width;
    const labelRect: Rect = {
      x: frame.x + frame.width / 2 - labelWidth / 2,
      y: baseline - fontSize,
      width: labelWidth,
      height: fontSize,
    };

    // The underline is wider for the lone "/", springs longer on hover, and
    // stays blue while the parent is selected.
    const isRoot = label === '/';
    const isActive =
      this.hoveredLabel || context.selection.stateIds.includes(context.focusId);
    this.setLabelActive(isActive);

    const progress = this.underlineProgress;
    const hoverExtra = 28 * progress;
    const underlineWidth = labelWidth + (isRoot ? 28 : 0) + hoverExtra;
    const underlineX = frame.x + frame.width / 2 - underlineWidth / 2;
    ctx.beginPath();
    ctx.moveTo(underlineX, baseline + 4);
    ctx.lineTo(underlineX + underlineWidth, baseline + 4);
    ctx.strokeStyle = progress > 0.5 ? theme.selection : theme.compound.header;
    ctx.lineWidth = 1.5 + 0.5 * Math.min(1, progress);
    ctx.stroke();

    this.frameLabel = { rect: labelRect, stateId: context.focusId };
    ctx.restore();
  }

  private drawFrameBadges() {
    const { ctx, theme, context, frameRect } = this;
    if (!frameRect) return;

    const stats = subtreeStatsOf(context.document, context.focusId);
    const height = 23;
    const y = frameRect.y - height / 2;
    const withLabels = frameRect.width >= 340;
    let x = frameRect.x + 32;

    for (const kind of BADGE_KINDS) {
      const count = stats[kind];
      const palette = count === 0 ? MUTED_BADGE : theme.badge[kind];
      const width = drawBadge(ctx, {
        x,
        y,
        kind,
        count,
        palette,
        family: theme.font.family,
        height,
        fontSize: 10,
        padding: 9,
        label: withLabels,
      });
      x += width + 7;
    }
  }

  private drawInitial() {
    const { ctx, layout, theme } = this;
    if (layout.initials.length === 0) return;

    for (const marker of layout.initials) {
      const rect = layout.rects.get(marker.stateId);
      if (!rect) continue;

      // Fixed-size curved marker, anchored to the top-left of each entry state.
      const dot = { x: rect.x - 28, y: rect.y - 30 };
      const control = { x: rect.x + 10, y: rect.y - 30 };
      const tip = { x: rect.x + 10, y: rect.y - 3 };

      ctx.save();
      ctx.strokeStyle = theme.initial;
      ctx.fillStyle = theme.initial;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(dot.x, dot.y);
      ctx.quadraticCurveTo(control.x, control.y, tip.x, tip.y);
      ctx.stroke();
      arrowHead(ctx, control, tip, theme.initial, 8);

      ctx.beginPath();
      ctx.arc(dot.x, dot.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(10, 14, 20, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  private edgeLabelText(transition: GraphTransition): string {
    if (transition.kind === 'on') return transition.event ?? 'EVENT';
    if (transition.kind === 'after') return `after ${transition.delay ?? 'DELAY'}`;
    return 'always';
  }

  private drawEdgePaths() {
    const { ctx, theme, context, routes } = this;
    const documents = context.document;
    const selected = new Set(context.selection.transitionIds);
    this.arrowHeads = [];

    for (const route of routes.values()) {
      const transition = documents.transitions.find(
        t => t.id === route.transitionId,
      );
      if (!transition) continue;

      const isSelected = selected.has(transition.id);
      const isActive = this.simulationTransitions.has(transition.id);
      const color = isSelected
        ? theme.edge.selected
        : isActive
          ? theme.active
          : (theme.edge[transition.kind] ?? theme.edge.on);

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = isSelected || isActive ? 3 : 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      if (transition.kind === 'always' || !transition.targetId) {
        ctx.setLineDash([6, 5]);
      }

      const points = trimEnd(route.points, EDGE_ARROW_GAP);
      strokeRoundedPolyline(ctx, points, route.radius);
      ctx.setLineDash([]);

      if (points.length >= 2) {
        this.arrowHeads.push({
          from: points[points.length - 2],
          to: points[points.length - 1],
          color,
        });
      }
      ctx.restore();
    }
  }

  private drawArrowHeads() {
    const { ctx } = this;
    for (const arrow of this.arrowHeads) {
      arrowHead(ctx, arrow.from, arrow.to, arrow.color, 9);
    }
  }

  private drawEdgeLabels() {
    const { context } = this;
    const selected = new Set(context.selection.transitionIds);
    const entries: Array<{
      route: RoutedEdge;
      transition: GraphTransition;
      color: string;
      groupSize: number;
      activeGroup: boolean;
      isSelected: boolean;
    }> = [];

    for (const route of this.routes.values()) {
      const transition = context.document.transitions.find(
        item => item.id === route.transitionId,
      );
      if (!transition) continue;

      const group = this.labelGroupByTransition.get(route.transitionId);
      if (
        group !== undefined &&
        this.labelGroups[group]?.[0] !== route.transitionId
      ) {
        continue;
      }

      const isSelected = selected.has(transition.id);
      const isActive = this.simulationTransitions.has(transition.id);
      const color = isSelected
        ? this.theme.edge.selected
        : isActive
          ? this.theme.active
          : (this.theme.edge[transition.kind] ?? this.theme.edge.on);

      entries.push({
        route,
        transition,
        color,
        groupSize: group !== undefined ? this.labelGroups[group].length : 1,
        activeGroup: group !== undefined && this.activeLabelGroup === group,
        isSelected,
      });
    }

    const passive = entries.filter(entry => !entry.activeGroup);
    const active = entries.filter(entry => entry.activeGroup);
    for (const entry of [...passive, ...active]) {
      this.drawEdgeLabel(
        entry.route,
        entry.transition,
        entry.color,
        entry.groupSize,
        entry.activeGroup,
        entry.isSelected,
      );
    }
  }

  private drawEdgeLabel(
    route: RoutedEdge,
    transition: GraphTransition,
    color: string,
    groupSize = 1,
    activeGroup = false,
    isSelected = false,
  ) {
    const { ctx, theme } = this;
    const base = this.edgeLabelText(transition);
    const text = groupSize > 1 ? `${base} +${groupSize - 1}` : base;

    ctx.save();
    if (activeGroup) {
      ctx.shadowColor = theme.selection;
      ctx.shadowBlur = 20;
    }
    roundedRect(ctx, route.label, 9);
    ctx.fillStyle = theme.pill.background;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = color;
    ctx.lineWidth = activeGroup ? 2 : 1;
    ctx.stroke();

    ctx.fillStyle = theme.pill.text;
    ctx.font = `500 10px ${theme.font.family}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      text,
      route.label.x + route.label.width / 2,
      route.label.y + route.label.height / 2 + 0.5,
    );

    if (isSelected) {
      const center = { x: route.label.x + route.label.width, y: route.label.y };
      if (this.service.state.value !== 'simulation') {
        this.transitionDeleteButtons.set(transition.id, center);
        drawCircleAction(
          ctx,
          center,
          'delete',
          this.hoveredActionKey === `delete-transition:${transition.id}` ? 1 : 0,
          theme,
        );
      }
    }

    ctx.restore();
  }

  private drawNodes() {
    const { ctx, theme, context, layout } = this;
    const selected = new Set(context.selection.stateIds);

    for (const state of this.visibleStates()) {
      const rect = layout.rects.get(state.id);
      if (!rect) continue;

      const isSelected = selected.has(state.id);
      const isHovered = this.hoveredStateId === state.id;
      const isActive = this.simulationStates.has(state.id);

      ctx.save();

      if (isSelected || isActive) {
        ctx.shadowColor = isSelected ? theme.selection : theme.active;
        ctx.shadowBlur = 22;
      }

      roundedRect(ctx, rect, theme.node.radius);
      ctx.fillStyle = theme.node.background;
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = isSelected
        ? theme.node.selectedBorder
        : isActive
          ? theme.active
          : isHovered
            ? '#3b4a61'
            : theme.node.border;
      ctx.lineWidth = isSelected || isActive ? 2 : 1;
      ctx.stroke();

      const stats = stateStatsOf(context.document, state.id);
      const hasChildren = stats.states > 0;

      // Title: a single line anchored at the top of the card.
      ctx.fillStyle = theme.node.text;
      ctx.font = `500 13px ${theme.font.family}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const titleWidth =
        rect.width - 32 - (hasChildren ? 20 : 0) - (isSelected ? 24 : 0);
      const label = fitText(ctx, state.name, titleWidth);
      ctx.fillText(label, rect.x + 16, rect.y + 15);

      // Container cards advertise that they can be entered with a double-click.
      if (hasChildren) {
        drawEnterHint(ctx, rect.x + rect.width - 28, rect.y + 9, 16, theme);
      }

      // Counts by type: children, inner events and activities.
      // Pin the badges row to the bottom of the card, leaving the configured
      // 24px (space-x-6) gap between the name and the badges.
      const badgesTop = rect.y + rect.height - 30;
      let badgeX = rect.x + 15;
      for (const kind of BADGE_KINDS) {
        const count = stats[kind];
        const palette = count === 0 ? MUTED_BADGE : theme.badge[kind];
        badgeX +=
          drawBadge(ctx, {
            x: badgeX,
            y: badgesTop,
            kind,
            count,
            palette,
            family: theme.font.family,
            height: 20,
            fontSize: 10,
            padding: 8,
          }) + 6;
      }

      const addCenter = { x: rect.x + rect.width - 20, y: badgesTop + 10 };
      if (this.service.state.value !== 'simulation') {
        // Thick vertical divider between the badges and the "+" action,
        // pushed 3rem (48px) further left so it is not too close to "+".
        const dividerX = addCenter.x - ACTION_RADIUS - 8 - 5;
        ctx.beginPath();
        ctx.moveTo(dividerX, badgesTop - 40);
        ctx.lineTo(dividerX, badgesTop + 25);
        ctx.strokeStyle = 'rgba(59, 74, 97, 0.2)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        this.addButtons.set(state.id, addCenter);
        const addTarget = this.hoveredActionKey === `add-child:${state.id}` ? 1 : 0;
        const addHoverProgress = this.addHoverProgress.get(state.id) ?? 0;
        if (addHoverProgress !== addTarget) {
          this.addHoverProgress.set(state.id, addHoverProgress);
          this.animateAddHover();
        }
        drawCircleAction(ctx, addCenter, 'add', addHoverProgress, theme);

        if (isSelected) {
          // Center the delete action on the top-right corner of the state.
          const deleteCenter = { x: rect.x + rect.width, y: rect.y };
          this.stateDeleteButtons.set(state.id, deleteCenter);
          drawCircleAction(
            ctx,
            deleteCenter,
            'delete',
            this.hoveredActionKey === `delete-state:${state.id}` ? 1 : 0,
            theme,
          );
        }
      }

      // Handles: all four sides, larger on hover/selection.
      const ports: Port[] = ['top', 'right', 'bottom', 'left'];
      const strongPorts =
        isHovered ||
        isSelected ||
        (context.interaction.mode === 'connecting' &&
          context.interaction.sourceId === state.id);

      for (const port of ports) {
        const point = anchor(rect, port);
        ctx.beginPath();
        ctx.arc(point.x, point.y, strongPorts ? HANDLE_RADIUS : 4, 0, Math.PI * 2);
        ctx.fillStyle = strongPorts ? theme.handle.fill : '#42526b';
        ctx.fill();
        ctx.strokeStyle = theme.handle.stroke;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private drawConnectionPreview() {
    const { ctx, theme, context, layout } = this;
    const interaction = context.interaction;
    if (interaction.mode !== 'connecting') return;

    const source = layout.rects.get(interaction.sourceId);
    if (!source) return;

    const from = anchor(source, interaction.sourcePort ?? 'right');
    const targetRect = interaction.targetId
      ? layout.rects.get(interaction.targetId)
      : undefined;
    const to = targetRect ? anchor(targetRect, 'left') : interaction.point;

    if (targetRect) {
      ctx.save();
      ctx.shadowColor = theme.selection;
      ctx.shadowBlur = 18;
      roundedRect(ctx, targetRect, theme.node.radius);
      ctx.strokeStyle = theme.selection;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = theme.selection;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    line(ctx, from, to);
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(to.x, to.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = theme.selection;
    ctx.fill();
    ctx.restore();
  }

  private drawConnectingHint() {
    const { ctx, theme } = this;
    const text = 'Release on a state to create the transition';
    ctx.save();
    ctx.font = `500 12px ${theme.font.family}`;
    const width = ctx.measureText(text).width + 30;
    const x = this.cssWidth / 2 - width / 2;
    const y = 18;

    roundedRect(ctx, { x, y, width, height: 32 }, 10);
    ctx.fillStyle = 'rgba(17, 23, 34, 0.94)';
    ctx.fill();
    ctx.strokeStyle = theme.selection;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = theme.pill.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, this.cssWidth / 2, y + 16);
    ctx.restore();
  }

  /**
   * Arms the action hint. The hint only appears after the pointer has rested
   * on a "+" action for 1.5 seconds, anchored just above that button.
   */
  private queueActionHint(text: string, clientX: number, clientY: number) {
    this.actionHintAnchor = { clientX, clientY };
    if (this.actionHint && !this.actionHint.hidden) return;
    if (this.actionHintTimeout !== undefined) return;

    this.actionHintTimeout = window.setTimeout(() => {
      this.actionHintTimeout = undefined;
      const anchor = this.actionHintAnchor;
      if (anchor) this.showActionHint(text, anchor.clientX, anchor.clientY);
    }, 1500);
  }

  private showActionHint(text: string, clientX: number, clientY: number) {
    const parent = this.canvas.parentElement;
    if (!parent) return;

    if (!this.actionHint) {
      this.actionHint = document.createElement('div');
      this.actionHint.id = 'canvas-action-hint';
      this.actionHint.className =
        'pointer-events-none absolute z-50 whitespace-nowrap rounded-lg border border-slate-700 bg-slate-900/95 px-2 py-1 font-mono text-[11px] font-semibold text-amber-300 shadow-xl backdrop-blur-md';
      this.actionHint.setAttribute('role', 'tooltip');
      this.actionHint.setAttribute('aria-live', 'polite');
      this.actionHint.hidden = true;
      parent.append(this.actionHint);
    }

    if (this.actionHint.textContent !== text) this.actionHint.textContent = text;

    const wasHidden = this.actionHint.hidden;
    this.actionHint.hidden = false;

    const parentRect = parent.getBoundingClientRect();
    const width = this.actionHint.offsetWidth;
    const height = this.actionHint.offsetHeight;
    const left = Math.max(
      8,
      Math.min(clientX - parentRect.left - width / 2, parentRect.width - width - 8),
    );
    // The element is translated up by its own height so its bottom edge sits
    // just above the "+" button.
    const top = Math.max(
      height + 8,
      Math.min(clientY - parentRect.top, parentRect.height - 8),
    );
    this.actionHint.style.left = `${left}px`;
    this.actionHint.style.top = `${top}px`;
    this.actionHint.style.transform = 'translateY(-100%)';

    // Slide down into place from above with a short, visible ease-out.
    if (wasHidden) {
      this.actionHint.getAnimations().forEach(animation => animation.cancel());
      this.actionHint.animate(
        [
          { opacity: 0, transform: 'translateY(calc(-100% - 8px))' },
          { opacity: 1, transform: 'translateY(-100%)' },
        ],
        { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' },
      );
    }
    this.canvas.setAttribute('aria-describedby', 'canvas-action-hint');
  }

  private hideActionHint() {
    if (this.actionHintTimeout !== undefined) {
      window.clearTimeout(this.actionHintTimeout);
      this.actionHintTimeout = undefined;
    }
    this.actionHintAnchor = undefined;
    if (this.actionHint) this.actionHint.hidden = true;
    if (this.canvas.getAttribute('aria-describedby') === 'canvas-action-hint') {
      this.canvas.removeAttribute('aria-describedby');
    }
  }

  private showLabelTooltip(groupIndex: number, clientX: number, clientY: number) {
    const group = this.labelGroups[groupIndex];
    const parent = this.canvas.parentElement;
    if (!group || !parent) return;

    if (!this.tooltip) {
      this.tooltip = document.createElement('div');
      this.tooltip.className =
        'absolute z-50 min-w-[210px] rounded-xl border border-slate-700 bg-slate-900/95 p-2 text-xs text-slate-200 shadow-2xl backdrop-blur-md';
      parent.append(this.tooltip);
    }

    this.tooltip.replaceChildren();
    const title = document.createElement('div');
    title.className =
      'mb-1.5 px-1 font-mono text-[10px] uppercase tracking-wider text-slate-500';
    title.textContent = `Events (${group.length})`;
    this.tooltip.append(title);

    for (const transitionId of group) {
      const transition = this.context.document.transitions.find(
        item => item.id === transitionId,
      );
      if (!transition) continue;

      const item = document.createElement('button');
      item.type = 'button';
      item.className =
        'flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-slate-300 transition hover:bg-slate-800 hover:text-slate-100';
      item.textContent = this.edgeLabelText(transition);
      item.addEventListener('click', () => {
        this.send({ type: 'SELECT', payload: { transitionIds: [transitionId] } });
        this.hideLabelTooltip();
      });
      this.tooltip.append(item);
    }

    const parentRect = parent.getBoundingClientRect();
    this.tooltip.style.left = `${Math.max(8, Math.min(clientX - parentRect.left + 12, parentRect.width - 230))}px`;
    this.tooltip.style.top = `${Math.max(8, Math.min(clientY - parentRect.top + 12, parentRect.height - 60))}px`;
    this.tooltip.hidden = false;
  }

  private hideLabelTooltip() {
    const hadActive = this.activeLabelGroup !== undefined;
    this.activeLabelGroup = undefined;
    if (this.tooltip) this.tooltip.hidden = true;
    if (hadActive) this.render();
  }

  focusState(stateId: string) {
    const state = this.context.document.states.find(item => item.id === stateId);
    if (!state) return;
    this.send({
      type: state.kind === 'atomic' ? 'SET_FOCUS' : 'FOCUS_CONTAINER',
      payload: { stateId },
    });
  }

  destroy() {
    this.subscription.unsubscribe();
    this.resizeObserver.disconnect();
    this.detach();
    this.hideActionHint();
    if (this.addHoverFrame !== undefined) cancelAnimationFrame(this.addHoverFrame);
    this.tooltip?.remove();
    this.actionHint?.remove();
  }
}
