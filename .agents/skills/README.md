# Project Skills

Local skills live in `.agents/skills/<name>/SKILL.md`. Each folder name must match
the `name` field of its frontmatter.

The skills are written to be portable across repositories: they discover the project
layout, package manager and toolchain instead of assuming a specific one.

## Local skills

| Skill                     | Purpose                                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------------------- |
| `analyze-tests`           | Measure inline length of `test()` candidates to choose single-line vs multi-line formatting    |
| `bump-versions`           | Bump the repository's main packages together (patch, minor, major, pre-release, channels)      |
| `check-spacing`           | Detect blank-line spacing violations between consecutive `test()` calls                        |
| `create-machine`          | Create a state machine example and its dedicated documentation page in a docs site             |
| `create-markdown-article` | Create a localized markdown article with frontmatter, translations and validation              |
| `create-plan`             | Write the plan to implement as the only new file in `.agents/plans/`                           |
| `i18n`                    | Create, extend and wire `@bemedev/i18n` translations for `.tsx` pages                          |
| `implement`               | Execute a plan from `.agents/plans/` and keep the plan file in sync                            |
| `jsdoc`                   | Enforce comprehensive JSDoc documentation standards in TypeScript files                        |
| `modern-web-guidance`     | Search modern web development best practices (synced from `modern-web-guidance`)               |
| `no-touch`                | Enforce a read-only, no-modification policy on all workspace code and configuration files      |
| `organize-tests`          | Apply and enforce the bundled test-organization conventions on `*.test.ts` files               |
| `rag`                     | Generate a Markdown knowledge base documenting the repository structure in `rag/`              |
| `report`                  | Audit the repository (or a scope) and write a structured review report into `.agents/reports/` |
| `statechart-svg`          | Build inline SVG statechart, hierarchy, flow and pipeline diagrams for markdown                |
| `test-libs`               | Test every exported library in an isolated temporary project outside the repo                  |
| `translate`               | Translate text file content to a target language while preserving code and formatting          |
| `update-docs`             | Update `CHANGELOG.md` and `README.md` after a version bump and sync `homepage` fields          |
| `vitest-coverage`         | Find uncovered Vitest lines and branches, test reachable branches, and reach 100% coverage     |

## Symlinked skills

This skill is symlinked into `node_modules` by pnpm:

- `devtools-vite-plugin` →
  `node_modules/@tanstack/devtools-vite/skills/devtools-vite-plugin`

Do not edit it directly; update the `@tanstack/*` package instead.
