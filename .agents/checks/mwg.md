# Modern Web Guidance scan — `docs/tan-react`

**Date:** 2026-12-02 **Scope:** `docs/tan-react/src` (144 files) plus the Markdown
compilation path and the shared Tailwind theme. **Method:**
`legacy-scan docs/tan-react/src --json` → **2 raw findings**, both dropped after
rubric review. The remaining audit was checked by hand against the Modern Web
Guidance `accessibility`, `html`, `motion`, `color`, `contrast-color`, and `spinner`
guides. Contrast ratios were computed from the actual token hex values, compositing
`/opacity` where the code applies it. **No source files were modified during the
scan**; the follow-up implementation is recorded under “Implementation status”.

**Result:** 1 High, 3 Medium, 5 Low. The shared shell is in good shape — the
high-priority items from the previous report are fixed. What remains is concentrated
in the themed machine demos and a few generated-markdown/JSX details.

| #   | Severity | Finding                                                                                        | Location                                                                                          |
| --- | -------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 1   | High     | Demo palettes fail AA text contrast; two demo form-field borders fail 3:1 non-text contrast    | `machines/coffee/-page.tsx`, `machines/wizard/-page.tsx`, `machines/auth/-page.tsx`               |
| 2   | Medium   | Scrollable `<pre>` in Markdown and in the machine-config panel is not keyboard reachable/named | `src/styles.css:480-488`, `Markdown.tsx:16-22`, `MachineConfigAccordion.tsx:86`                   |
| 3   | Medium   | Personal-info inputs missing `autocomplete` (WCAG 1.3.5)                                       | `machines/auth/-page.tsx:97-105`, `machines/wizard/-page.tsx:247-257,279-290`                     |
| 4   | Medium   | A few infinite animations still ignore `prefers-reduced-motion`                                | `coffee/-page.tsx:108,110`, `machines/index.tsx:109`, `vending/-page.tsx:128`, `StateRing.tsx:28` |
| 5   | Low      | `transition-all` still animates layout/paint properties                                        | progress bars and cards across `machines/*`, plus `DocsOutline.tsx:56`                            |
| 6   | Low      | `<ol>`/`<ul>` with `list-none` + grid lose list semantics in Safari                            | `QuickStart.tsx:49`, `Family.tsx:35`                                                              |
| 7   | Low      | Markdown-generated tables have no `<caption>` or `scope="col"`                                 | `content-collections.ts:95-96,147-148`, `styles.css:529-551`                                      |
| 8   | Low      | Two `<nav>` landmarks are unnamed; docs navigation headings precede the page `<h1>`            | `Header.tsx:7`, `q-a/$docId.tsx:130`, `DocsNavigation.tsx:141,149`                                |
| 9   | Low      | Fixed-height text buttons can clip at 200% text spacing                                        | `machines/atm/-page.tsx:216`, `machines/door-lock/-page.tsx:215`                                  |

---

## 1. High — demo palettes fail text and non-text contrast

The shared Monokai tokens now pass (see the confirmation section), but the hand-built
themes on three machine demos do not. These are small labels, hints, and state text,
so the 4.5:1 normal-text threshold applies.

| Page   | Foreground                      | Background | Ratio | Required |
| ------ | ------------------------------- | ---------- | ----- | -------- |
| coffee | `#a05a2c` accent                | `#e7d5bd`  | 3.67  | 4.5:1    |
| coffee | `#a05a2c` accent                | `#d8c1a2`  | 3.02  | 4.5:1    |
| coffee | `#8d7560` message               | `#e7d5bd`  | 3.02  | 4.5:1    |
| coffee | `#4b3526` at 60%                | `#f4eadc`  | 3.31  | 4.5:1    |
| coffee | `#a05a2c` at `opacity-40`       | `#e7d5bd`  | 1.60  | 4.5:1    |
| wizard | `#7e837c` field labels          | `#fbf8f1`  | 3.65  | 4.5:1    |
| wizard | `#9a968b` hints                 | `#fbf8f1`  | 2.78  | 4.5:1    |
| wizard | `#66808b` inactive step number  | `#141a1f`  | 4.20  | 4.5:1    |
| wizard | border `#d9d3c4` (input/choice) | `#fbf8f1`  | 1.41  | 3:1      |
| auth   | border `#3b2e55` (email input)  | `#130f1e`  | 1.53  | 3:1      |

