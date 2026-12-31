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
`fr-FR`, `src/routes/quiz`). If the base locale or target locales are not stated,
infer them from the project; ask only when the answer changes the output
substantially.

Invocation examples:

- `i18n --full src/routes/quiz en fr-FR de-DE`
- `i18n --light src/routes/machines en fr-FR`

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

1. Find the project root and the package manager (`pnpm-lock.yaml`,
   `package-lock.json`, `yarn.lock`, `bun.lockb`).
2. Confirm the dependencies:
   - `@bemedev/i18n` in `dependencies`;
   - `@bemedev/i18n-cli` in `devDependencies`. Add either with the project's package
     manager if it is missing.
3. Read the existing i18n setup before writing:
   - `*.i18n.ts`, `i18n.gen.ts`, locale providers/hooks, `__root.tsx`;
   - existing route/component conventions and aliases (`#/`, `@/`). Extend the
     existing structure; never create a parallel i18n system.
4. List the target `.tsx` files. Default scope is the page, route or folder the user
   named, not the whole repository.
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

- data arrays/objects rendered by the page (`TIERS`, `MACHINES`, `-data.ts` imported
  into the `.tsx`);
- `document.title = ...`, `head: () => ({ meta: [...] })`, toasts, validation errors
  and status strings stored in state;
- sentences composed with `+`, multi-line template literals, or adjacent JSX
  fragments;
- strings inside `<code>`, `<pre>` or Markdown (intentionally skipped).

Build a key map before writing any code:

| File                       | Line | Current text              | Key                 | Params       | Notes        |
| -------------------------- | ---- | ------------------------- | ------------------- | ------------ | ------------ |
| `routes/quiz/-Quiz.tsx`    | 42   | `Question {n} of {total}` | `quiz.progress`     | `n`, `total` | numbers      |
| `ui/components/Header.tsx` | 10   | `Primary`                 | `header.primaryNav` | —            | `aria-label` |

Key and message rules are detailed in `references/extraction.md`. The short version:

- Semantic, stable keys: `hero.title`, `quiz.progress`, `errors.required`.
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
src/i18n/
  quiz.i18n.ts      # named machine: base locale + every other locale, one file
  i18n.gen.ts       # generated by i18n-cli
```

Use one machine per page or cohesive domain. Give it a unique, stable registry name:
`quiz`, `home`, `machine-gallery`.

The machine may also live next to its page. A `-` prefixed folder is ignored by the
router, so this is safe:

```text
src/routes/(home)/
  index.tsx
  -i18n/
    home.i18n.ts
    i18n.gen.ts
