---
name: create-markdown-article
description:
  Create a new markdown article for the docs/tan-react site, in the /docs guide or
  the /q-a section, with matching English (en), French (fr-FR) and Spanish (es-ES)
  files. Use when adding a documentation page, FAQ entry, concept chapter, flow,
  helper reference or machine walkthrough under docs/tan-react/markdown, including
  its frontmatter, links, navigation metadata, translations and validation.
---

# Create a Markdown article for docs/tan-react

This skill reproduces the article workflow of `app/docs/tan-react`: one English
source, two translations, content-collections frontmatter, and no renderer changes.

## When to use

Use this skill when the user asks to:

- add a page to `/docs` (concepts, flows, helpers, machine walkthroughs);
- add a document to `/q-a`;
- translate an existing article into French or Spanish;
- fix or scaffold frontmatter for `docs/tan-react/markdown`.

Do not use it for UI copy (`@bemedev/i18n` machines) or `.mdx` files.

## Non-negotiable rules

1. **Three locales per article.** Every article exists as:
   - `<base>.en.md` — English reference;
   - `<base>.fr-FR.md` — French;
   - `<base>.es-ES.md` — Spanish.
2. **Same base path for all three.** Only the locale suffix changes. Never add the
   locale to a directory name.
3. **English is the source of truth.** Translate from `.en.md`, never from a
   translation, and never edit an `.en.md` while producing a translation.
4. **No registry edit.** content-collections discovers files from the include globs
   in `docs/tan-react/content-collections.ts`. Creating the files is enough.
5. **Use `basePath`, not `_meta.path`, in site code.** `_meta.path` now ends in `.en`
   / `.fr-FR` / `.es-ES`; the transform adds `basePath` and `locale`.
6. **English fallback is automatic.** The renderers fall back to English when a
   translation is missing, but a new article must still ship with all three files.

## Step 1 — Choose the section

| Section             | Source directory                          | URL                        | Collection  |
| ------------------- | ----------------------------------------- | -------------------------- | ----------- |
| Q&A                 | `markdown/*.en.md` (top level only)       | `/q-a/<slug>`              | `docs`      |
| Docs guide          | `markdown/guide/**/*.en.md`               | `/docs/<basePath>`         | `guideDocs` |
| Machine walkthrough | `markdown/guide/machines/<machine>.en.md` | `/docs/machines/<machine>` | `guideDocs` |

- Q&A files are **not recursive**: a nested file under `markdown/` is ignored. Use
  the guide tree for nested pages.
- `markdown/guide/index.en.md` maps to `/docs`.
- `markdown/guide/machines/index.en.md` maps to `/docs/machines`.
- A machine walkthrough requires an existing machine in
  `docs/tan-react/src/routes/machines/-data.ts` (`MACHINES`), with the same slug.

Ask the user for the section, title, slug and — for a guide page — the group and
desired position, unless they are already specified.

## Step 2 — Write the English source

Start from the matching template in this skill:

- `templates/q-a.en.md` for a Q&A page;
- `templates/guide.en.md` for a guide chapter;
- `templates/machine.en.md` for a machine walkthrough.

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
author: chlbri
order: 0
---
```

- `kind`: `qa` | `guide` | `example` (default `guide`).
- `level`: `beginner` | `intermediate` | `advanced`.
- `order`: ascending grid order; ties are sorted by English title.
- `date`: quoted ISO date. `author` defaults to `chlbri`.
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

- `group` is required: `start` | `concepts` | `action-helpers` | `guard-helpers` |
  `flows` | `machines`.
- `order` orders pages inside the group.
- Body starts at `##`; do **not** add an `<h1>` (the route renders the frontmatter
  title). Every guide page needs at least one `##` or `###`, because the outline and
  tests expect headings.
- Link to other pages with absolute site paths: `/docs/states`, `/docs/machines/atm`.
  Relative `.md` links are not rewritten in the guide collection.
- Optional `machine: <slug>` adds the live machine banner. It must match an entry in
  `MACHINES`.
- Optional `install` (array of package names) and `installDev` (boolean) render the
  install tabs.

### Machine walkthrough

Use `group: machines`, the machine slug in `machine`, and the file
`markdown/guide/machines/<slug>.en.md`. Keep the frontmatter `title` identical to the
machine title in `-data.ts`: `src/__tests__/guide.test.ts` asserts it.

## Step 3 — Create the translations

Create `<base>.fr-FR.md` and `<base>.es-ES.md` next to the English source. Follow the
rules below, or invoke the `translate` skill for the prose work.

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

