---
name: i18n
description:
  Create, extend and wire @bemedev/i18n translations for .tsx pages. Use when
  localizing React or TanStack UI copy, extracting strings from JSX, authoring
  *.i18n.ts machines, or running @bemedev/i18n-cli. Invoke with --full (one machine
  containing every locale) or --light (one base-language machine plus type-only
  locale files built with translation.fromMachine). Markdown content (.md/.mdx) is
  explicitly out of scope.
---

# i18n

Build type-safe translations for **`.tsx` pages** with `@bemedev/i18n` and
`@bemedev/i18n-cli`. This skill covers string extraction, machine authoring, JSX
wiring, registry generation and validation. It does **not** translate Markdown.

## Arguments

| Argument  | Meaning                                                               | Output                                                                                |
| --------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `--full`  | One machine file that contains **all** locales.                       | `page.i18n.ts` with `create(...)` plus chained `.provideTranslation(...)` calls.      |
| `--light` | Base machine for **one** language; other locales are type-only files. | `page.i18n.ts` (base) + `translations/page.<locale>.ts` + a small composition module. |
| none      | Choose with the decision table below.                                 | —                                                                                     |

Decision table:

- `--full` is the better default for a single small page, or when there are only one
  to three locales and the copy fits in one reviewable file.
- `--light` is the better default when the page has many strings, locales are
  maintained in separate files or PRs, or locale bundles may be lazy-loaded.
- Honour the user's words: "one file", "everything together" → `--full`; "split by
  language", "type-only", "one file per locale" → `--light`.

Locale codes and file scope are not flags. Read them from the request (`French`,
`fr-FR`, `<src>/routes/<page>`). If the base locale or target locales are not stated,
infer them from the project; ask only when the answer changes the output
substantially.

Invocation examples:

- `i18n --full <src>/routes/<page> en fr-FR de-DE`
- `i18n --light <src>/routes/<page2> en fr-FR`

The extra words are scope and locale inputs, not required flags.

## Ownership

In scope:

- User-facing strings in `.tsx` files: JSX text, JSX expressions, `placeholder`,
  `title`, `alt`, `aria-label`, `aria-description` and similar human-readable props.
- The `*.i18n.ts` machine files, the locale composition module, and the generated
  `i18n.gen.ts`.
- Replacing hardcoded copy with typed `translate(...)` calls.

Out of scope:

- `.md`, `.mdx`, `.markdown` and content-collection Markdown. The libraries translate
  runtime strings, not Markdown ASTs; never feed `.md` content into a machine. If a
  `.tsx` page renders Markdown, translate only the TSX chrome around it. Use the
  separate `translate` skill for prose, not this workflow.
- Code identifiers, route paths, import specifiers, CSS classes, URLs, event names,
  test IDs, `className`, `style`, `href`, `src`, `to`, `id`, `key` and `data-*`.
- A second i18n runtime. Use `@bemedev/i18n`; do not add `react-i18next`,
  `next-intl`, `vue-i18n` or a custom dictionary layer.

## Step 0 — Recon

Discover everything from the current repository; never reuse paths, aliases or
commands from another project or from the examples here.

1. Find the project root (nearest directory with `package.json` or a workspace
   manifest) and the package manager from the lockfile at the root (any of the
   well-known lockfile names — `package-lock.json`, `yarn.lock`, `bun.lockb` or their
   equivalents). Use that package manager for every command below.
2. Confirm the dependencies in the package that owns the pages:
   - `@bemedev/i18n` in `dependencies`;
   - `@bemedev/i18n-cli` in `devDependencies`. Add either with the project's package
     manager if it is missing.
3. Read the existing i18n setup before writing:
   - any existing `*.i18n.ts`, `i18n.gen.ts`, locale providers/hooks and root
     route/entry files;
   - the `tsconfig.json` in the relevant package: `include`, `baseUrl` and `paths`
     aliases (for example `@/` or a hash-prefixed alias — use whichever the current
     repo actually defines);
   - existing route/component/folder conventions (`-` prefixed folders, co-located
     `-i18n` folders, feature folders, etc.). Extend the existing structure; never
     create a parallel i18n system.
4. List the target `.tsx` files. Default scope is the page, route or folder the user
   named, not the whole repository. Locate the source root (`<src>`) from the repo
   layout (`src`, `app`, workspace package folder, ...).
5. Identify the base locale and the target locales. Use BCP 47 codes (`en`, `en-US`,
   `fr-FR`, `de-DE`). The base locale is the language currently written in the JSX.
6. Make sure `i18n.gen.ts` is inside the TypeScript program (through
   `tsconfig.include` or a side-effect import). See `references/api.md`.

