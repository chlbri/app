# `@bemedev/app-solidjs` demo

Interactive visual tester for `@bemedev/app` state machines wired to SolidJS signals
through `@bemedev/app-solidjs`. It is a TanStack Start (Solid) app built with Vite+
and Tailwind CSS.

## Run

From the monorepo root:

```bash
vp install
vp run --filter @bemedev/app-solidjs-demo dev
```

Build and test:

```bash
vp run --filter @bemedev/app-solidjs-demo build
vp run --filter @bemedev/app-solidjs-demo test
```

The `prebuild` script builds the workspace libraries the demo depends on.

## Routes

| Route      | Purpose                                                        |
| ---------- | -------------------------------------------------------------- |
| `/`        | Overview linking to the live counter and traffic light testers |
| `/counter` | Counter machine driven by `createService` signals              |
| `/traffic` | Traffic-light machine with timed transitions                   |

Source lives in `src/`: `machines/` holds the demo machines, `services.ts` the
interpreter factories, `routes/` the file-based TanStack Solid Router routes, and
`__tests__/` the reactivity tests.
