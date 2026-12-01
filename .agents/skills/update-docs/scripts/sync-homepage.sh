#!/usr/bin/env bash
# sync-homepage.sh
# Syncs the "homepage" field of every exported package from homepage.json.
# Run from the repository root: bash .agents/skills/update-docs/scripts/sync-homepage.sh
# Formatting and key order of each package.json are preserved.

set -euo pipefail

ROOT=$(cd "$(dirname "$0")/../../../.." && pwd)

python3 - "$ROOT" <<'PY'
import json
import re
import sys

root = sys.argv[1]

with open(f"{root}/.agents/skills/update-docs/homepage.json", encoding="utf-8") as f:
    homepage = json.load(f)["homepage"]

with open(f"{root}/.agents/skills/bump-versions/packages.json", encoding="utf-8") as f:
    packages = json.load(f)["packages"]

PATTERN = re.compile(r'("homepage"\s*:\s*)"(?:[^"\\]|\\.)*"')

for package_dir in packages:
    path = f"{root}/{package_dir}/package.json"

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