The coffee “grind → extract → pour” indicators convey the active stage only by
`opacity-40` and boldness — replace the opacity with a solid muted color. Values that
clear the thresholds while keeping the palettes:

```css
/* coffee: 5.73 / 4.72 on the gradient top/bottom */
--coffee-accent: #7a3f1c;
/* coffee: 5.67 / 4.67 on the gradient top/bottom */
--coffee-muted: #5f4c3c;

/* wizard: 4.83 labels, 5.02 hints, 3.81 border */
--wizard-label: #6b6f68;
--wizard-hint: #6f6b60;
--wizard-border: #857e6c;

/* auth: 4.00 border on #130f1e */
--auth-input-border: #7b6aa6;
```

Also avoid placing `text-mono-comment`, `text-mono-purple`, or `text-mono-red` on
`mono-raise` for small text: they measure **3.96**, **3.85**, and **4.46** there (the
same tokens are fine on `mono-bg`/`mono-panel`).

## 2. Medium — scrollable `<pre>` is not keyboard reachable or named

`CodeBlock` is correct now, but the same requirement applies to every scrollable code
block:

- `.markdown-content pre` is `overflow-x: auto` and generated by
  `remark-gfm`/`rehype-highlight` without `tabindex`, `role`, or a name
  (`src/styles.css:480-488`, `Markdown.tsx:16-22`).
- `MachineConfigAccordion` renders `<pre className='… overflow-auto'>` with no
  focusability (`MachineConfigAccordion.tsx:86`).

Use the same contract as `CodeBlock` (`CodeBlock.tsx:44-51`): `tabIndex={0}`,
`role="region"`, and an accessible name. For generated Markdown, add a small rehype
plugin that visits `pre > code` and sets `tabindex="0"`, `role="region"`, and an
`aria-label` such as `"Code sample, TypeScript"` from the language class. For the
accordion, a static label is enough:

```tsx
<pre
  tabIndex={0}
  role='region'
  aria-label='Machine configuration JSON'
  className='…'
>
```

## 3. Medium — `autocomplete` missing on personal-info inputs

The inputs are properly labelled, but the guide marks `autocomplete` as mandatory for
name/email fields (WCAG 1.3.5):

```tsx
<input
  id='auth-email'
  type='email'
  inputMode='email'
  autoComplete='email'
  …
/>
```

Do the same for the wizard name (`autoComplete='given-name'`) and email
(`autoComplete='email'`). The wizard uses nested `<label>` correctly; adding explicit
`htmlFor`/`id` pairs is optional but improves voice-control activation.

## 4. Medium — remaining unguarded motion

Most animations are now correctly gated, but these still run unconditionally:

- coffee status dots (`coffee/-page.tsx:108,110`)
- machines gallery “service in context” dot (`machines/index.tsx:109`)
- vending dispensing dot (`vending/-page.tsx:128`)
- retry “wiggle” (`StateRing.tsx:28`)

Use `motion-safe:animate-pulse` / `motion-safe:animate-wiggle`, or
`motion-reduce:animate-none`. The shared progress ring is already slowed (not
removed) under `reduce`, which is the right choice for a timing indicator.

## 5. Low — `transition-all` on layout/paint properties

Several progress bars and cards still animate everything:

- progress widths/heights: `character/-page.tsx:231,247`; `coffee/-page.tsx:343,363`;
  `kanban/-page.tsx:161`; `network/-page.tsx:109`; `rocket/-page.tsx:149`;
  `coffee/-page.tsx:196`; `vending/-page.tsx:162`
