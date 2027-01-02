# @bemedev/app-docs — the official documentation site

The official documentation of the `@bemedev/app*` family, built with **TanStack
Start + React** using the same toolchain and configuration as the
[`apps/reactjs`](../../apps/reactjs) demo (Vite+, Tailwind v4, Nitro, TanStack
Devtools).

The site is styled as a **Monokai** editor — dark `#272822` base, syntax accents, and
a **light orange** highlight color — because the subject matter is code: machines as
pure data, read the way an editor reads a source file.

## Pages

| Route            | What it does                                                                                                                                                                                                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`              | The home page: philosophy, quick start, the nine published libraries, a **live playground**, and the interactive **contract → app** roadmap. Both the playground and the roadmap stepper are real `@bemedev/app` machines — auto-advancing through `after` transitions, navigable with `NEXT` / `PREV`. |
| `/docs`          | The structured guide rendered from `markdown/guide/**` through **content-collections**: overview, concepts, helpers, flows and machine walkthroughs, with per-locale navigation.                                                                                                                        |
| `/docs/machines` | The machine walkthrough index, one deep explanation per gallery machine, grouped by family.                                                                                                                                                                                                             |
| `/machines`      | The live machine gallery: twenty example machines, each running on its own page with its own interpreter, plus prev/next navigation.                                                                                                                                                                    |
| `/q-a`           | The written documentation set rendered from `markdown/*.md` through **content-collections** (the same setup as `beme.dev`, adapted here): index of documents plus compiled markdown detail pages.                                                                                                       |
| `/quiz`          | **State Machine IQ**: a fifteen-question quiz drawn from a bank of one hundred about state machines and the `@bemedev/app*` family.                                                                                                                                                                     |

Every interactive widget on the site runs on `@bemedev/app` + `@bemedev/app-reactjs`,
not on ad-hoc React state — the documentation dogfoods the library it documents.

## The written documentation set

The site is the interactive face of [`markdown/`](./markdown): glossary, statechart
concept, how-it-works and FAQ. The `/q-a` route compiles those markdown files with
`content-collections`, exactly like the `beme.dev` blog does, and renders each one at
`/q-a/<id>`.

## Development

```bash
vp install               # from the repository root
pnpm run prebuild        # build the @bemedev/* workspace libraries
pnpm run dev             # start the dev server on port 3012
```

Other scripts (identical to `apps/reactjs`):

| Script                     | Purpose                           |
| -------------------------- | --------------------------------- |
| `pnpm run build`           | Production build                  |
| `pnpm run preview`         | Preview the build                 |
| `pnpm run test`            | Run the Vitest suites             |
| `pnpm run test:watch`      | Watch mode                        |
| `pnpm run generate-routes` | Regenerate `src/routeTree.gen.ts` |

## Structure

```text
src/
├── content/     # typed view over the generated content-collections data
├── machines/     # docsMachine (playground) and roadmapMachine (stepper)
├── routes/      # file-based routes: __root, (home), machines, q-a, quiz
├── services.ts # interpreter factories + router context type
├── styles.css  # Monokai theme tokens (Tailwind v4 @theme) + markdown styles
└── ui/          # cn, badge, button, card, CodeBlock, Markdown, Tags, Header, Footer

content-collections.ts # markdown → HTML collection over markdown/*.md
markdown/              # frontmatter-tagged sources (glossary, statechart, …)
```

## Theme

`src/styles.css` defines the Monokai palette as Tailwind v4 theme tokens:
`bg-mono-bg` / `bg-mono-panel`, `text-mono-fg` / `text-mono-dim`, the syntax accents
(`text-mono-red`, `-orange`, `-orange-light`, `-yellow`, `-green`, `-cyan`,
`-purple`) and `border-mono-line`. The light orange (`#ffb86c`) is the accent of the
whole site: links, active states, and the primary buttons.

## Deployment

`vercel.json` mirrors the demo app configuration.
