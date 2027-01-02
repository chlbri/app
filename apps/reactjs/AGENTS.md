# `apps/reactjs` agent guide

Demo app for `@bemedev/app-reactjs`, built with TanStack Start, Vite+ and Tailwind
CSS. Follow the repository-wide commit and tooling rules in the root
[`AGENTS.md`](../../AGENTS.md).

## Commands

- Build the workspace libraries it depends on:
  `vp run --filter @bemedev/app-reactjs-demo prebuild`
- Dev server: `vp run --filter @bemedev/app-reactjs-demo dev`
- Test: `vp run --filter @bemedev/app-reactjs-demo test`
- Build: `vp run --filter @bemedev/app-reactjs-demo build`

## Structure

- `src/machines/` — demo machines, services and fixtures (`counter.fixtures.ts`
  drives the visual tester).
- `src/routes/` — file-based TanStack Router routes (`__root.tsx`, `index.tsx`,
  `about.tsx`, `test-index.tsx`).
- `src/ui/` — shared components, including `ui/hooks/`.
