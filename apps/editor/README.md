# Machine Editor — Canvas 2D

Visual editor for `@bemedev/app` state machines, **without React** and **without
React Flow**. The graph is drawn in a 2D `<canvas>`; the editor itself is a
`@bemedev/app` machine (inception).

## Run

```bash
# from the monorepo root
vp install
vp run --filter @bemedev/app-editor-demo dev
```

Build:

```bash
vp run --filter @bemedev/app-editor-demo build
```

## What is implemented

- HiDPI 2D canvas, grid, pan/zoom/fit.
- Atomic, compound and parallel nodes.
- **Drill-down**: double-click a compound state to enter it, breadcrumb to go back
  up.
- **Automatic layout** per level (ranks + spacing), no position stored in the
  document.
- **Orthogonal edges with rounded corners** (no Bézier), routing computed by the
  editor, pill-shaped labels.
- Initial marker point + arrow.
- Selection, deletion, undo/redo, transition creation by dragging a port → node.
- Host inspector (vanilla, Tailwind): name, initial, entry/exit/tags, event, target,
  guards, actions.
- Structure diagnostics.
- Simulation via `createMachine` + `interpret`, no-op options, highlighting of active
  states and transitions.
- `onChange` produces a **new `Contract`** on each document commit.

## Architecture

```
src/
  core/         # IR, contract ↔ document conversion, validation, layout, routing
  machine/      # @bemedev/app editor machine + pure actions
  canvas/       # CanvasView, theme, drawing, hit-testing, interactions
  ui/           # vanilla host UI (toolbar, inspector, breadcrumb, diagnostics)
  simulation/   # SimulationEngine
  sample-machine.ts
  main.ts
```

The canvas does not store the document: it subscribes to the editor machine's service
and reads `service.state.context`.

## v0.1 limitations

- No free dragging of nodes or edges: the layout and the router own the geometry.
- Actors (`children` / `emitters`) are preserved but not edited.
- Inter-level transitions are folded onto the parent at the upper level, then
  represented by an entry arrow from the top of the container to the targeted child.
- Label collision resolution is basic.
- No minimap or multi-selection.
- The host UI is provided here as a demonstration; the reusable library has not been
  extracted into `packages/` yet.