```

Then point the CLI at that folder: `--cwd "src/routes/(home)/-i18n"`. Do not add a
broad `routeFileIgnorePattern` to compensate; the `-` prefix is already the routing
convention.

### `--light`

```text
src/i18n/
  quiz.i18n.ts             # base machine (en) + exported types
  quiz.ts                  # composition: attach every locale
  translations/
    quiz.fr.ts             # translation.fromMachine<QuizMachine>
    quiz.de.ts
  i18n.gen.ts              # generated by i18n-cli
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
  'quiz',
  dt => ({
    localee: 'en',
    intro: {
      title: 'State Machine IQ',
      start: 'Start the quiz',
      progress: dt('Question {current:number} of {total:number}'),
    },
  }),
  'en',
)
  .provideTranslation('fr-FR', dt => ({
    localee: 'fr-FR',
    intro: {
      title: 'QI des machines à états',
      start: 'Commencer le quiz',
      progress: dt('Question {current:number} sur {total:number}'),
    },
  }))
  .provideTranslation('de-DE', dt => ({
    localee: 'de-DE',
    intro: {
      title: 'State-Machine-IQ',
      start: 'Quiz starten',
      progress: dt('Frage {current:number} von {total:number}'),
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
// src/i18n/quiz.i18n.ts
import { create, type DefineTransition_F, type I18n } from '@bemedev/i18n';

const config = (dt: DefineTransition_F) => ({
  localee: 'en',
  intro: {
    title: 'State Machine IQ',
    start: 'Start the quiz',
    progress: dt('Question {current:number} of {total:number}'),
  },
});

export type QuizConfig = ReturnType<typeof config>;
export type QuizMachine = I18n<QuizConfig, ['en']>;

export const machine = create('quiz', config, 'en');
```

Use the same fallback tuple in `I18n<...>` as the one passed to `create`; usually
`['en']`.

Keep the config statically evaluable for the CLI: a top-level identifier,
object/array literals, `dt(...)`, and plain references. Do not use computed keys,
conditionals, spreads from imported values, or other runtime work.

Locale files import only the type:

```ts
// src/i18n/translations/quiz.fr.ts
import { translation } from '@bemedev/i18n';

import type { QuizMachine } from '../quiz.i18n';

export const fr = translation.fromMachine<QuizMachine>(
  dt => ({
    localee: 'fr-FR',
    intro: {
      title: 'QI des machines à états',
      start: 'Commencer le quiz',
      progress: dt('Question {current:number} sur {total:number}'),
    },
  }),
  'fr-FR',
);
```

`translation.fromMachine` requires the **complete** tree, so a missing key is a
compile error. Attach locales in a composition module:

```ts
// src/i18n/quiz.ts
import { machine } from './quiz.i18n';
import { de } from './translations/quiz.de';
import { fr } from './translations/quiz.fr';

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
pnpm exec i18n-cli generate --cwd src/i18n
```

Expected output: `[i18n-cli] Written: i18n.gen.ts (1 machine(s))`.

Without this step:

- `create('home', ...)` does not type-check;
- `translate('hero.title')` loses key and argument checking;
- a stale registry keeps deleted keys alive.

Re-run after adding or renaming a machine, and after changing keys or parameters.
Never hand-edit `i18n.gen.ts`. The registry pre-computes number and boolean leaves
with their primitive types and wraps nested locale shapes in deep `Partial` types.
Step 5 covers the full CLI options and package scripts.

## Step 4 — Replace strings in `.tsx`

The registry from Step 3 must already exist. Import from the composed module (full
mode: the machine file; light mode: `quiz.ts`), never from an individual locale file.

Minimal, fully typed usage:

```tsx
import { useLocale } from '#/i18n/locale';
import { translate } from '#/i18n/quiz';

export function Intro() {
  const { locale } = useLocale(); // the app's existing hook, or references/react.md
  return (
    <section>
      <h1>{translate('intro.title').to(locale)}</h1>
      <button>{translate('intro.start').to(locale)}</button>
      <p>{translate('intro.progress', { current: 3, total: 15 }).to(locale)}</p>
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
  requested path (for example `translate('intro', { title: { name: 'Ada' } })`). Full
  dot-paths remain accepted as a fallback.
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
    "i18n:generate": "i18n-cli generate --cwd src/i18n",
    "i18n:watch": "i18n-cli watch --cwd src/i18n"
  }
}
```

Then run from that package:

```bash
cd <package-with-the-cli>
pnpm exec i18n-cli generate --cwd src/i18n
# npm: npm exec i18n-cli -- generate --cwd src/i18n
# yarn: yarn i18n-cli generate --cwd src/i18n
# bun: bunx i18n-cli generate --cwd src/i18n
```

In a pnpm workspace you can also use
`pnpm --filter <package-name> exec i18n-cli generate --cwd src/i18n` from the root.
Keep `--cwd` relative to the directory you actually run from.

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

Run the project's own commands, not invented ones. Typical order:

```bash
pnpm exec tsc --noEmit          # or the repo's typecheck script
pnpm exec vp check              # format + lint + typecheck, when available
pnpm test                       # focused test first, then the full suite
pnpm run build                  # if the project builds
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
- [ ] `--light`: the base machine exports `Config` and `Machine` types; locale files
      import only the type and call `translation.fromMachine`.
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
