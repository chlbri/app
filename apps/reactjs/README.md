# `@bemedev/app-reactjs` demo

Interactive visual tester for `@bemedev/app` state machines wired to React through
`@bemedev/app-reactjs`. It is a TanStack Start app built with Vite+ and Tailwind CSS.

## Run

From the monorepo root:

```bash
vp install
vp run --filter @bemedev/app-reactjs-demo dev
```

Build and test:

```bash
vp run --filter @bemedev/app-reactjs-demo build
vp run --filter @bemedev/app-reactjs-demo test
```

The `prebuild` script builds the workspace libraries the demo depends on.

## Routes

| Route         | Purpose                                                           |
| ------------- | ----------------------------------------------------------------- |
| `/`           | Visual tester driving real machines through `createService` hooks |
| `/about`      | Project overview and links                                        |
| `/test-index` | Test-oriented view of the same machine services                   |

Source lives in `src/`: `machines/` holds the demo machines and services, `routes/`
the file-based TanStack Router routes, and `ui/` the shared components.