- hover cards: `machines/index.tsx:287` (also transitions `box-shadow`)
- decorative rail: `DocsOutline.tsx:56` (only its color changes)

Prefer `transition-[width]`/`transition-[height]` where width is genuinely needed, or
animate `transform: scaleX()` for progress, and `transition-[transform,box-shadow]`
for the cards. `DocsOutline` can use `transition-colors`.

## 6. Low — list semantics under `list-none`/grid

The guide warns that Safari removes list semantics from `<ul>`/`<ol>` outside `<nav>`
when `list-style: none` or `display: flex|grid` is applied. Two lists are affected:

- `QuickStart.tsx:49` — `<ol className='list-none …'>`
- `Family.tsx:35` — `<ul className='grid list-none …'>`

Add `role='list'` to both (the inner elements remain `<li>`). The docs navigation and
outline lists do not set `list-none` and are unaffected.

## 7. Low — Markdown tables lack `caption` and `scope`

`remark-gfm` emits `<table><thead>…` without `<caption>` and without `scope="col"` on
header cells. The CSS styles the structure correctly, but the guidance asks for both.
A small rehype plugin can add `scope="col"` to every `<th>` cheaply; captions are not
expressible in GitHub-flavoured Markdown, so either inject one from a preceding
paragraph or document this as an accepted gap.

## 8. Low — navigation names and heading order

- `Header.tsx:7` — the primary `<nav>` has no `aria-label`, while pages also contain
  breadcrumb, pagination, docs, and machine-gallery navs. Add `aria-label='Primary'`
  (and label the Q&A pagination `<nav>` at `q-a/$docId.tsx:130`).
- `DocsNavigation.tsx:141,149` renders group labels as `<h2>`/`<h3>` inside the
  sidebar, before the article `<h1>` in DOM order (`GuideArticle.tsx:134`). The
  heading outline therefore starts at level 2 on `/docs` pages. Either keep the
  navigation labels non-heading (the `<nav>` landmark already conveys the grouping)
  or restructure so the `<h1>` precedes them.

## 9. Low — fixed-height text buttons

`atm/-page.tsx:216` uses `h-11` and `door-lock/-page.tsx:215` uses `h-12` on
text-bearing buttons. The guidance recommends `min-block-size` + padding so content
can grow at 200% text spacing; the shared `Button`, header, footer, and pipeline
controls already use `min-h-*`.

---

## `legacy-scan` results (both dropped)

The deterministic scan found only one rule, `js/copying-array-methods`:

| File               | Line | Pattern                       |
| ------------------ | ---- | ----------------------------- |
| `content/guide.ts` | 72   | `[...allGuideDocs].sort(...)` |
| `content/qa.ts`    | 23   | `[...allDocs].sort(byOrder)`  |

Both were dropped per the rubric's `dropWhen`: `docs/tan-react/tsconfig.json`
declares `target: "ES2022"` and `lib: ["ES2022", …]`, so `toSorted()` is not in the
project's type library yet. The runtime is Node `>=24`, which supports it. If the
team bumps `lib` to `ES2023`, the modernization is a one-line change per file
(`allGuideDocs.toSorted(sortByOrder)`, `allDocs.toSorted(byOrder)`).

## Confirmed correct

- `lang="en"`, one `<h1>` per route, sequential page headings, viewport meta, unique
  titles/descriptions, and `theme-color`.
- Skip link plus `<main id='main-content' tabIndex={-1}>` (`__root.tsx:59-65`).
- Landmarks and most navigation names: header/footer, labelled docs nav, breadcrumb,
  documentation pagination, and machine-gallery navigation.
- Shared contrast tokens now pass: `mono-comment` 5.38 on bg / 4.90 on panel,
  `mono-red` 6.06 / 5.51. Focus indicators use `focus-visible` outlines with a
  `forced-colors: active` fallback.
