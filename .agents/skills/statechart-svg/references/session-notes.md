# Session notes — ASCII schemas → inline SVG

This is the detailed background behind the `statechart-svg` skill. Read it when you
need to reproduce or extend a diagram.

## Goal

Hand-drawn ASCII schemas (box drawing, arrows, tree branches) look misaligned on a
rendered page because the prose `line-height` and proportional layout do not match
the monospace grid.

First attempt: realign the ASCII art by hand. That does not survive the rendered
page. Second attempt, adopted: replace each schema with an inline SVG inside the
markdown.

## Why inline SVG works

When a markdown pipeline compiles with raw HTML enabled (for example
`allowDangerousHtml: true`, which enables `rehype-raw` in content-collections), raw
HTML is parsed into the HAST and serialized instead of being escaped. If the route
injects the compiled HTML through `dangerouslySetInnerHTML`, the inline `<svg>` and
its scoped `<style>` run in the page.

A `<figure>` wrapper is used because `rehype-raw` would otherwise wrap an inline SVG
in a `<p>`.

Confirm both the raw-HTML compile step and the HTML-injecting renderer exist in the
target repository before relying on this technique.

## Pattern details

### State graph

- Rounded state boxes, `rx=10`.
- Events are accent-colored labels above or beside the connector.
- Return paths can share a left-hand rail that ends in a single arrow into the
  initial state.
- Parallel vertical connectors can carry two events between a pair of states.
- A success reset can run down the right side and join the bottom rail.

### Pipeline

- One wide rounded box per stage, stacked vertically with `40px` gaps.
- A stage is either centered text or a `source → result` pair.
- The arrow is drawn, not written as glyphs, so it stays crisp.
- The final stage can branch into output boxes with a centered split.
- For long code expressions use wider offsets, e.g. `source_end=-20`,
  `arrow_start=0`, `arrow_end=76`, `result_start=100` relative to the box center.
- A `note` adds a small annotation above a stage arrow.

### Loop

- Boxes at the corners of a cycle.
- Arrows follow the cycle direction; the return path is a three- or four-segment
  polyline.
- A twin-state loop labels the forward edge `(TICK)` and the return edge `(always)`.

### Hierarchy

- Root box centered over a row of children.
- Vertical trunk to a horizontal bar, then an arrow down into each child.
- A hierarchy may have more than one root, some with children and some without.

### Compound path

- Outer rounded rectangle for the parent state.
- Inner rectangle for the active child state.
- Annotation lines point at the parent and the child.
- **Important fix:** the child line starts at the child's right edge, not at the
  parent's outer edge. The line crosses the parent border, which is correct: the
  child is inside the parent.

### Split graph

- One state branches into two through a shared vertical bus.
- The combined event label (`FAILURE / SUCCESS`) sits above the bus.
- `CANCEL` returns to the initial state on a lower rail.

## Styling

Each SVG owns a scoped `<style>` block. The selectors are prefixed with `#<id>` so
multiple diagrams on one page cannot affect each other.

Illustrative palette (use the discovered site theme tokens with fallbacks):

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
2. The markdown was compiled with an equivalent stack to confirm the output contains
   `<figure>` and `<svg>` and not escaped `&lt;svg`:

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

3. Each diagram was rendered to PNG with macOS `qlmanage` and inspected.
4. `git diff --check` passes.

## Diagram types that stay as text

- A chronological runtime trace (timed log of what fired and when) is not a state
  schema; keep it as a ` ```text ` tree unless the user explicitly asks for an SVG.
- A single-line sequence such as `off → low → medium → high → max → off` has no
  alignment problem; no SVG needed.
- GitHub-facing markdown (for example a root `README.md`) sanitizes inline SVG. Keep
  GitHub-facing diagrams as text.

## Reuse checklist

1. Copy `examples/graph.json`, `examples/hierarchy.json` or `examples/pipeline.json`.
2. Edit labels and coordinates.
3. Build with `scripts/statechart_svg.py build ... --out tmp.md --format figure`.
4. Preview with `scripts/statechart_svg.py preview ...` on macOS.
5. Replace with `scripts/statechart_svg.py replace <md> --id <id> --figure tmp.md`.
6. Re-run the XML/fence validation.
