# React Flow — a detailed, repo-grounded introduction

> **Temporary scratch document.** Written for `apps/graph-app`. Delete it once you no
> longer need it.
>
> Installed library: **`reactflow@11.11.4`** (pinned in `pnpm-workspace.yaml`). Note
> that `reactflow` is the **legacy package name**. Since v12 the package is
> `@xyflow/react`. Everything below describes the v11 API used by this app.

---

## 1. TL;DR

React Flow is a React component library for rendering **node-based graphs**: boxes
(nodes) connected by lines (edges), with built-in pan, zoom, drag, selection and
connection handling.

You provide:

- an array of **nodes** — `{ id, position, data, type, ... }`
- an array of **edges** — `{ id, source, target, ... }`

React Flow renders them and tells you what the user did through callbacks
(`onNodesChange`, `onEdgesChange`, `onConnect`, `onNodeClick`, ...). **React Flow
does not own your state** — you do. This is the single most important idea to grasp.

In this app the whole canvas lives in `apps/graph-app/src/routes/index.tsx`, with a
helper in `apps/graph-app/src/ui/components/Handles.tsx`.

---

## 2. Mental model

```mermaid
flowchart LR
    A["Your React state<br/>nodes + edges"] --> B["ReactFlow component"]
    B --> C["Rendered canvas<br/>nodes, edges, viewport"]
    C -->|"user drags / selects / connects"| D["Change objects<br/>onNodesChange / onEdgesChange / onConnect"]
    D --> A
```

Three layers:

1. **Data layer** — plain JavaScript arrays of nodes and edges. Serializable, easy to
   persist or export.
2. **Rendering layer** — `<ReactFlow>` maps each node to a component and each edge to
   an SVG path. It also owns the viewport (pan/zoom transform).
3. **Event layer** — React Flow does not mutate your arrays. It emits typed change
   objects, and you apply them (usually via helper hooks).

This is called a **controlled flow**.

---

## 3. The five primitives

| Primitive            | What it is                                                                      | Where it appears here                                     |
| -------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------- |
| **Node**             | A rectangle with `id`, `position`, `data`, optional `type`, `style`, `parentId` | `initialNodes` in `src/routes/index.tsx`                  |
| **Edge**             | A connection `source -> target`, optional handles, style, marker                | `initialEdges`                                            |
| **Handle**           | The little dot where edges attach; either `source` or `target`                  | `ServiceNode`, `Handles.tsx`                              |
| **Custom node type** | A React component rendered inside a node                                        | `ServiceNode`, `DatabaseNode`, `ApiNode`, `AnalyticsNode` |
| **Viewport**         | The pan/zoom transform applied to the whole canvas                              | managed internally by `<ReactFlow>`                       |

---

## 4. Minimal controlled example

A complete, standalone React Flow app is roughly this:

```tsx
import { useCallback, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
} from 'reactflow';

import 'reactflow/dist/style.css';

const initialNodes: Node[] = [
  { id: 'a', position: { x: 0, y: 0 }, data: { label: 'A' } },
  { id: 'b', position: { x: 250, y: 120 }, data: { label: 'B' } },
];

const initialEdges: Edge[] = [{ id: 'a-b', source: 'a', target: 'b' }];

export function App() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes(nds => applyNodeChanges(changes, nds)),
    [],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges(eds => applyEdgeChanges(changes, eds)),
    [],
  );

  const onConnect = useCallback(
    (connection: Connection) => setEdges(eds => addEdge(connection, eds)),
    [],
  );

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
```

The `applyNodeChanges` / `applyEdgeChanges` pair is what `useNodesState` and
`useEdgesState` wrap for you. This app uses the hooks:

```tsx
// apps/graph-app/src/routes/index.tsx
const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
```

So `useNodesState` gives you `[state, setState, onChangeHandler]` and the third value
is passed straight into `<ReactFlow onNodesChange={...}>`.

---

## 5. Walkthrough: how `graph-app` uses React Flow

### 5.1 Imports

