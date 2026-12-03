#!/usr/bin/env python3
"""
statechart_svg.py — generate inline SVG statechart diagrams for the docs markdown.

This script is the reusable part of the session that replaced the ASCII schemas in
`docs/tan-react/markdown/` with inline SVG figures. It is dependency-free: only the
Python standard library is used.

Why inline SVG?
    The docs are compiled by content-collections with `allowDangerousHtml: true`
    and `rehype-raw`, so raw HTML inside markdown is preserved. Wrapping the SVG in
    a `<figure>` block keeps it out of a `<p>` and lets it inherit the page theme.

Commands
--------
Build a diagram from a JSON spec:

    python3 scripts/statechart_svg.py build spec.json --out diagram.svg
    python3 scripts/statechart_svg.py build spec.json --out diagram.md --format figure
    python3 scripts/statechart_svg.py build spec.json --out diagram.svg --preview

Replace an existing figure (or an old ```text fence) in a markdown file:

    python3 scripts/statechart_svg.py replace states.md --id diagram-states --figure out.md
    python3 scripts/statechart_svg.py replace states.md --anchor "parent is active" --figure out.md

Preview a standalone SVG on macOS (uses qlmanage):

    python3 scripts/statechart_svg.py preview diagram.svg --out diagram.png

Spec kinds
----------
`graph` — explicit coordinates. Use this for full control.

    {
      "id": "diagram-fm",
      "title": "Request machine",
      "kind": "graph",
      "width": 680,
      "height": 360,
      "nodes": [
        {"x": 40, "y": 40, "w": 100, "h": 48, "label": "idle"},
        {"x": 250, "y": 40, "w": 120, "h": 48, "label": "loading"}
      ],
      "edges": [
        {"points": [[140, 64], [244, 64]], "arrow": true}
      ],
      "labels": [
        {"x": 192, "y": 50, "text": "FETCH", "class": "event", "anchor": "middle"}
      ]
    }

    A node may use `"box": "inner"` for a child state inside a compound box, and
    `"class": "small"` for smaller state text.

`hierarchy` — auto-layout for one or more roots and their children.

    {
      "id": "diagram-char",
      "title": "Character hierarchy",
      "kind": "hierarchy",
      "roots": [
        {"label": "alive", "children": ["idle", "moving", "jumping", "attacking"]},
        {"label": "dead"}
      ]
    }

`pipeline` — auto-layout for a vertical pipeline that ends in a branch.

    {
      "id": "diagram-fa",
      "title": "Authoring pipeline",
      "kind": "pipeline",
      "stages": [
        {"label": "domain sentence"},
        {"source": "config + schemas", "result": "types"},
        {"source": "provideOptions", "result": "actions, guards, delays"},
        {"source": "interpret", "result": "service"}
      ],
      "outputs": ["React / Solid bindings", "Vitest sequences"]
    }

Layout gotcha from this session
-------------------------------
A connector or label that refers to a child state must start at the child's edge,
not at the parent's edge. In `states.md`, the child line is:

    <path class="flow" d="M 300 114 H 362"/>

`300` is the child's right edge inside the parent. Starting at `340` (the parent's
edge) makes the note look attached to the parent instead of the child.
"""

from __future__ import annotations

import argparse
import html
import json
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
from collections.abc import Iterable
from pathlib import Path
from typing import Any

# --------------------------------------------------------------------------- #
# Shared SVG style                                                            #
# --------------------------------------------------------------------------- #

CSS_TEMPLATE = """<style>
@ID@ text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
@ID@ .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
@ID@ .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
@ID@ .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
@ID@ .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
@ID@ .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
@ID@ .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
@ID@ .arrow { fill: var(--color-mono-comment, #a09c88); }
@ID@ .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
@ID@ .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
@ID@ .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>"""

MARKER_TEMPLATE = """<defs>
<marker id="{id}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>"""


def esc(value: Any) -> str:
    """Escape text for XML."""
    return html.escape(str(value), quote=True)


def num(value: float) -> str:
    """Format a coordinate without a trailing `.0`."""
    return f"{value:g}"


# --------------------------------------------------------------------------- #
# Diagram                                                                     #
# --------------------------------------------------------------------------- #


