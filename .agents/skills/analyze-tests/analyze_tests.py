import json
import re
from pathlib import Path

DEFAULT_PRINT_WIDTH = 85
INDENT = "    "  # 4 spaces — adjust to the nesting level


def _parse_json_loose(text: str):
    """Parse JSON or JSONC (strip // and /* */ comments and trailing commas)."""
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    text = re.sub(r"(^|\s)//.*$", "", text, flags=re.M)
    text = re.sub(r",(\s*[}\]])", r"\1", text)
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return None


def _width_from_vite_config(path: Path):
    try:
        text = path.read_text(encoding="utf-8")
    except OSError:
        return None
    # Look for fmt: { ... printWidth: N ... }
    fmt = re.search(r"fmt\s*:\s*\{[^}]*?printWidth\s*:\s*(\d+)", text, flags=re.S)
    if fmt:
        return int(fmt.group(1))
    return None


def _width_from_prettier(path: Path):
    try:
        text = path.read_text(encoding="utf-8")
    except OSError:
        return None
    # JSON/YAML-style ".prettierrc" or JS "prettier.config.*"
    m = re.search(r"""printWidth["']?\s*[:=]\s*(\d+)""", text)
    if m:
        return int(m.group(1))
    # JSON parse fallback (e.g. nested config)
    data = _parse_json_loose(text)
    if isinstance(data, dict) and isinstance(data.get("printWidth"), int):
        return data["printWidth"]
    return None


def _width_from_biome(path: Path):
    try:
        text = path.read_text(encoding="utf-8")
    except OSError:
        return None
    data = _parse_json_loose(text)
    if isinstance(data, dict):
        fmt = data.get("formatter")
        if isinstance(fmt, dict) and isinstance(fmt.get("lineWidth"), int):
            return fmt["lineWidth"]
    m = re.search(r'lineWidth["\']?\s*[:=]\s*(\d+)', text)
    if m:
        return int(m.group(1))
    return None


def _candidate_config_dirs(start: Path):
    """Yield start and each ancestor directory up to the filesystem root."""
    current = start
    seen = set()
    while current not in seen:
        seen.add(current)
        yield current
        if current.parent == current:
            break
        current = current.parent


def detect_print_width(start: Path) -> int:
    """Detect the formatter's configured print width from common config files.

    Searches upward from ``start`` for a config declaring a print width, in this
    order: ``vite.config.ts`` (``fmt.printWidth``), Prettier configs
    (``.prettierrc*`` / ``prettier.config.*``), then Biome configs
    (``biome.json`` / ``biome.jsonc``). Falls back to ``DEFAULT_PRINT_WIDTH``.
    """
    script_dir = Path(__file__).resolve().parent
    roots = [start, script_dir.parent]

    for root in roots:
        for directory in _candidate_config_dirs(root):
            for name in ("vite.config.ts", "vite.config.mts", "vite.config.js"):
                width = _width_from_vite_config(directory / name)
                if width:
                    return width
            for pattern in (
                ".prettierrc",
                ".prettierrc.json",
                ".prettierrc.json5",
                ".prettierrc.yml",
                ".prettierrc.yaml",
                ".prettierrc.js",
                ".prettierrc.cjs",
                ".prettierrc.mjs",
                "prettier.config.js",
                "prettier.config.cjs",
                "prettier.config.mjs",
                "prettier.config.ts",
                "biome.json",
                "biome.jsonc",
            ):
                path = directory / pattern
                if not path.exists():
                    continue
                if "biome" in pattern:
                    width = _width_from_biome(path)
                else:
                    width = _width_from_prettier(path)
                if width:
                    return width
    return DEFAULT_PRINT_WIDTH


def main() -> None:
    print_width = detect_print_width(Path.cwd().resolve())

    indent = INDENT
    tests = [
        "test('#01 => ...', () => expect(...).toBe(...));",
        # add one entry per test, written as a single-line string
    ]
    for t in tests:
        n = len(indent + t)
        mark = "SINGLE" if n <= print_width else "MULTI"
        print(f"{n:3d} [{mark}]: {t[:70]}")


if __name__ == "__main__":
    main()
