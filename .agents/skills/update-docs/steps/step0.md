# Step 0 — Homepage Sync

Keep the `homepage` field of every exported package aligned with the shared
documentation site.

## When this step runs

Run this step when at least one of these is true:

- `.agents/skills/update-docs/homepage.json` changed since the last processed state.
  Check with:
  `git --no-pager diff --name-only HEAD -- .agents/skills/update-docs/homepage.json`
- The `homepage` value of `homepage.json` differs from the `homepage` field of any
  exported package. The helper script below reports and fixes this case, including
  changes that were already committed to `homepage.json`.

Otherwise, continue directly to [`step1.md`](step1.md).

## Source of truth

- URL: the `homepage` field of `homepage.json` (next to this skill's `SKILL.md`)
- Exported packages: the `packages` array of the configured registry (default: the
  sibling `../bump-versions/packages.json` when present; otherwise ask the user or
  detect the exported packages)

## Action

For every exported package:

- Set `homepage` in `<package>/package.json` to the URL from `homepage.json`
- Add the property when it is missing (for example `<package-dir>`)
- Keep the existing key order and formatting

Run the helper from the repository root:

```bash
bash <skill-dir>/scripts/sync-homepage.sh
```

Set `PACKAGES_JSON=/path/to/packages.json` to point the helper at a different
registry file.

This global edit is the only allowed write outside `${PACKAGE_DIR}`.

Continue → [`step1.md`](step1.md)