class Diagram:
    """A small SVG canvas with boxes, edges and labels."""

    def __init__(self, id_: str, title: str, width: float, height: float) -> None:
        self.id = id_
        self.title = title
        self.width = width
        self.height = height
        self.elements: list[str] = []

    # -- primitives -------------------------------------------------------- #

    def box(
        self,
        x: float,
        y: float,
        w: float,
        h: float,
        label: str | None = None,
        *,
        cls: str = "state",
        box_cls: str = "box",
        rx: float = 10,
    ) -> Diagram:
        self.elements.append(
            f'<rect class="{box_cls}" x="{num(x)}" y="{num(y)}" '
            f'width="{num(w)}" height="{num(h)}" rx="{num(rx)}"/>'
        )
        if label:
            self.text(x + w / 2, y + h / 2, label, cls=cls, anchor="middle")
        return self

    def text(
        self,
        x: float,
        y: float,
        value: str,
        *,
        cls: str = "note",
        anchor: str = "start",
    ) -> Diagram:
        self.elements.append(
            f'<text class="{cls}" x="{num(x)}" y="{num(y)}" '
            f'text-anchor="{anchor}" dominant-baseline="central">{esc(value)}</text>'
        )
        return self

    def edge(
        self,
        points: Iterable[Iterable[float]],
        *,
        arrow: bool = False,
        cls: str = "flow",
    ) -> Diagram:
        pts = [(num(x), num(y)) for x, y in points]
        if not pts:
            return self
        d = f"M {pts[0][0]} {pts[0][1]} " + " ".join(f"L {x} {y}" for x, y in pts[1:])
        marker = f' marker-end="url(#{self.id}-arrow)"' if arrow else ""
        self.elements.append(f'<path class="{cls}" d="{d}"{marker}/>')
        return self

    # -- serialization ----------------------------------------------------- #

    def svg(self, *, preview: bool = False) -> str:
        background = (
            f'<rect width="{num(self.width)}" height="{num(self.height)}" fill="#272822"/>'
            if preview
            else ""
        )
        css = CSS_TEMPLATE.replace("@ID@", f"#{self.id}")
        body = "\n".join(self.elements)
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" id="{self.id}" role="img" '
            f'viewBox="0 0 {num(self.width)} {num(self.height)}" '
            f'style="display:block;width:100%;height:auto">\n'
            f"<title>{esc(self.title)}</title>\n"
            f"{css}\n"
            f"{MARKER_TEMPLATE.format(id=self.id)}\n"
            f"{background}\n{body}\n</svg>"
        )

    def figure(self) -> str:
        return f'<figure style="margin:1.5rem 0">\n{self.svg()}\n</figure>'

    def write(self, path: Path, *, fmt: str = "svg", preview: bool = False) -> None:
        if fmt == "figure":
            content = self.figure()
        else:
            content = self.svg(preview=preview)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content + "\n")

    def validate(self) -> None:
        ET.fromstring(self.svg())


# --------------------------------------------------------------------------- #
# Builders                                                                    #
# --------------------------------------------------------------------------- #


def build_graph(spec: dict[str, Any]) -> Diagram:
    diagram = Diagram(
        spec["id"],
        spec.get("title", spec["id"]),
        spec["width"],
        spec["height"],
    )
    for node in spec.get("nodes", []):
        diagram.box(
            node["x"],
            node["y"],
            node["w"],
            node["h"],
            node.get("label"),
            cls=node.get("class", "state"),
            box_cls=node.get("box", "box"),
            rx=node.get("rx", 10),
        )
    for edge in spec.get("edges", []):
        diagram.edge(edge["points"], arrow=edge.get("arrow", False))
    for label in spec.get("labels", []):
        diagram.text(
            label["x"],
            label["y"],
            label["text"],
            cls=label.get("class", "event"),
            anchor=label.get("anchor", "middle"),
        )
    return diagram


def _subtree_width(
    root: dict[str, Any], child_w: float, gap: float, root_w: float
) -> float:
    children = root.get("children") or []
    if not children:
        return root_w
    return len(children) * child_w + (len(children) - 1) * gap


