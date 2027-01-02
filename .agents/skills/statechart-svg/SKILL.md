---
name: statechart-svg
description:
  Build inline SVG statechart, hierarchy, flow and pipeline diagrams for a markdown
  docs site, replacing ASCII/box-drawing schemas. Use when adding or regenerating a
  state-machine diagram, fixing a `<figure><svg>` block, or converting a text diagram
  to SVG. Ships a dependency-free Python generator plus the markdown-embedding and
  layout rules for inline SVG in markdown.
---

# Statechart SVG

Build statechart and flow diagrams as **inline SVG inside the markdown**, not as
ASCII art. Inline SVG is deterministic, theme-aware and accessible, while monospace
diagrams break as soon as line-height or font metrics change.

## Repository discovery

Before applying the workflow, locate the equivalents in the current repository:

- **Markdown root** (`<markdown-root>`) — where the articles containing diagrams
  live.
- **Markdown compiler config** — the place that configures how markdown is compiled
  (a content-collections config, a remark/rehype pipeline, an MDX setup, etc.).
- **Markdown renderer** — the component that injects the compiled HTML into the page
  (for example through `dangerouslySetInnerHTML`).
- **Theme variables** — the site's CSS custom properties, used in the SVG styles with
  fallbacks.
- **Diagram directory** — any existing `<figure><svg id="diagram-...">` blocks you
  can compare against.

This skill's own script paths (`.agents/skills/statechart-svg/...` or
`~/.agents/skills/statechart-svg/...`) are stable; everything else is discovered.

## When to use this skill

- Replace a fenced `text` code block (a state graph, loop, pipeline or hierarchy
  tree) with an inline SVG.
- Regenerate an existing `<figure><svg id="diagram-...">` block after a coordinate or
  wording change.
- Add a new state-machine diagram to a guide or machine page.

## Markdown pipeline requirement

The docs pipeline must allow raw HTML so that inline `<svg>` is parsed and preserved
rather than escaped. That means a rehype step such as `rehype-raw` (for example via
`allowDangerousHtml: true` in a content-collections markdown compiler), and a
renderer that injects the compiled HTML. Confirm this in the discovered compiler
config and renderer before adding inline SVG; if raw HTML is disabled, enable it or
use the site's supported diagram mechanism instead.

## Quick start

Run from the repository root:

````bash
# Full control: explicit coordinates.
python3 .agents/skills/statechart-svg/scripts/statechart_svg.py \
  build .agents/skills/statechart-svg/examples/graph.json \
  --out /tmp/diagram.md --format figure

# Auto-layout: hierarchy tree.
python3 .agents/skills/statechart-svg/scripts/statechart_svg.py \
  build .agents/skills/statechart-svg/examples/hierarchy.json \
  --out /tmp/hierarchy.md --format figure

# Auto-layout: vertical pipeline with a branch.
python3 .agents/skills/statechart-svg/scripts/statechart_svg.py \
  build .agents/skills/statechart-svg/examples/pipeline.json \
  --out /tmp/pipeline.md --format figure

# Replace an existing figure by its SVG id.
python3 .agents/skills/statechart-svg/scripts/statechart_svg.py \
  replace <markdown-root>/<page>.md \
  --id diagram-states --figure /tmp/diagram.md

# Replace the first ```text fence containing an anchor.
python3 .agents/skills/statechart-svg/scripts/statechart_svg.py \
  replace <markdown-root>/<page>.md \
  --anchor "<anchor text>" --figure /tmp/diagram.md

# Optional macOS preview (Quick Look → PNG).
python3 .agents/skills/statechart-svg/scripts/statechart_svg.py \
  build spec.json --out /tmp/d.svg --preview
python3 .agents/skills/statechart-svg/scripts/statechart_svg.py \
  preview /tmp/d.svg --out /tmp/d.png
````

The script is dependency-free (Python standard library only) and validates the
generated SVG with `xml.etree.ElementTree` before writing it.

## Spec kinds

Read the examples in `examples/` before writing a new spec.

### `graph` — explicit coordinates (preferred for state machines)

```json
{
  "id": "diagram-states",
  "title": "Compound state active path",
  "kind": "graph",
  "width": 620,
  "height": 200,
  "nodes": [
    { "x": 40, "y": 20, "w": 300, "h": 160, "rx": 16 },
    { "x": 80, "y": 90, "w": 220, "h": 48, "label": "child", "box": "inner" }
  ],
  "edges": [
    {
      "points": [
        [340, 44],
        [362, 44]
      ]
    },
    {
      "points": [
        [300, 114],
        [362, 114]
      ]
    }
  ],
  "labels": [
    { "x": 60, "y": 48, "text": "parent", "class": "state", "anchor": "start" },
    { "x": 370, "y": 44, "text": "parent is active", "class": "note" },
    { "x": 370, "y": 114, "text": "child is active", "class": "note" }
  ]
}
```

Use `"box": "inner"` for a child state drawn inside a compound box. Use
`"class": "small"` for smaller state labels. Edge points are absolute `[x, y]` pairs;
`"arrow": true` adds the marker.

