#!/usr/bin/env bash
# sync-homepage.sh
# Syncs the "homepage" field of every exported package from homepage.json.
# Run from anywhere: bash <skill-dir>/scripts/sync-homepage.sh
# Optional: PACKAGES_JSON=/path/to/packages.json to use another registry.
# Formatting and key order of each package.json are preserved.

set -euo pipefail

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
SKILL_DIR=$(cd "$SCRIPT_DIR/.." && pwd)

if git -C "$SKILL_DIR" rev-parse --show-toplevel >/dev/null 2>&1; then
  ROOT=$(git -C "$SKILL_DIR" rev-parse --show-toplevel)
else
  ROOT=$(cd "$SKILL_DIR/../../../.." && pwd)
fi

REGISTRY=${PACKAGES_JSON:-"$SKILL_DIR/../bump-versions/packages.json"}

python3 - "$ROOT" "$SKILL_DIR" "$REGISTRY" <<'PY'
import json
import os
import re
import sys

root = sys.argv[1]
skill_dir = sys.argv[2]
registry_path = sys.argv[3]
if not os.path.isabs(registry_path):
    registry_path = os.path.join(root, registry_path)

if not os.path.exists(registry_path):
    raise SystemExit(
        f"No exported-package registry found at {registry_path}. "
        "Set PACKAGES_JSON to a packages.json listing the package directories."
    )

with open(f"{skill_dir}/homepage.json", encoding="utf-8") as f:
    homepage = json.load(f)["homepage"]

with open(registry_path, encoding="utf-8") as f:
    data = json.load(f)
packages = data["packages"] if isinstance(data, dict) else data

PATTERN = re.compile(r'("homepage"\s*:\s*)"(?:[^"\\]|\\.)*"')

for entry in packages:
    package_dir = entry if isinstance(entry, str) else entry["dir"]
    path = os.path.join(root, package_dir, "package.json")

    with open(path, encoding="utf-8") as f:
        text = f.read()

    if json.loads(text).get("homepage") == homepage:
        continue

    replacement = json.dumps(homepage)

    if PATTERN.search(text):
        text = PATTERN.sub(lambda m: m.group(1) + replacement, text, count=1)
    else:
        anchor = re.search(r'^(\s*)"license"\s*:', text, re.M)
        if anchor is None:
            raise SystemExit(f"Cannot find an insertion point in {path}")

        indent = anchor.group(1)
        line = f'{indent}"homepage": {replacement},\n'
        text = text[: anchor.start()] + line + text[anchor.start():]

    with open(path, "w", encoding="utf-8") as f:
        f.write(text)

    print(f"updated {package_dir}/package.json")
PY