## Step 1 — Inventory every user-facing string

Run the scanner as an aid:

```bash
node .agents/skills/i18n/scripts/scan-tsx.mjs <path>
node .agents/skills/i18n/scripts/scan-tsx.mjs <path> --json
```

If the skill is installed globally, use `~/.agents/skills/i18n/scripts/scan-tsx.mjs`
instead.

It accepts a folder or a single `.tsx` file. Then **read each target file from top to
bottom**. The scanner sees JSX text and user-facing attributes; it cannot see:

- data arrays/objects rendered by the page (constants or `.ts` data modules imported
  into the `.tsx`);
- `document.title = ...`, route metadata (`head: () => ({ meta: [...] })` or the
  router's equivalent), toasts, validation errors and status strings stored in state;
- sentences composed with `+`, multi-line template literals, or adjacent JSX
  fragments;
- strings inside `<code>`, `<pre>` or Markdown (intentionally skipped).

Build a key map before writing any code:

| File                             | Line | Current text          | Key                 | Params       | Notes        |
| -------------------------------- | ---- | --------------------- | ------------------- | ------------ | ------------ |
| `<src>/routes/<page>/<Page>.tsx` | 42   | `Step {n} of {total}` | `form.progress`     | `n`, `total` | numbers      |
| `<src>/components/Header.tsx`    | 10   | `Primary`             | `header.primaryNav` | —            | `aria-label` |

Key and message rules are detailed in `references/extraction.md`. The short version:

- Semantic, stable keys: `hero.title`, `form.progress`, `errors.required`.
- Prefer nested objects over English text as keys.
- One message = one full sentence; never concatenate translated fragments.
- Parameterize values: `{name}`, `{count:number}`, `{date:date}`, `{count:plural}`,
  `{status:enum}`, `{names:list}`.
- Message leaves may be strings, `dt(...)` messages, numbers or booleans. Use
  numbers/booleans only for data that is itself localized (counts, flags); UI labels
  stay strings.
- Skip every technical literal listed under "Out of scope".

## Step 2 — Choose the layout

### `--full`

```text
<src>/i18n/
  profile.i18n.ts   # named machine: base locale + every other locale, one file
  i18n.gen.ts       # generated by i18n-cli
```

Use one machine per page or cohesive domain. Give it a unique, stable registry name:
`profile`, `home`, `settings`.

The machine may also live next to its page, for example in a folder your router
ignores (some routers ignore `-`-prefixed folders; check the current project):

```text
<src>/routes/<page>/
  index.tsx
  -i18n/
    <page>.i18n.ts
    i18n.gen.ts
```

Then point the CLI at that folder: `--cwd "<src>/routes/<page>/-i18n"`. Do not add a
broad route-ignore pattern to compensate if the router already ignores that folder
convention.

### `--light`

```text
<src>/i18n/
  profile.i18n.ts           # base machine (en) + exported types
  profile.ts                # composition: attach every locale
  translations/
    profile.fr.ts           # translation.fromMachine<ProfileMachine>
    profile.de.ts
  i18n.gen.ts               # generated by i18n-cli
```

The base machine is the **only** file the CLI discovers. Locale files import **only
the machine type** (`import type`), so they add no runtime dependency on the base
machine.

Full templates: `references/full-mode.md` and `references/light-mode.md`.

## Step 3 — Write the machine(s)

### Full mode

```ts
import { create } from '@bemedev/i18n';

export const machine = create(
  'profile',
  dt => ({
    localee: 'en',
    form: {
      title: 'Account settings',
      submit: 'Save changes',
      progress: dt('Step {current:number} of {total:number}'),
    },
  }),
  'en',
)
  .provideTranslation('fr-FR', dt => ({
    localee: 'fr-FR',
    form: {
      title: 'Paramètres du compte',
      submit: 'Enregistrer les modifications',
      progress: dt('Étape {current:number} sur {total:number}'),
    },
  }))
  .provideTranslation('de-DE', dt => ({
    localee: 'de-DE',
    form: {
      title: 'Kontoeinstellungen',
      submit: 'Änderungen speichern',
      progress: dt('Schritt {current:number} von {total:number}'),
    },
  }));
```

Every locale uses the same key tree. Partial secondary locales are allowed at any
depth: missing nested object properties and array elements fall back recursively to
parent or main locales. Numbers and booleans are leaves and must keep the same
primitive type as the base config. Translate every key unless a fallback is
intentional.

### Light mode

The named `create` overload returns `NamedI18n<Name, LanguageMessages, ...>`. Its
`config` is the broad `LanguageMessages`, so
`translation.fromMachine<typeof machine>` degrades to `never` for keys. Export a
literal config type and a machine-shaped type alias from the base file:

```ts
// <src>/i18n/profile.i18n.ts
import { create, type DefineTransition_F, type I18n } from '@bemedev/i18n';

const config = (dt: DefineTransition_F) => ({
  localee: 'en',
  form: {
    title: 'Account settings',
    submit: 'Save changes',
    progress: dt('Step {current:number} of {total:number}'),
  },
});

export type ProfileConfig = ReturnType<typeof config>;
export type ProfileMachine = I18n<ProfileConfig, ['en']>;

export const machine = create('profile', config, 'en');
```

Use the same fallback tuple in `I18n<...>` as the one passed to `create`; usually
`['en']`.

Keep the config statically evaluable for the CLI: a top-level identifier,
object/array literals, `dt(...)`, and plain references. Do not use computed keys,
conditionals, spreads from imported values, or other runtime work.

Locale files import only the type:

```ts
// <src>/i18n/translations/profile.fr.ts
import { translation } from '@bemedev/i18n';

import type { ProfileMachine } from '../profile.i18n';

export const fr = translation.fromMachine<ProfileMachine>(
  dt => ({
    localee: 'fr-FR',
    form: {
      title: 'Paramètres du compte',
      submit: 'Enregistrer les modifications',
      progress: dt('Étape {current:number} sur {total:number}'),
    },
  }),
  'fr-FR',
);
```

`translation.fromMachine` requires the **complete** tree, so a missing key is a
compile error. Attach locales in a composition module:

```ts
// <src>/i18n/profile.ts
import { machine } from './profile.i18n';
import { de } from './translations/profile.de';
import { fr } from './translations/profile.fr';

export const i18n = machine
  .provideTranslation('fr-FR', fr.config)
  .provideTranslation('de-DE', de.config);

export type Locale = (typeof i18n)['locales'][number];
export const { translate, translateWithLocale } = i18n;
```

Pass `<translation>.config` to `provideTranslation`, not the callable itself:
`provideTranslation` treats a function as a config builder, so passing the callable
invokes it with `dt` and throws (`key.split is not a function`). See
`references/light-mode.md` for the complete rationale.

### Generate the registry now — mandatory for named machines

Every `create('name', ...)` machine is typed through the generated registry. Run the
CLI **before** wiring components or running the typechecker:

```bash
cd <package-with-the-cli>
<pm> exec i18n-cli generate --cwd <src>/i18n
```

`<pm>` is the package manager discovered in Step 0.

Expected output: `[i18n-cli] Written: i18n.gen.ts (1 machine(s))`.

Without this step:

- `create('<name>', ...)` does not type-check;
- `translate('<key>')` loses key and argument checking;
- a stale registry keeps deleted keys alive.

Re-run after adding or renaming a machine, and after changing keys or parameters.
Never hand-edit `i18n.gen.ts`. The registry pre-computes number and boolean leaves
with their primitive types and wraps nested locale shapes in deep `Partial` types.
Step 5 covers the full CLI options and package scripts.

## Step 4 — Replace strings in `.tsx`

The registry from Step 3 must already exist. Import from the composed module (full
mode: the machine file; light mode: `<page>.ts`), never from an individual locale
file. Use the path alias discovered from the project's `tsconfig.json` (`<alias>`
below — for example `@/` or whatever the repo defines).