```tsx
import ReactFlow, {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  Handle,
  MarkerType,
  NodeResizer,
  Panel,
  Position,
  addEdge,
  useEdgesState,
  useNodes,
  useNodesState,
  // useUpdateNodeInternals, // commented out in the actual file
  type Edge,
  type Node,
  type NodeProps,
} from 'reactflow';
```

Everything comes from the single `reactflow` package. `Handle`, `Position`,
`MarkerType`, `NodeResizer`, `Panel` are all re-exports.

### 5.2 Nodes: the data contract

```tsx
const initialNodes: Node<any, NodeKeys>[] = [
  {
    id: 'api-gateway', // unique, required
    type: 'apiNode', // key into nodeTypes; defaults to 'default'
    position: { x: 250, y: 80 }, // required, top-left corner, flow coordinates
    data: { label: 'API Gateway', endpoint: 'api.system.io', rate: '25k req/m' },
  },
  // ...
];
```

Rules of thumb:

- `id` **must be unique and stable**. It is the identity used by edges.
- `position` is in **flow coordinates**, not screen pixels. Panning/zooming does not
  change it.
- `data` is an arbitrary object passed verbatim to your custom node component. It
  must be an object, but its shape is yours.
- `type` selects a component from `nodeTypes`. Leave it out to use the built-in
  `default` node.
- `style: { width, height }` sets an explicit size — used here for the resizable
  analytics group. Otherwise the node size comes from its DOM.
- `parentId`, `expandParent` and `extent` are covered in §5.6.

`Node<any, NodeKeys>` is the v11 generic: `<Data, NodeType>`. `NodeKeys` is derived
from the `nodeTypes` object so every `type` string is checked.

### 5.3 Custom nodes and `nodeTypes`

React Flow renders a node by looking up `nodeTypes[node.type]`:

```tsx
const ServiceNode = ({ data, selected, id }: NodeProps) => (
  <div className={selected ? 'ring-2 ring-cyan-500/30' : ''}>
    {/* ... */}
    <Handle id={`${id}->targetTop#1`} type='target' position={Position.Top} />
    {/* ... */}
    <Handle type='source' position={Position.Bottom} />
  </div>
);

const nodeTypes = {
  serviceNode: ServiceNode,
  databaseNode: DatabaseNode,
  apiNode: ApiNode,
  analyticsNode: AnalyticsNode,
} as const;

type NodeKeys = keyof typeof nodeTypes;
```

Key details:

- **Define `nodeTypes` outside the component** (module scope) or memoize it. A new
  object identity on every render makes React Flow re-register the types and remount
  nodes, which destroys DOM state and hurts performance.
- `NodeProps` gives you `id`, `data`, `selected`, `type`, `dragging`,
  `isConnectable`, etc. `selected` is how you style selection — React Flow owns that
  flag, driven by clicks and `onNodesChange` select changes.
- A custom node is just normal React. Tailwind classes work because the node is
  rendered inside the app's DOM.
- A node that should be connectable needs at least one `<Handle>`.

### 5.4 Handles: where edges attach

A `Handle` is a connection point. Its two properties that matter:

- `type="source"` — an edge can **start** here.
- `type="target"` — an edge can **end** here.
- `position={Position.Top | Right | Bottom | Left}` — which side of the node.
- `id` — **required when a node has more than one handle of the same type**. Edges
  reference it via `sourceHandle` / `targetHandle`.

In `ServiceNode` there are three handles: two named targets on top and one unnamed
source at the bottom. The unnamed one has `id = null`, which is why the edge from
`api-gateway` does not need a `sourceHandle`.

The generic `Handles` helper shows dynamic handles:

```tsx
// apps/graph-app/src/ui/components/Handles.tsx
const nodes = useNodes();
const childNodes = nodes.filter(n => n.parentId === id);

const [css, padding] = sizeHandle(size);
const isHorizontal = disposition === 'horizontal';
const target = isHorizontal ? Position.Left : Position.Top;
const source = isHorizontal ? Position.Right : Position.Bottom;

