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

- URL: the `homepage` field of `.agents/skills/update-docs/homepage.json`
- Exported packages: the `packages` array of
  `.agents/skills/bump-versions/packages.json`

## Action

For every exported package:

- Set `homepage` in `<package>/package.json` to the URL from `homepage.json`
- Add the property when it is missing (for example `packages/cli`)
- Keep the existing key order and formatting

Run the helper from the repository root:

```bash
bash .agents/skills/update-docs/scripts/sync-homepage.sh
```

This global edit is the only allowed write outside `${PACKAGE_DIR}`.

Continue → [`step1.md`](step1.md)