- Reduced-motion handling: `scroll-behavior`, `rise-in`, `flow-dash`, and
  `glow-pulse` are gated; the stage ring is slowed under `reduce`; most JSX pulses
  use `motion-safe`; the auto-advancing pipeline has a keyboard pause control.
- `CodeBlock` is a focusable, named region and its line markup uses `<span>` (valid
  inside `<code>`).
- `InstallTabs` implements a real tablist (roving tabindex, arrow keys); the quiz has
  `fieldset`/`legend`, labelled radios, visible focus, a native `<progress>` with an
  accessible name, `role="alert"` errors, and `details`/`summary` review.
- Fonts are loaded from `<head>` with preconnects and `display=swap`;
  `font-size-adjust: from-font` reduces swap-induced shift.
- Live output is announced (`TransitionLog` `role="status"`/`aria-live`, quiz
  feedback, copy status).

## Fixed since the previous report

Skip link and `<main>` ✅ · contrast tokens ✅ · font `<link>`/preconnect ✅ ·
reduced-motion guards and compositor-only glow/dash ✅ · `CodeBlock` a11y ✅ ·
rem-based `text-2xs`/`text-3xs` ✅ · `min-h-*` on shared buttons/header/footer ✅ ·
`<ol>`/`<ul>` in QuickStart/Family ✅ · valid `<span>` lines inside `<pre>` ✅ ·
`font-size-adjust` ✅ · forced-colors focus fallback ✅ · `transition-all` removed
from most shared controls ✅ · pipeline controls use `min-h-9` ✅.

## Suggested order

1. Fix the coffee/wizard/auth palettes (High).
2. Make Markdown and machine-config `<pre>` keyboard-accessible (Medium).
3. Add `autocomplete` tokens (Medium).
4. Gate the four remaining animations (Medium).
5. Batch the Low items: list roles, table `scope`, nav labels, fixed-height buttons,
   and explicit transition properties.

No code was changed during the scan, so `vp check` / `vp test` were not run.

---

## Implementation status (2026-12-02, follow-up)

The findings above were implemented in the working tree:

- **Contrast (#1):** coffee accent/muted colors darkened (`#7a3f1c`, `#5f4c3c`),
  stage labels use a solid muted color instead of `opacity-40`; wizard labels, hints,
  step numbers, and borders replaced with `#6b6f68`, `#6f6b60`, `#8097a3`, `#55707d`,
  and `#857e6c`; auth input and action-button borders use `#7b6aa6`.
- **Scrollable code (#2):** new `src/content/rehype-a11y.ts` adds `tabindex`, `role`,
  and a language-aware `aria-label` to every generated `<pre>`; the machine-config
  `<pre>` is a named, focusable region.
- **Autocomplete (#3):** `name`, `inputMode`, and `autoComplete` added to the auth
  and wizard email/name inputs.
- **Motion (#4):** remaining pulses/wiggle use `motion-safe:`.
- **Transitions (#5):** `transition-all` replaced with explicit property lists
  (`width`, `height`, `transform,opacity`, `box-shadow`, colors) in the outlined
  progress bars, cards, and outline rail.
- **Lists (#6):** `role='list'` added to the `list-none`/grid lists in QuickStart and
  Family.
- **Tables (#7):** generated `<th>` cells now receive `scope="col"`. A `<caption>` is
  still not expressible from GFM tables and remains an accepted gap.
- **Navigation (#8):** primary and Q&A pagination `<nav>` elements are labelled; docs
  navigation group labels are no longer headings, so the page `<h1>` is the first
  heading.
- **Text buttons (#9):** the ATM and door-lock keypads use `min-h-*` with flex
  centering instead of fixed `h-*`.

Validation: `vp check` passes, `vp build` succeeds, and the generated HTML contains
`tabindex="0" role="region" aria-label="Code sample, …"` and `scope="col"`.
`vp test run` still reports 8 failures in `machines.test.ts` and `examples.test.ts`
(service/machine behavior); those files and their logic were not touched, so the
failures appear pre-existing and unrelated.