return childNodes.map((childID, index, { length }) => (
  <Fragment key={...}>
    <Handle
      id={`${id}->${childID}->${target}`}
      type='target'
      position={target}
      style={{ [isHorizontal ? 'left' : 'top']: padding, ...common }}
    />
    <Handle
      id={`${id}->${childID}->${source}`}
      type='source'
      position={source}
      style={{ [isHorizontal ? 'right' : 'bottom']: padding, ...common }}
    />
  </Fragment>
));
```

`useNodes()` reads the current node array from the internal store, so the parent node
knows its children and can render one handle pair per child. Positions are
distributed with percentages (`calculateHandlePosition` in
`src/ui/helpers/styles.ts`), and offsets by half the handle size are applied with
negative padding so the dot sits on the border.

> When a node's handle set changes after mount, React Flow may keep the old measured
> positions for its edges. Call `useUpdateNodeInternals()` (it is commented out in
> this file's import block) with the node id after such a change.

### 5.5 Edges

```tsx
const initialEdges: Edge[] = [
  {
    id: 'e1-2',
    source: 'api-gateway',
    target: 'auth-service',
    animated: true,
    style: { stroke: '#38bdf8' },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#38bdf8' },
  },
  {
    id: 'e1-3',
    source: 'api-gateway',
    target: 'user-service',
    targetHandle: 'user-service->targetTop#2', // choose a specific handle
    // ...
  },
];
```

| Field                           | Purpose                                                             |
| ------------------------------- | ------------------------------------------------------------------- |
| `id`                            | Unique, stable identity                                             |
| `source` / `target`             | Node ids                                                            |
| `sourceHandle` / `targetHandle` | Handle ids; omit for the default handle                             |
| `animated`                      | Dashed marching-ants animation                                      |
| `style`                         | SVG style, e.g. `stroke`, `strokeWidth`                             |
| `markerEnd` / `markerStart`     | Arrow marker; `MarkerType.Arrow` or `ArrowClosed`                   |
| `type`                          | Edge renderer (`default`, `step`, `smoothstep`, `straight`, custom) |
| `label`                         | Text on the edge                                                    |

Edges are drawn as SVG paths, not React components, which is why `style` is mostly
SVG styling.

**Manual connections** — when the user drags from one handle to another:

```tsx
onConnect={params =>
  setEdges(eds =>
    addEdge(
      {
        ...params,                       // { source, target, sourceHandle, targetHandle }
        animated: true,
        style: { zIndex: 1500 },
        markerEnd: { type: MarkerType.ArrowClosed },
        id: `${params.source}->${params.target}`,
      },
      eds,
    ),
  )
}
```

`addEdge` is a small helper that normalizes the connection into an `Edge` and appends
it. It does **not** deduplicate. The id chosen here is `${source}->${target}`, so
connecting the same pair twice produces a duplicate id (React Flow warns in
development). If that matters, check for an existing edge first or use a
random/unique id.

`connectionMode={ConnectionMode.Loose}` relaxes the default `Strict` mode: a user may
start a connection from a target handle and end on a source handle, which is handy
when handle roles are not important.

### 5.6 Parent / child nodes (sub-flows)

A node can contain other nodes:

```tsx
{
  id: 'telemetry-stream-child',
  type: 'analyticsNode',
  position: { x: 10, y: 120 }, // relative to the PARENT, not the canvas
  data: { ... },
  parentId: 'telemetry-stream', // must appear earlier in the array
  expandParent: true,           // parent grows to contain the child
  extent: 'parent',             // child cannot be dragged outside the parent
}
```

- **The parent must come before its children in the `nodes` array.**
- Child `position` is relative to the parent's top-left.
- `extent: 'parent'` constrains dragging to the parent's box.
- `expandParent: true` lets the parent resize when a child is moved out.
- Group/parent nodes usually need explicit `style: { width, height }`, as the
  `telemetry-stream` parent does.
- The parent's custom component can inspect children with `useNodes()` and filter on
  `parentId`, exactly like `AnalyticsNode` and `Handles` do.

`AnalyticsNode` also computes `minWidth` / `minHeight` from its children's positions
and sizes and feeds those into `<NodeResizer>`:

```tsx
<NodeResizer
  color='#f59e0b'
  isVisible={selected}
  minWidth={minWidth}
  minHeight={minHeight}
  lineStyle={{
    borderRadius: '50%',
    borderWidth: 1,
    overflow: 'hidden',
    zIndex: 300,
  }}
