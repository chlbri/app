---
name: create-markdown-article
description:
  Create a new markdown article for a content-collections docs site, in the guide
  section or the Q&A section, with matching localized files. Use when adding a
  documentation page, FAQ entry, concept chapter, flow, helper reference or machine
  walkthrough under the docs site's markdown root, including its frontmatter, links,
  navigation metadata, translations and validation.
---

# Create a Markdown article

This skill reproduces the article workflow for a docs site whose markdown is compiled
by content-collections: one reference-language source, translations, frontmatter
validated by the collection schema, and no renderer changes.

## Repository discovery

Before applying the workflow, locate the equivalents in the current repository:

- **Docs site root** (`<docs-site>`) — the app that owns the docs routes.
- **Markdown content root** (`<markdown-root>`) — where the source articles live (a
  `markdown/` folder or equivalent inside the docs site).
- **Content-collections config** — the file that declares the collections, their
  include globs and their frontmatter schemas (for example `content-collections.ts`).
- **Locale configuration** (`<locale-config>`) — where the supported locales and
  their filename suffixes are defined.
- **Content lookup helpers** — the modules that read localized entries and implement
  English fallback, navigation grouping and reading order.
- **Route paths** — the URL base used by each section (for example `/docs` and
  `/q-a`).
- **Machine catalog** — the module listing machines, if the project has machine
  walkthroughs.
- **Validation commands** — the project's content generation, format/lint/typecheck
  and test commands, plus its package manager.

Use the names you discover in place of the placeholders below.

## When to use

Use this skill when the user asks to:

- add a page to the docs guide (concepts, flows, helpers, machine walkthroughs);
- add a document to the Q&A / FAQ section;
- translate an existing article into another locale;
- fix or scaffold frontmatter under `<markdown-root>`.

Do not use it for UI copy / localization strings or `.mdx` files.

## Non-negotiable rules

1. **One file per configured locale.** The default in this docs site is three locales
   — a reference `.en.md`, a French `.fr-FR.md` and a Spanish `.es-ES.md` — but the
   exact locale set and suffixes are discovered from `<locale-config>` and the
   content-collections includes. Present `en` / `fr-FR` / `es-ES` as the example
   default, not a hard requirement.
2. **Same base path for all locales.** Only the locale suffix changes. Never add the
   locale to a directory name.