def build_hierarchy(spec: dict[str, Any]) -> Diagram:
    padding = spec.get("padding", 20)
    root_h = spec.get("root_height", 48)
    child_h = spec.get("child_height", 48)
    child_w = spec.get("child_width", 110)
    gap = spec.get("gap", 20)
    root_gap = spec.get("root_gap", 60)
    root_y = padding
    bar_y = root_y + root_h + 32
    child_y = root_y + root_h + 72

    roots = spec.get("roots", [])
    positions: list[tuple[dict[str, Any], float, float]] = []
    cursor = padding
    max_bottom = root_y + root_h
    for root in roots:
        label = str(root.get("label", ""))
        root_w = root.get("width", max(140, len(label) * 9 + 50))
        span = _subtree_width(root, child_w, gap, root_w)
        center = cursor + span / 2
        positions.append((root, center, root_w))
        if root.get("children"):
            max_bottom = max(max_bottom, child_y + child_h)
        cursor += span + root_gap

    width = spec.get("width", cursor - root_gap + padding)
    height = spec.get("height", max_bottom + padding)
    diagram = Diagram(spec["id"], spec.get("title", spec["id"]), width, height)

    for root, center, root_w in positions:
        diagram.box(center - root_w / 2, root_y, root_w, root_h, root.get("label"))
        children = root.get("children") or []
        if not children:
            continue
        child_centers = [
            center - (len(children) - 1) * (child_w + gap) / 2 + i * (child_w + gap)
            for i in range(len(children))
        ]
        diagram.edge([(center, root_y + root_h), (center, bar_y)])
        if len(child_centers) > 1:
            diagram.edge([(child_centers[0], bar_y), (child_centers[-1], bar_y)])
        for child_center, child in zip(child_centers, children):
            diagram.box(child_center - child_w / 2, child_y, child_w, child_h, child)
            diagram.edge(
                [(child_center, bar_y), (child_center, child_y - 4)],
                arrow=True,
            )
    return diagram


def build_pipeline(spec: dict[str, Any]) -> Diagram:
    padding = spec.get("padding", 20)
    box_w = spec.get("box_width", 720)
    box_h = spec.get("box_height", 52)
    stage_gap = spec.get("gap", 40)
    output_gap = spec.get("output_gap", 60)
    output_h = spec.get("output_height", 46)
    offsets = {
        "source_end": -60,
        "arrow_start": -40,
        "arrow_end": 36,
        "result_start": 60,
    }
    offsets.update(spec.get("offsets", {}))

    x = padding
    center = x + box_w / 2
    y = padding
    stages = spec.get("stages", [])
    last_bottom = y

    # Height is provisional; output boxes extend it.
    diagram = Diagram(spec["id"], spec.get("title", spec["id"]), 0, 0)
    diagram.width = spec.get("width", box_w + 2 * padding)

    for stage in stages:
        diagram.box(x, y, box_w, box_h)
        cy = y + box_h / 2
        if stage.get("label"):
            diagram.text(center, cy, stage["label"], cls="state", anchor="middle")
        else:
            source = stage.get("source", "")
            result = stage.get("result", "")
            if not source or not result:
                raise ValueError(
                    f"pipeline stage needs label or source+result: {stage!r}"
                )
            diagram.text(
                center + offsets["source_end"], cy, source, cls="code", anchor="end"
            )
            diagram.edge(
                [
                    (center + offsets["arrow_start"], cy),
                    (center + offsets["arrow_end"], cy),
                ],
                arrow=True,
            )
            diagram.text(center + offsets["result_start"], cy, result, cls="accent")
            if stage.get("note"):
                mid = (offsets["arrow_start"] + offsets["arrow_end"]) / 2
                diagram.text(
                    center + mid, cy - 17, stage["note"], cls="note", anchor="middle"
                )
        last_bottom = y + box_h
        y += box_h + stage_gap

    outputs = spec.get("outputs") or []
    if outputs:
        branch_y = last_bottom + 40
        diagram.edge([(x + box_w / 2, last_bottom), (x + box_w / 2, branch_y)])
        # Fixed output widths keep the two branches visually balanced.
        out_w = spec.get("output_width", 300)
        total = len(outputs) * out_w + (len(outputs) - 1) * output_gap
        start = x + (box_w - total) / 2
        centers = [
            start + out_w / 2 + i * (out_w + output_gap) for i in range(len(outputs))
        ]
        if len(centers) > 1:
            diagram.edge([(centers[0], branch_y), (centers[-1], branch_y)])
        for cx, label in zip(centers, outputs):
            diagram.edge([(cx, branch_y), (cx, branch_y + 26)], arrow=True)
            diagram.box(
                cx - out_w / 2, branch_y + 30, out_w, output_h, label, cls="small"
            )
        last_bottom = branch_y + 30 + output_h

    diagram.height = spec.get("height", last_bottom + padding)
    return diagram


BUILDERS = {
    "graph": build_graph,
    "hierarchy": build_hierarchy,
    "pipeline": build_pipeline,
}