/>
```

`NodeResizer` renders resize handles only while the node is selected. It writes size
changes back through the normal `onNodesChange` flow, which `useNodesState` applies.

### 5.7 The `<ReactFlow>` surface used here

```tsx
<ReactFlow
  nodes={nodes}                       // controlled node array
  edges={edges}                       // controlled edge array
  nodeTypes={nodeTypes}               // type -> component map
  onNodesChange={onNodesChange}       // position, select, dimensions, remove...
  onEdgesChange={onEdgesChange}
  connectionMode={ConnectionMode.Loose}
  elevateEdgesOnSelect                // raise selected edge above others
  onConnect={...}
  onNodeDoubleClick={(_, node) => setSelectedNode(node)}
  onNodeClick={(_, node) => { /* toggle inspector */ }}
  onPaneClick={() => setSelectedNode(undefined)}
  onNodesDelete={nodes => { /* close inspector if needed */ }}
  fitView                              // zoom to fit all nodes on init
  fitViewOptions={{ padding: 0.2 }}    // 20% breathing room
  className='h-full w-full'
  proOptions={{ hideAttribution: true }}
>
  <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} color='#334155' />
  <Controls position='bottom-left' />
  {/* <MiniMap ... /> */}
  <Panel position='top-left'>...</Panel>
</ReactFlow>
```

Important props not used here but worth knowing:

- `defaultNodes` / `defaultEdges` — uncontrolled mode.
- `panOnDrag`, `zoomOnScroll`, `zoomOnPinch`, `nodesDraggable`, `nodesConnectable`,
  `elementsSelectable` — interaction toggles.
- `deleteKeyCode` — default `'Backspace'`; `null` disables keyboard deletion.
- `minZoom` / `maxZoom`, `defaultViewport={{ x, y, zoom }}`.
- `onNodeDragStart` / `onNodeDrag` / `onNodeDragStop`.
- `isValidConnection` — reject illegal connections before `onConnect` fires.

`Background`, `Controls`, `MiniMap`, `Panel`, `NodeToolbar` are **children of
`<ReactFlow>`**; they render into its internal layers.

### 5.8 The state-to-UI flow in this app

```mermaid
flowchart TD
    S["useNodesState / useEdgesState"] --> RF["<ReactFlow nodes edges />"]
    RF --> N["Custom node components<br/>ServiceNode, DatabaseNode, ApiNode, AnalyticsNode"]
    N --> H["<Handle type=source|target />"]
    RF --> E["SVG edges<br/>animated + markers"]
    RF -->|"drag / select"| C["onNodesChange / onEdgesChange"]
    C --> S
    RF -->|"user connects handles"| CON["onConnect"]
    CON -->|"addEdge(...)"| S
    RF -->|"clicks"| SEL["selectedNode state<br/>opens inspector drawer"]
    SEL -->|"setNodes(map)"| S
```

Note that the inspector edits the same source of truth:

```tsx
const handleUpdateNodeLabel = (label: string) => {
  setNodes(nds =>
    nds.map(n =>
      n.id === selectedNode!.id ? { ...n, data: { ...n.data, label } } : n,
    ),
  );
};
```

Immutable updates are required: React Flow compares references. Mutating a node
object in place and calling `setNodes(nds => nds)` will not re-render.

### 5.9 Programmatic graph operations

```tsx
// Add
setNodes(prev => [...prev, newNode]);

// Delete a node AND its edges
setNodes(nds => nds.filter(n => n.id !== id));
setEdges(eds => eds.filter(({ source, target }) => source !== id && target !== id));

// Reset
setNodes(initialNodes);
setEdges(initialEdges);

