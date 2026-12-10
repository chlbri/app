import { computeLayout } from '../core/layout';
import { childrenOf, pathOf } from '../core/paths';
import { routeEdges } from '../core/routing';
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
      this.fitView();
      return;
    }

    this.render();
  }

  private send(event: any) {
    this.service.send(event);
  }

  private attach() {
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('pointercancel', this.onPointerUp);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.canvas.addEventListener('dblclick', this.onDoubleClick);
    this.canvas.addEventListener('keydown', this.onKeyDown);
  }

  private detach() {
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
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

  private onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    this.canvas.focus();
    this.canvas.setPointerCapture(event.pointerId);
    const point = this.worldPoint(event);

    this.hideLabelTooltip();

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
      const target = this.nodeAt(point);
      this.send({ type: 'CONNECT_MOVE', payload: { point, targetId: target?.id } });
      return;
    }

    if (this.context.interaction.mode === 'panning') {
      this.send({ type: 'PAN_MOVE', payload: { point } });
      return;
    }

    const state = this.nodeAt(point);
    const edge = state ? undefined : this.edgeAt(point);
    const nextStateId = state?.id;
    const nextTransitionId = edge;

    if (
      nextStateId !== this.hoveredStateId ||
      nextTransitionId !== this.hoveredTransitionId
    ) {
      this.hoveredStateId = nextStateId;
      this.hoveredTransitionId = nextTransitionId;
      this.canvas.style.cursor = nextStateId
        ? 'pointer'
        : nextTransitionId
          ? 'pointer'
          : this.handleAt(point)
            ? 'crosshair'
            : 'grab';
      this.render();
    }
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

  fitView() {
    this.layout = computeLayout(this.context.document, this.context.focusId);
    const routes = routeEdges(
      this.context.document,
      this.layout,
      this.context.focusId,
    );

    let minX = this.layout.bounds.x;
    let minY = this.layout.bounds.y;
    let maxX = this.layout.bounds.x + this.layout.bounds.width;
    let maxY = this.layout.bounds.y + this.layout.bounds.height;

    for (const route of routes.values()) {
      for (const point of route.points) {
        minX = Math.min(minX, point.x);
        minY = Math.min(minY, point.y);
        maxX = Math.max(maxX, point.x);
        maxY = Math.max(maxY, point.y);
      }
      minX = Math.min(minX, route.label.x);
      minY = Math.min(minY, route.label.y);
      maxX = Math.max(maxX, route.label.x + route.label.width);
      maxY = Math.max(maxY, route.label.y + route.label.height);
    }

    const viewport = fitView(
      { x: minX, y: minY, width: maxX - minX, height: maxY - minY },
      { x: 0, y: 0, width: this.cssWidth, height: this.cssHeight },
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

    ctx.save();
    ctx.translate(context.viewport.x, context.viewport.y);
    ctx.scale(context.viewport.zoom, context.viewport.zoom);

    this.drawContainerFrame();
    this.drawInitial();
    this.drawEdgePaths();
    this.drawNodes();
    this.drawEdgeLabels();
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
    const { ctx, theme, layout, routes, context } = this;

    // Breathing room around the state cards.
    let frame = inflateRect(layout.bounds, FRAME_PADDING);

    // Edges and their labels can extend past the state bounds. Keep the
    // dashed border at least MIN_FRAME_PADDING away from them so it never
    // grazes the inner content.
    for (const route of routes.values()) {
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

    ctx.save();
    roundedRect(ctx, frame, 22);
    ctx.fillStyle = theme.compound.surface;
    ctx.fill();
    ctx.strokeStyle = theme.compound.border;
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    const focus = context.document.states.find(
      state => state.id === context.focusId,
    );
    if (focus && focus.id !== 'root') {
      ctx.fillStyle = theme.compound.header;
      ctx.font = `600 11px ${theme.font.family}`;
      ctx.fillText(pathOf(context.document, focus.id), frame.x + 18, frame.y + 24);
    }
    ctx.restore();
  }

  private drawInitial() {
    const { ctx, layout, theme } = this;
    if (!layout.initial) return;

    const { from, to } = layout.initial;
    ctx.save();
    ctx.strokeStyle = theme.initial;
    ctx.fillStyle = theme.initial;
    ctx.lineWidth = 1.5;
    line(ctx, from, to);
    arrowHead(ctx, from, to, theme.initial, 8);
    ctx.beginPath();
    ctx.arc(from.x, from.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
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

      strokeRoundedPolyline(ctx, route.points, route.radius);
      ctx.setLineDash([]);

      const last = route.points[route.points.length - 1];
      const before = route.points[route.points.length - 2];
      arrowHead(ctx, before, last, color, 9);
      ctx.restore();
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
      );
    }
  }

  private drawEdgeLabel(
    route: RoutedEdge,
    transition: GraphTransition,
    color: string,
    groupSize = 1,
    activeGroup = false,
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

      // Title.
      ctx.fillStyle = theme.node.text;
      ctx.font = `650 16px ${theme.font.family}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = fitText(ctx, state.name, rect.width - 32);
      ctx.fillText(label, rect.x + rect.width / 2, rect.y + rect.height / 2 - 6);

      // Kind / drill-down hint.
      const hint =
        state.kind === 'compound'
          ? 'entrer ▸'
          : state.kind === 'parallel'
            ? '∥ parallèle'
            : 'état';
      ctx.fillStyle = state.kind === 'atomic' ? theme.node.mutedText : theme.initial;
      ctx.font = `500 10px ${theme.font.family}`;
      ctx.fillText(hint, rect.x + rect.width / 2, rect.y + rect.height / 2 + 18);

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
    const text = 'Relâchez sur un état pour créer la transition';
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
    title.textContent = `Événements (${group.length})`;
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
    this.tooltip?.remove();
  }
}
