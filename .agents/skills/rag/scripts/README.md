# RAG helper scripts

Dependency-free Node scripts (Node built-ins only) used by the `rag` skill.

| Script         | Purpose                                                                                                                 |
| -------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `scan.mjs`     | Scan the repo into a JSON or Markdown inventory (workspace members, deps, catalog, dot-folders, placeholders, warnings) |
| `scaffold.mjs` | Create the `rag/` folder with the six required template files                                                           |
| `validate.mjs` | Validate `rag/` docs: required files, relative links, balanced fences, leftover TODOs                                   |

## Usage

Run from the repository root (default `--root` is the repo root detected from the
script location):

```bash
node .agents/skills/rag/scripts/scan.mjs                       # JSON to stdout
node .agents/skills/rag/scripts/scan.mjs --md                  # Markdown summary
node .agents/skills/rag/scripts/scan.mjs --out /tmp/inv.json   # write to file
node .agents/skills/rag/scripts/scaffold.mjs                   # keep existing files
node .agents/skills/rag/scripts/scaffold.mjs --force           # overwrite templates
node .agents/skills/rag/scripts/validate.mjs                   # exit 1 on errors
```

All scripts accept `--root <dir>` to target another directory.