Minimal, fully typed usage:

```tsx
import { useLocale } from '<alias>/i18n/locale';
import { translate } from '<alias>/i18n/profile';

export function AccountForm() {
  const { locale } = useLocale(); // the app's existing hook, or references/react.md
  return (
    <section>
      <h1>{translate('form.title').to(locale)}</h1>
      <button>{translate('form.submit').to(locale)}</button>
      <p>{translate('form.progress', { current: 1, total: 3 }).to(locale)}</p>
    </section>
  );
}
```

Rules:

- Keep the JSX tree, class names and accessibility attributes intact. Only the
  human-readable text changes.
- Translate `aria-label`, `alt`, `title` and `placeholder` when they contain
  user-facing copy. Do not translate `role`, `id`, `data-*`, `className`, `to`,
  `href` or `src`.
- Do not build sentences by concatenation. Move the whole sentence into one key.
- When translating a whole object or array, key the arguments relative to the
  requested path (for example `translate('form', { progress: { current: 1 } })`).
  Full dot-paths remain accepted as a fallback.
- Replace ternaries, manual plural checks and `toLocaleString` calls with the
  formatting markers.
- Rich text with links/`<strong>` cannot be one translated string: split at the
  element boundary into keys around the element, or keep the markup and translate the
  fragments. Never inject HTML.
