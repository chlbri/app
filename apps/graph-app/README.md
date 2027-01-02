# `graph-app` — ReactFlow visualizer

A ReactFlow-based visualizer for `@bemedev/app` machines and services, built as a
TanStack Start app with Vite+ and Tailwind CSS. Nodes represent services and
transitions; edges are connected and edited in the canvas.

## Run

From the monorepo root:

```bash
vp install
vp run --filter graph-app dev
```

Additional scripts:

```bash
vp run --filter graph-app app:types        # generate src/services/app.gen.ts
vp run --filter graph-app app:types:watch  # watch mode for type generation
vp run --filter graph-app build
```

The `prebuild` script builds the workspace libraries the app depends on.

## Structure

- `src/routes/index.tsx` — the ReactFlow graph canvas and its interactions.
- `src/services/` — machine services and the generated `app.gen.ts` contract
  augmentation.
- `src/ui/` — shared UI components (e.g. custom handles).