### `hierarchy` — auto-layout tree

```json
{
  "id": "diagram-tree",
  "title": "Hierarchy: parent with three children, plus a sibling root",
  "kind": "hierarchy",
  "roots": [
    { "label": "parent", "children": ["a", "b", "c"] },
    { "label": "sibling" }
  ]
}
```

The layout centers each root over its children, draws a horizontal bar, and points an
arrow into each child. Optional knobs: `root_width`, `child_width`, `root_height`,
`child_height`, `gap`, `root_gap`, `padding`.

### `pipeline` — vertical stages and an optional branch

```json
{
  "id": "diagram-pipeline",
  "title": "Authoring pipeline from a domain sentence to a service",
  "kind": "pipeline",
  "stages": [
    { "label": "domain sentence" },
    { "source": "config + schemas", "result": "types" },
    { "source": "provideOptions", "result": "actions, guards, delays" },
    { "source": "interpret", "result": "service" }
  ],
  "outputs": ["framework bindings", "test sequences"]
}
```

A stage is either `{ "label": ... }` (centered) or `{ "source": ..., "result": ... }`
with a drawn arrow. `note` places a small annotation above the arrow. Tune the
source/arrow/result columns with `offsets`, e.g. for long code expressions:

```json
"offsets": { "source_end": -20, "arrow_start": 0, "arrow_end": 76, "result_start": 100 }
```

## Markdown embedding rules

Follow all of these; they are what make the SVG survive the build.

1. Wrap the SVG in `<figure style="margin:1.5rem 0">...</figure>`. `figure` is a
   block tag, so `rehype-raw` does not wrap the SVG in a `<p>`.
2. Keep the whole figure block **free of blank lines**. Markdown HTML blocks end at a
   blank line; a blank line inside the markup would split it.
3. Give every diagram a unique `id` (`diagram-states`, `diagram-pipeline`, ...). CSS
   inside the SVG is document-global; scope every rule with `#<id>`.
4. Keep `role="img"` and a `<title>` for accessibility.
5. Use the site's CSS variables with fallbacks, matching the discovered theme tokens.
   Illustrative defaults: `var(--color-mono-fg, #f8f8f2)`,
   `var(--color-mono-panel, #2e2f28)`, `var(--color-mono-comment, #a09c88)`,
   `var(--color-mono-orange-light, #ffb86c)`.
6. Do not emit empty `<text></text>` nodes. The script only renders text when a label
   is non-empty.
7. Do not convert GitHub-facing markdown (for example a root `README.md`): GitHub
   sanitizes inline SVG. Keep GitHub-facing files as text.

## Layout rules and gotchas

- **A connector that refers to a child must start at the child's edge, not the
  parent's.** When annotating a child state inside a compound box, start the line at
  the child's right edge (for example `M 300 114 H 362` where `300` is the child's
  edge), not at the parent's outer edge, so the annotation attaches to the child.
- Leave a small gap (`4px`) before an arrow target so the marker tip touches the box
  edge instead of overshooting it.
- Use `dominant-baseline="central"` on text for vertical centering.
- Keep event labels off the connector line: place them about `14–17px` above or
  beside the path.
- For `pipeline`, keep the stage box center as the vertical axis and use symmetric
  offsets so the down arrows line up with the box centers.
- Chronological runtime traces (a timed log of what fired and when) are not state
  schemas; keep them as text unless the user explicitly asks for an SVG.

## Workflow

1. Locate the diagram: search for `<figure` / `id="diagram-` or the old `text` fence.
2. Copy the closest example spec from `examples/` and edit labels/coordinates.
3. Build with `--format figure` to a temporary file.
4. Inspect the SVG (render a PNG with `preview` on macOS, or open the SVG).
5. Replace the old block:
   `statechart_svg.py replace <md> --id <diagram-id> --figure <tmp.md>`.
6. Validate:
   ````bash
   python3 - <<'PY'
   import re, xml.etree.ElementTree as ET
   from pathlib import Path
   t = Path("<markdown-root>/<page>.md").read_text()
   for svg in re.findall(r"<svg\b[\s\S]*?</svg>", t):
       ET.fromstring(svg)
   print("svg ok; fences:", t.count("```"))
   PY
   ````

## Background

This skill packages the approach that replaced hand-aligned ASCII schemas with inline
SVG. Hand realignment does not survive the rendered page's prose `line-height` and
proportional layout, so each schema becomes an inline SVG inside the markdown. The
markdown pipeline was exercised with the same
`remark-parse → remark-rehype → rehype-raw → rehype-stringify` chain to confirm the
SVG is preserved and not escaped.

See `references/session-notes.md` for generic pattern detail and coordinates.

## Files in this skill

- `scripts/statechart_svg.py` — generator and replacement CLI.
- `examples/graph.json` — explicit state graph (compound state + child connector).
- `examples/hierarchy.json` — auto-layout hierarchy tree.
- `examples/pipeline.json` — auto-layout pipeline with a branch.
- `references/session-notes.md` — generic pattern notes and diagram inventory.