Normally no site code changes are needed. Confirm:

- the file lives in the directory covered by the matching include glob (`*.` +
  locale + `.md` for Q&A, `**/*.` + locale + `.md` for the guide);
- a new guide page appears in `DocsNavigation` automatically through
  `entriesOfGroup(group, locale)`;
- a new Q&A page appears in `DocGrid` automatically through `contentIn(locale)`;
- the locale switcher is global — there is nothing to wire per page.

Only touch site code when:

- adding a new locale to `src/content/locale.ts` (`DOC_LOCALES`) and the includes in
  `content-collections.ts`;
- adding a frontmatter field (update the valibot schema in `content-collections.ts`
  and the relevant helper in `src/content/qa.ts` or `src/content/guide.ts`);
- adding a new machine walkthrough (add the machine metadata in
  `src/routes/machines/-data.ts` if it is not already there);
- changing how localized entries are resolved.

Never compare `entry._meta.path` to a route slug. Use `entry.basePath`.

## Step 5 — Validate

Run from `app/docs/tan-react`:

```bash
vp run generate:content
vp check
vp run test
```

- `generate:content` must compile all collections without schema errors.
- `vp check` formats, lints and type-checks; it may rewrite YAML quoting. Re-open the
  frontmatter and confirm the fixed values survived.
- `vp run test` runs the package `test` script, which regenerates the content and
  then runs Vitest. It covers `src/__tests__/guide.test.ts` (machine walkthroughs,
  outlines, helper reading order) and the rest of the site.
- If Vitest exits before running with a Nitro/Vite startup error such as
  `Cannot read properties of undefined (reading 'meta')`, that is a toolchain issue,
  not a content failure. Report it, and still validate the content with
  `vp run generate:content` and `vp check`.
- Verify locale parity: the counts of `*.en.md`, `*.fr-FR.md` and `*.es-ES.md` must
  be equal under `docs/tan-react/markdown`:

  ```bash
  find markdown -name '*.en.md' | wc -l
  find markdown -name '*.fr-FR.md' | wc -l
  find markdown -name '*.es-ES.md' | wc -l
  ```

  Then confirm each new base path exists with all three suffixes.

- For a visual check, run `vp dev`, open `/docs/<basePath>` or `/q-a/<slug>`, switch
  language with the header selector and verify that the article, title, summary and
  outline all change.

## Definition of done

- [ ] `<base>.en.md`, `<base>.fr-FR.md`, `<base>.es-ES.md` exist in the right
      directory.
- [ ] Frontmatter matches the collection schema, with the required group/kind.
- [ ] The English body follows the section convention (Q&A starts with `#`, guide
      starts at `##`).
- [ ] Translations preserve structure, code, links and fixed frontmatter values.
- [ ] Same-page anchors point to translated heading slugs; cross-page paths are
      unchanged.
- [ ] `vp run generate:content`, `vp check` and `vp run test` pass (or the test
      startup toolchain error is reported).
- [ ] The page is reachable and switches language without a reload.
- [ ] Machine walkthroughs use an existing slug and a matching title.

## Common pitfalls

- A plain `<slug>.md` file is **ignored** by both collections. Always use a locale
  suffix.
- The suffix is `.fr-FR.md` / `.es-ES.md`, not `.fr.md` / `.es.md`.
- Do not put the locale in a directory (`guide/fr-FR/states.md`): the base path must
  stay identical across locales.
- In Q&A links, never write `./glossary.en.md`. Write `./glossary.md`; the collection
  rewrites the target and the locale is selected at render time.
- In the guide collection, relative `./other.md` links are not rewritten. Use
  `/docs/other`.
- Do not add an `h1` to a guide page, and do not ship a guide page with no `##`/`###`
  headings: the outline and `guide.test.ts` depend on them.
- A machine walkthrough with a slug missing from `MACHINES`, or a title that differs
  from the machine title, fails `guide.test.ts`.
- Translating identifiers, code, link targets or frontmatter keys is a bug, not a
  translation.
- YAML single-quoted strings cannot contain a raw apostrophe: double it (`'l''état'`)
  or use a double-quoted scalar.

## Reference files

- `templates/q-a.en.md`
- `templates/guide.en.md`
- `templates/machine.en.md`
- `docs/tan-react/content-collections.ts` — collection schemas and includes.
- `docs/tan-react/src/content/locale.ts` — locale suffixes and `parseDocPath`.
- `docs/tan-react/src/content/qa.ts` — Q&A lookup and English fallback.
- `docs/tan-react/src/content/guide.ts` — guide lookup, groups, reading order.