3. **The reference language is the source of truth.** Translate from the reference
   `.en.md` (or the project's configured base locale), never from a translation, and
   never edit the source while producing a translation.
4. **No registry edit.** content-collections discovers files from the include globs
   in the collection config. Creating the files is enough.
5. **Use `basePath`, not `_meta.path`, in site code.** A localized `_meta.path` ends
   in the locale suffix; the transform adds `basePath` and `locale`.
6. **Reference-language fallback is automatic.** The renderers fall back to the
   source language when a translation is missing, but a new article must still ship
   with all configured locale files.

## Step 1 — Choose the section

The sections and routes below are illustrative of the common layout; confirm the real
directories, URL bases and collection names in the content-collections config.

| Section             | Source directory                              | URL                     | Collection  |
| ------------------- | --------------------------------------------- | ----------------------- | ----------- |
| Q&A                 | `<markdown-root>/*.en.md` (top level only)    | `/q-a/<slug>`           | `docs`      |
| Docs guide          | `<markdown-root>/guide/**/*.en.md`            | `/docs/<basePath>`      | `guideDocs` |
| Machine walkthrough | `<markdown-root>/guide/machines/<slug>.en.md` | `/docs/machines/<slug>` | `guideDocs` |

- Q&A files are **not recursive**: a nested file under the markdown root is ignored.
  Use the guide tree for nested pages.
- `guide/index.en.md` maps to `/docs`.
- `guide/machines/index.en.md` maps to `/docs/machines`.
- A machine walkthrough requires an existing machine in `<machine-catalog>` with the
  same slug.

Ask the user for the section, title, slug and — for a guide page — the group and
desired position, unless they are already specified.

## Step 2 — Write the source article

Start from the matching template in this skill:

- `templates/q-a.en.md` for a Q&A page;
- `templates/guide.en.md` for a guide chapter;
- `templates/machine.en.md` for a machine walkthrough.

Discover the exact frontmatter fields from the collection schema before writing. The
shapes below are the common defaults.

### Q&A frontmatter (`docs` collection)

```yaml
---
title: 'A short page title'
summary: 'One or two sentences used on cards, in metadata and in the page header.'
kind: qa
level: beginner
tags:
  - faq
  - support
date: '2025-12-09'
author: author-name
order: 0
---
```

- `kind`: `qa` | `guide` | `example` (default `guide`).
- `level`: `beginner` | `intermediate` | `advanced`.
- `order`: ascending grid order; ties are sorted by reference-language title.
- `date`: quoted ISO date. `author` defaults to a configured author or the value set
  here.
- Body starts with `# <Title>`. The collection strips this first `<h1>` because the
  route renders the frontmatter `title` as the page heading.
- Cross-document links use the markdown file name **without locale suffix**:
  `[glossary](./glossary.md)`. The collection rewrites it to `/q-a/glossary`. Only
  relative `./<name>.md` links are rewritten.

### Guide frontmatter (`guideDocs` collection)

```yaml
---
title: 'A short page title'
summary: 'One or two sentences used in navigation and in the page header.'
group: concepts
order: 10
tags:
  - states
---
```

- `group` is required; use one of the groups the project defines for this collection
  (commonly `start`, `concepts`, `action-helpers`, `guard-helpers`, `flows`,
  `machines`).
- `order` orders pages inside the group.
- Body starts at `##`; do **not** add an `<h1>` (the route renders the frontmatter
  title). Every guide page needs at least one `##` or `###`, because the outline and
  tests expect headings.
- Link to other pages with absolute site paths (for example `/docs/states`,
  `/docs/machines/<slug>`). Relative `.md` links are not rewritten in the guide
  collection.
- Optional `machine: <slug>` adds the live machine banner. It must match an entry in
  `<machine-catalog>`.
- Optional `install` (array of package names) and `installDev` (boolean) render the
  install tabs.

### Machine walkthrough

Use `group: machines`, the machine slug in `machine`, and the file
`<markdown-root>/guide/machines/<slug>.en.md`. Keep the frontmatter `title` identical
to the machine title in the catalog: the guide tests assert it.

## Step 3 — Create the translations

Create the translation files (for example `<base>.fr-FR.md` and `<base>.es-ES.md`)
next to the source. Follow the rules below, or invoke the `translate` skill for the
prose work.

### Translate

- `title`, `summary`, paragraphs, headings, list items, table cells, blockquote text,
  image alt text and human-readable SVG `<title>` / `<text>` labels.
- Natural-language `tags` when they are descriptive categories. Keep product, API and
  taxonomy identifiers unchanged. When in doubt, match the sibling pages of the same
  guide group.

### Never translate or alter

- Frontmatter keys and fixed values: `group`, `order`, `machine`, `install`,
  `installDev`, `kind`, `level`, `date`, `author`, `views`.
- Fenced or inline code, identifiers, package names, API names.
- URLs, link targets, file paths, HTML/SVG tag names and attributes, SVG ids,
  classes, CSS and coordinates.

### Preserve the structure

- Same heading levels and order, same code fences and fence languages, same table
  shape, same list items and same sections.
- Keep cross-document link targets byte-identical (no locale suffix in `./other.md`
  or `/docs/other`).
- For same-document `#anchor` links (tables of contents, "jump to" lists), update the
  fragment to the GitHub-style slug of the translated heading: lowercase, spaces to
  hyphens, punctuation removed, accented letters kept. For a cross-page anchor, keep
  the path and translate the fragment to the slug of the translated target heading.

### Tone

- French: idiomatic technical French, use “vous”, curly apostrophes in prose.
- Spanish: neutral technical Spanish.
- Keep YAML valid. Inside a single-quoted YAML scalar, double apostrophes, or use a
  double-quoted scalar. The formatter may normalize the quoting; re-check the values
  afterward.

## Step 4 — Check the wiring

Normally no site code changes are needed. Confirm against the collection includes and
helpers discovered earlier:

- the file lives in the directory covered by the matching include glob (`*.` +
  locale + `.md` for Q&A, `**/*.` + locale + `.md` for the guide);
- a new guide page appears in the navigation automatically through the group helper;
- a new Q&A page appears in the grid automatically through the locale content helper;
- the locale switcher is global — there is nothing to wire per page.

Only touch site code when:

- adding a new locale to `<locale-config>` and to the includes in the
  content-collections config;
- adding a frontmatter field (update the schema in the collection config and the
  relevant content helper);
- adding a new machine walkthrough (add the machine metadata in `<machine-catalog>`
  if it is not already there);
- changing how localized entries are resolved.

Never compare `entry._meta.path` to a route slug. Use `entry.basePath`.

## Step 5 — Validate

Run the project's commands — content generation, format/lint/typecheck, and tests.
Use the exact commands the repository defines (content generation, `check`/`lint`,
`test`), rather than assuming a specific package manager or script name.

- Content generation must compile all collections without schema errors.
- The formatter/linter/typecheck step may rewrite YAML quoting. Re-open the
  frontmatter and confirm the fixed values survived.
- The test step runs whatever the project's test suite covers (for example guide
  walkthroughs, outlines and helper reading order).