// Export
JSON.stringify({ nodes, edges }, null, 2);
```

React Flow's built-in Delete/Backspace handling removes selected elements and fires
`onNodesDelete` / `onEdgesDelete`. If you build deletion yourself, as above, remember
to clean up edges — a dangling edge referencing a removed node is meaningless and
produces warnings.

For imperative access to the store (viewport, projection, fitting, deleting), use
`useReactFlow()` inside a `ReactFlowProvider`, or the `onInit` callback to grab the
instance.

---

## 6. Provider and hooks

- `<ReactFlow>` creates a provider internally, so hooks such as `useNodes()` work
  **inside custom node components** without extra setup — that is why `Handles` and
  `AnalyticsNode` can call `useNodes()`.
- If you need `useReactFlow()` (or any React Flow hook) **outside** the `<ReactFlow>`
  tree — e.g. in a toolbar component that renders as a sibling — wrap both in
  `<ReactFlowProvider>`:

```tsx
<ReactFlowProvider>
  <Toolbar />      {/* useReactFlow() works here */}
  <ReactFlow ... />
</ReactFlowProvider>
```

- Useful hooks:

| Hook                        | Returns                                                               |
| --------------------------- | --------------------------------------------------------------------- |
| `useNodesState(initial)`    | `[nodes, setNodes, onNodesChange]`                                    |
| `useEdgesState(initial)`    | `[edges, setEdges, onEdgesChange]`                                    |
| `useNodes()` / `useEdges()` | current arrays from the internal store                                |
| `useReactFlow()`            | instance: `fitView`, `setViewport`, `getNodes`, `deleteElements`, ... |
| `useUpdateNodeInternals()`  | `(id?) => void`, re-measure handles after layout changes              |

---

## 7. Styling

React Flow requires its base stylesheet. In this app it is imported from the global
Tailwind entry:

```css
/* apps/graph-app/src/styles.css */
@import 'tailwindcss';
@import 'reactflow/dist/style.css';
```

Without `reactflow/dist/style.css` the canvas has no absolute positioning, and
nodes/edges will be misplaced or invisible.

The app then overrides React Flow's class names:

```css
.react-flow {
  background-color: #030712 !important;
}
.react-flow__controls {
  /* glass panel */
}
.react-flow__edge-path {
  stroke-width: 2.5;
}
.react-flow__edge.selected .react-flow__edge-path {
  stroke: #38bdf8 !important;
}
.react-flow__handle {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
```

Class-name vocabulary you will commonly style:

| Class                                         | Element                                 |
| --------------------------------------------- | --------------------------------------- |
| `.react-flow`                                 | root canvas                             |
| `.react-flow__node`                           | node wrapper (positioned by React Flow) |
| `.react-flow__node-<type>`                    | wrapper for a custom type               |
| `.react-flow__handle`                         | handle dot                              |
| `.react-flow__edge-path`                      | edge SVG path                           |
| `.react-flow__edge.selected`                  | selected edge                           |
| `.react-flow__controls` / `__controls-button` | zoom controls                           |
| `.react-flow__minimap`                        | minimap                                 |
| `.react-flow__panel`                          | overlay panels                          |
| `.react-flow__background`                     | dot/grid background                     |

Sizing rule: **the React Flow container must have an explicit height.** Here
`html, body, #root` are `100vw x 100vh` and the wrapper is `h-screen w-screen`. A
zero-height parent is the #1 cause of "React Flow renders nothing".

---

## 8. SSR with TanStack Start

`GraphAppIndexPage` guards rendering:

```tsx
const [mounted, setMounted] = useState(false);

useEffect(() => setMounted(true), []);

if (!mounted) return <div>Loading ReactFlow ...</div>;
```

Why:

- React Flow measures the DOM (nodes, handles, viewport) and relies on browser APIs.
  Rendering it during server-side rendering is at best useless and at worst breaks
  hydration.
- Rendering a stable placeholder first avoids SSR/hydration mismatches.
- It also guarantees the container exists with a real size before the canvas mounts.

For the same reason, anything that touches `window`, `document` or `ResizeObserver`
should be client-only.

---

## 9. Common pitfalls

1. **No container height** — canvas collapses to 0px. Give the parent an explicit
   height (`h-screen`, `height: 100vh`).
2. **Forgetting the stylesheet** — import `reactflow/dist/style.css`.
3. **`nodeTypes` recreated on every render** — define it at module scope.
4. **Mutating nodes/edges** — always produce new objects/arrays; reference equality
   drives rendering.
5. **Duplicate node or edge ids** — edges reference nodes by id; the `onConnect` id
   here can collide for repeated connections.
6. **Dangling edges after deleting a node** — remove connected edges too.
7. **Changing handles without re-measuring** — call `useUpdateNodeInternals(nodeId)`
   (or remount the node).
8. **Parent listed after its child** — parent nodes must precede children in the
   `nodes` array.
9. **Expecting built-in style on custom nodes** — a custom node replaces the default
   node entirely; add your own border/background/padding.
10. **Using v11 docs for v12 or vice versa** — `reactflow` (v11) vs `@xyflow/react`
    (v12) have different package names, imports and CSS paths.
11. **Spreading the second argument order** — it is `addEdge(newEdge, edges)`, not
    `addEdge(edges, newEdge)`.

---

## 10. API cheat sheet

```tsx
// Read / write
const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

// Apply raw changes yourself (what the hooks do)
setNodes(nds => applyNodeChanges(changes, nds));
setEdges(eds => applyEdgeChanges(changes, eds));

// Connect
setEdges(eds => addEdge(connection, eds));

// Node shape
type Node = {
  id: string;
  position: { x: number; y: number };
  data: Record<string, unknown>;
  type?: string;             // key of nodeTypes
  style?: CSSProperties;     // size, etc.
  parentId?: string;
  extent?: 'parent' | [[number, number], [number, number]];
  expandParent?: boolean;
  selected?: boolean;        // managed by React Flow
  draggable?: boolean;
  hidden?: boolean;
};

// Edge shape
type Edge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  type?: string;
  animated?: boolean;
  style?: CSSProperties;
  markerStart?: EdgeMarkerType;
  markerEnd?: EdgeMarkerType;
  label?: string;
  selected?: boolean;
};

// Handles
<Handle type='source' position={Position.Right} id='out-1' />
<Handle type='target' position={Position.Left}  id='in-1' />

// Markers
markerEnd: { type: MarkerType.ArrowClosed, color: '#38bdf8' }
```

---

## 11. Where to look in this repo

| Concern                                     | File                                                  |
| ------------------------------------------- | ----------------------------------------------------- |
| Canvas, state, events, node & edge fixtures | `apps/graph-app/src/routes/index.tsx`                 |
| Dynamic multi-handle helper                 | `apps/graph-app/src/ui/components/Handles.tsx`        |
| Handle size/position math                   | `apps/graph-app/src/ui/helpers/styles.ts`             |
| Base CSS import + theme overrides           | `apps/graph-app/src/styles.css`                       |
| Route registration                          | `apps/graph-app/src/routes/__root.tsx`                |
| Machine types mirroring the graph shape     | `apps/graph-app/src/services/flow/machine.typings.ts` |

The FSM typings in `machine.typings.ts` deliberately mirror React Flow's `node`,
`edge` and `connection` shapes (including `EdgeMarkerType`), which makes the graph
serializable into a state machine context later.

---

## 12. If you later migrate to v12 (`@xyflow/react`)

Most concepts above are identical; the mechanical changes are:

```diff
- import ReactFlow, { Background, Handle, Position } from 'reactflow';
- import 'reactflow/dist/style.css';
+ import { ReactFlow, Background, Handle, Position } from '@xyflow/react';
+ import '@xyflow/react/dist/style.css';
```

Plus: `nodeTypes` should be typed as `NodeTypes`, custom nodes should be typed with
`NodeProps<MyNode>`, and some deprecated props were removed. The controlled state
model, handles, edges and change callbacks stay the same.

---

_End of temporary notes._