def build(spec: dict[str, Any]) -> Diagram:
    kind = spec.get("kind", "graph")
    try:
        diagram = BUILDERS[kind](spec)
    except KeyError:
        raise SystemExit(
            f"unknown spec kind {kind!r}; expected one of {sorted(BUILDERS)}"
        )
    diagram.validate()
    return diagram


# --------------------------------------------------------------------------- #
# Markdown replacement                                                        #
# --------------------------------------------------------------------------- #

FENCE_RE = re.compile(r"```text\n(?P<body>.*?)\n```", re.DOTALL)


def replace_in_markdown(
    md_path: Path,
    figure_markup: str,
    *,
    id_: str | None = None,
    anchor: str | None = None,
) -> None:
    text = md_path.read_text()
    if id_:
        pattern = re.compile(
            r'<figure style="margin:1\.5rem 0">\s*<svg[^>]*\bid="'
            + re.escape(id_)
            + r'"[^>]*>[\s\S]*?</svg>\s*</figure>'
        )
        matches = list(pattern.finditer(text))
        if len(matches) != 1:
            raise SystemExit(
                f"{md_path}: expected 1 figure with id {id_!r}, found {len(matches)}"
            )
        new_text = text[: matches[0].start()] + figure_markup + text[matches[0].end() :]
    elif anchor:
        matches = [m for m in FENCE_RE.finditer(text) if anchor in m.group("body")]
        if len(matches) != 1:
            raise SystemExit(
                f"{md_path}: expected 1 ```text block containing {anchor!r}, found {len(matches)}"
            )
        new_text = text[: matches[0].start()] + figure_markup + text[matches[0].end() :]
    else:
        raise SystemExit("replace needs --id or --anchor")
    md_path.write_text(new_text)


# --------------------------------------------------------------------------- #
# Preview                                                                     #
# --------------------------------------------------------------------------- #


def preview(svg_path: Path, out_path: Path, size: int = 1400) -> None:
    qlmanage = shutil.which("qlmanage")
    if not qlmanage:
        raise SystemExit(
            "preview needs macOS `qlmanage`; open the SVG in a browser instead"
        )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [qlmanage, "-t", "-s", str(size), "-o", str(out_path.parent), str(svg_path)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    produced = out_path.parent / f"{svg_path.name}.png"
    if produced.exists() and produced != out_path:
        produced.replace(out_path)
    if not out_path.exists():
        raise SystemExit(f"qlmanage did not produce {out_path}")


# --------------------------------------------------------------------------- #
# CLI                                                                         #
# --------------------------------------------------------------------------- #


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    sub = parser.add_subparsers(dest="command", required=True)

    build_p = sub.add_parser("build", help="build an SVG/figure from a JSON spec")
    build_p.add_argument("spec", type=Path)
    build_p.add_argument("--out", type=Path, required=True)
    build_p.add_argument("--format", choices=["svg", "figure"], default="svg")
    build_p.add_argument(
        "--preview", action="store_true", help="add a dark background for thumbnails"
    )

    replace_p = sub.add_parser(
        "replace", help="replace a figure or ```text fence in markdown"
    )
    replace_p.add_argument("md", type=Path)
    replace_p.add_argument("--figure", type=Path, required=True)
    replace_p.add_argument("--id", dest="id_")
    replace_p.add_argument("--anchor")

    preview_p = sub.add_parser("preview", help="render a PNG thumbnail (macOS)")
    preview_p.add_argument("svg", type=Path)
    preview_p.add_argument("--out", type=Path, required=True)
    preview_p.add_argument("--size", type=int, default=1400)

    args = parser.parse_args(argv)

    if args.command == "build":
        spec = json.loads(args.spec.read_text())
        diagram = build(spec)
        diagram.write(args.out, fmt=args.format, preview=args.preview)
        print(
            f"wrote {args.out} ({spec.get('kind', 'graph')}, {len(diagram.elements)} elements)"
        )
        return 0

    if args.command == "replace":
        replace_in_markdown(
            args.md,
            args.figure.read_text().strip(),
            id_=args.id_,
            anchor=args.anchor,
        )
        print(f"replaced diagram in {args.md}")
        return 0

    if args.command == "preview":
        preview(args.svg, args.out, args.size)
        print(f"wrote {args.out}")
        return 0

    return 1


if __name__ == "__main__":
    sys.exit(main())