- If a test runner fails at startup with a build/framework error (not a content
  schema error), that is a toolchain issue, not a content failure. Report it, and
  still validate the content with the content generation and check commands.
- Verify locale parity: the counts of `*.<locale>.md` for each configured locale must
  be equal under `<markdown-root>`:

  ```bash
  find markdown -name '*.en.md' | wc -l
  find markdown -name '*.fr-FR.md' | wc -l
  find markdown -name '*.es-ES.md' | wc -l
  ```

  Then confirm each new base path exists with all configured suffixes.

- For a visual check, run the project's dev server, open the guide or Q&A URL, switch
  language with the header selector and verify that the article, title, summary and
  outline all change.

## Definition of done

- [ ] One file per configured locale exists in the right directory with the same base
      path.
- [ ] Frontmatter matches the collection schema, with the required group/kind.
- [ ] The source body follows the section convention (Q&A starts with `#`, guide
      starts at `##`).
- [ ] Translations preserve structure, code, links and fixed frontmatter values.
- [ ] Same-page anchors point to translated heading slugs; cross-page paths are
      unchanged.
- [ ] Content generation, check and tests pass (or the test startup toolchain error
      is reported).
- [ ] The page is reachable and switches language without a reload.
- [ ] Machine walkthroughs use an existing slug and a matching title.

## Common pitfalls

- A plain `<slug>.md` file is **ignored** by the collections. Always use a locale
  suffix.
- The suffix matches the configured locales (for example `.fr-FR.md` / `.es-ES.md`,
  not `.fr.md` / `.es.md`).
- Do not put the locale in a directory (`guide/fr-FR/states.md`): the base path must
  stay identical across locales.
- In Q&A links, never write `./glossary.en.md`. Write `./glossary.md`; the collection
  rewrites the target and the locale is selected at render time.
- In the guide collection, relative `./other.md` links are not rewritten. Use the
  absolute route path.
- Do not add an `h1` to a guide page, and do not ship a guide page with no `##`/`###`
  headings: the outline and guide tests depend on them.
- A machine walkthrough with a slug missing from the catalog, or a title that differs
  from the machine title, fails the guide tests.
- Translating identifiers, code, link targets or frontmatter keys is a bug, not a
  translation.
- YAML single-quoted strings cannot contain a raw apostrophe: double it (`'l''état'`)
  or use a double-quoted scalar.

## Reference files

- `templates/q-a.en.md`
- `templates/guide.en.md`
- `templates/machine.en.md`
- The project's content-collections config — collection schemas and includes.
- The project's locale config — locale suffixes and path parsing.
- The project's Q&A and guide content helpers — lookup, fallback, groups and reading
  order.