- If the app already has a locale provider/hook, use it. Do not add a second one. In
  a `@bemedev/app` project, prefer a locale **state machine** and a `useLocale` hook
  over a React context provider; see `references/react.md` for both shapes.
  Otherwise, copy the minimal provider from `references/react.md`.

## Step 5 — Registry generation reference

Step 3 already generated the registry. Use this section for the full CLI options and
to add reusable scripts.

Add scripts to the **package that owns the `.tsx` files** (the one with
`@bemedev/i18n-cli` in its devDependencies), not necessarily the monorepo root:

```json
{
  "scripts": {
    "i18n:generate": "i18n-cli generate --cwd <src>/i18n",
    "i18n:watch": "i18n-cli watch --cwd <src>/i18n"
  }
}
```

Then run from that package with the project's package manager (the one discovered in
Step 0; `<pm>` stands for the manager's `exec` form, with `--` where that manager
requires it):

```bash
cd <package-with-the-cli>
<pm> exec i18n-cli generate --cwd <src>/i18n
```

In a workspace, run from the package that owns the pages, or use your package
manager's workspace filter (for example a filter flag on `exec`) from the root. Keep
`--cwd` relative to the directory you actually run from.

Notes:

- `--cwd` is both the glob root and the output directory. Point it at the folder that
  contains the `*.i18n.ts` files. If machines are co-located with routes, use
  `--cwd src` instead.
- The default glob is `**/*.i18n.ts`; the default output is `i18n.gen.ts`.
- Only `create('name', config, ...)` calls are registered. Unnamed machines and
  `translation.fromMachine` files are intentionally ignored.
- **If the CLI finds no machines, it deletes an existing `i18n.gen.ts`.**
  Double-check `--cwd` before running.
- Never hand-edit `i18n.gen.ts`. Re-run the CLI after adding/renaming machines or
  changing keys/params.
- The generated metadata pre-computes number and boolean leaves as `number` /
  `boolean`, marks nested object properties optional and allows `undefined` array
  items so sparse secondary locales type-check.
- The named `create` overload only type-checks once the machine exists in the
  generated registry. On first setup, write the machine, run the CLI, then run the
  typechecker.
- Make sure `i18n.gen.ts` is included in `tsconfig` (or imported for its side effect)
  or the module augmentation will not apply.

## Step 6 — Validate

Run the project's own commands, not invented ones. Discover them from `package.json`
scripts and the toolchain config in the current repo, and invoke them with the
package manager found in Step 0 (`<pm>` below). Typical order:

```bash
<pm> exec tsc --noEmit          # or the repo's typecheck script
<pm> run lint                   # or the repo's format + lint script, when available
<pm> test                       # focused test first, then the full suite
<pm> run build                  # if the project builds
```

Also:

- Search the target `.tsx` files for remaining literal copy and explain every
  intentional exception (brand names, code samples, Markdown).
- Render the page in each locale; check plurals, dates, long translations and
  `aria-label`s.
- Confirm `i18n.gen.ts` is current and that an unknown key is a type error.
- Follow the repository convention for generated files: commit them if they are
  tracked, ignore them if they are generated during build.

## Review checklist

- [ ] Only `.tsx` page copy was extracted; Markdown and technical literals were left
      alone.
- [ ] One semantic machine per page/domain, with a unique, stable CLI name.
- [ ] `--full`: every locale is chained in the same machine file.
- [ ] `--light`: the base machine exports `<Page>Config` and `<Page>Machine` types;
      locale files import only the type and call `translation.fromMachine`.
- [ ] Locale files pass `.config` to `provideTranslation`.
- [ ] Every parameter in a message has an argument at the call site, and no extra
      arguments are passed.
- [ ] Number and boolean leaves keep their master primitive type in secondary
      locales; container arguments are keyed relative to the requested path.
- [ ] JSX structure, classes, routes and accessibility semantics are unchanged.
- [ ] `i18n.gen.ts` regenerated; `--cwd` correct; file included in `tsconfig`.
- [ ] Typecheck, tests and build pass.

## References

- `references/api.md` — exact `@bemedev/i18n` API, formatting markers, registry and
  library quirks.
- `references/extraction.md` — translate/skip rules, key naming and JSX patterns.
- `references/full-mode.md` — full-mode template and complete example.
- `references/light-mode.md` — light-mode template, composition and the named-machine
  typing caveat.
- `references/react.md` — locale provider/hook, SSR, locale switcher and `head`.
- `scripts/scan-tsx.mjs` — JSX string inventory helper.
