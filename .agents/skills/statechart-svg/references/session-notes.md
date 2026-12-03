# Session notes — ASCII schemas → inline SVG

This is the detailed record behind the `statechart-svg` skill. Read it when you need
to reproduce or extend one of the diagrams that already exist in the docs.

## Goal

The docs at `docs/tan-react/markdown/` contained hand-drawn ASCII schemas (box
drawing, arrows, tree branches). They looked misaligned on the rendered page because
the prose `line-height` and proportional layout do not match the monospace grid.

First attempt: realign the ASCII art by hand. That did not work in the rendered docs.
Second attempt, adopted: replace each schema with an inline SVG inside the markdown.

## Why inline SVG works here

`docs/tan-react/content-collections.ts` compiles markdown with
`allowDangerousHtml: true`; `@content-collections/markdown` then enables
`rehype-raw`. Raw HTML is therefore parsed into the HAST and serialized instead of
being escaped. The route injects the compiled HTML through `dangerouslySetInnerHTML`
in `docs/tan-react/src/ui/components/Markdown.tsx`, so inline `<svg>` and its scoped
`<style>` run in the page.

A `<figure>` wrapper is used because `rehype-raw` would otherwise wrap an inline SVG
in a `<p>`.

## Diagrams converted

| Markdown file                 | SVG id           | Kind          | ViewBox       |
| ----------------------------- | ---------------- | ------------- | ------------- |
| `guide/first-machine.md`      | `diagram-fm`     | state graph   | `0 0 680 360` |
| `guide/flow-authoring.md`     | `diagram-fa`     | pipeline      | `0 0 760 470` |
| `guide/flow-react.md`         | `diagram-fr`     | loop          | `0 0 560 450` |
| `guide/flow-time.md`          | `diagram-ft`     | loop          | `0 0 500 210` |
| `guide/machines/character.md` | `diagram-char`   | hierarchy     | `0 0 720 220` |
| `guide/machines/coffee.md`    | `diagram-coffee` | hierarchy     | `0 0 540 200` |
| `guide/states.md`             | `diagram-states` | compound path | `0 0 620 200` |
| `guide/why-statecharts.md`    | `diagram-why`    | split graph   | `0 0 700 230` |
| `how-it-works.md`             | `diagram-hiw`    | pipeline      | `0 0 800 500` |
| `statechart.md`               | `diagram-sc`     | split graph   | `0 0 700 230` |

## Pattern details

### State graph (`first-machine`)

- Rounded state boxes, `rx=10`.
- Events are orange labels above or beside the connector.
- `RESET`/`CANCEL` return paths share a left-hand rail that ends in a single arrow
  into `idle`.
- `RETRY` and `FAIL` are parallel vertical connectors between `loading` and `error`.
- The success `RESET` runs down the right side and joins the bottom rail.

### Pipeline (`flow-authoring`, `how-it-works`)

- One wide rounded box per stage, stacked vertically with `40px` gaps.
- A stage is either centered text (`domain sentence`) or a `source → result` pair.
- The arrow is drawn, not written as glyphs, so it stays crisp.
- The final stage branches into two output boxes with a centered split.
- `how-it-works` uses wider offsets so long code expressions fit: `source_end=-20`,
  `arrow_start=0`, `arrow_end=76`, `result_start=100` relative to the box center. Its
  first stage carries the note `app-cli generate --contract`.

### Loop (`flow-react`, `flow-time`)

- Boxes at the corners of a cycle.
- Arrows follow the cycle direction; the return path is a three- or four-segment
  polyline.
- The twin-state diagram labels the forward edge `(TICK)` and the return edge
  `(always)`.

### Hierarchy (`character`, `coffee`)

- Root box centered over a row of children.
- Vertical trunk to a horizontal bar, then an arrow down into each child.
- `character` also has a separate `dead` root with no children.
- `coffee` has one root (`brewing`) with three children in order.

### Compound path (`states`)

- Outer rounded rectangle for the parent (`alive`).
- Inner rectangle for the active child (`attacking`).
- Annotation lines point at the parent and the child.
- **Important fix:** the child line starts at the child's right edge
  (`M 300 114 H 362`), not at the parent's edge (`M 340 114 H 362`). The line crosses
  the parent border, which is correct: the child is inside the parent.

### Split graph (`why-statecharts`, `statechart`)

- `loading` branches into `success` and `error` through a shared vertical bus.
- The combined event label (`SUCCESS / FAILURE` or `SUCCESS / ERROR`) sits above the
  bus.
- `CANCEL` returns to `idle` on a lower rail.

## Styling

Each SVG owns a scoped `<style>` block. The selectors are prefixed with `#<id>` so
multiple diagrams on one page cannot affect each other.

Palette (with fallbacks):

| Token                       | Fallback  | Use                   |
| --------------------------- | --------- | --------------------- |
| `--color-mono-fg`           | `#f8f8f2` | state text            |
| `--color-mono-panel`        | `#2e2f28` | state box fill        |
| `--color-mono-line`         | `#49483e` | box stroke            |
| `--color-mono-comment`      | `#a09c88` | connectors, notes     |
| `--color-mono-orange-light` | `#ffb86c` | event labels, results |

Text uses `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` and
`dominant-baseline="central"`.

## Validation performed

1. Every inline `<svg>` extracted from the markdown parses with
   `xml.etree.ElementTree`.
2. The markdown was compiled with the same stack used by content-collections:

   ```js
   unified()
     .use(remarkParse)
     .use(remarkGfm)
     .use(remarkRehype, { allowDangerousHtml: true })
     .use(rehypeRaw)
     .use(rehypeSlug)
     .use(rehypeStringify)
     .process(markdown);
   ```

   Confirmed the output contains `<figure>` and `<svg>` and not escaped `&lt;svg`.

3. Each diagram was rendered to PNG with macOS `qlmanage` and inspected.
4. `git diff --check` passes.

## Remaining text diagrams

- `guide/flow-time.md` → “A complete timer trace” is still a ` ```text ` tree. It is
  a chronological runtime trace, not a state schema; keep it as text unless the user
  explicitly asks for an SVG.
- `guide/machines/desk-lamp.md` → `off → low → medium → high → max → off` is a
  single-line sequence; no alignment problem, no SVG needed.
- Root `README.md` contains a similar pipeline block. Do **not** convert it: GitHub
  sanitizes inline SVG in markdown. Keep GitHub-facing diagrams as text.

## Reuse checklist

1. Copy `examples/graph.json`, `examples/hierarchy.json` or `examples/pipeline.json`.
2. Edit labels and coordinates.
3. Build with `scripts/statechart_svg.py build ... --out tmp.md --format figure`.
4. Preview with `scripts/statechart_svg.py preview ...` on macOS.
5. Replace with `scripts/statechart_svg.py replace <md> --id <id> --figure tmp.md`.
6. Re-run the XML/fence validation.
