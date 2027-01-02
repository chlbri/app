import re
from pathlib import Path

root = Path(__file__).resolve().parents[3]
config = root / "vite.config.ts"
match = (
    re.search(r"printWidth:\s*(\d+)", config.read_text()) if config.exists() else None
)
print_width = int(match.group(1)) if match else 85

indent = "    "  # 4 spaces — adjust to the nesting level
tests = [
    "test('#01 => ...', () => expect(...).toBe(...));",
    # add one entry per test, written as a single-line string
]
for t in tests:
    n = len(indent + t)
    mark = "SINGLE" if n <= print_width else "MULTI"
    print(f"{n:3d} [{mark}]: {t[:70]}")
