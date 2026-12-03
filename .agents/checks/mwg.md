# Modern Web Guidance scan — `docs/tan-react`

**Date:** 2026-12-03 (post-implementation re-scan) **Scope:** `docs/tan-react/src`
(146 files scanned; 19 docs/tests skipped) plus the Markdown compilation path
(`content-collections.ts`, `src/content/highlight.ts`, `src/content/rehype-a11y.ts`)
and the shared Tailwind theme. **Method:** `legacy-scan docs/tan-react/src --json` →
**2 raw findings**, both dropped after rubric review. The changed areas were then
re-audited by hand against the Modern Web Guidance `accessibility`, `html`, `forms`,
`motion`, `color`, and `contrast-color` guides. Contrast ratios were recomputed from
the real token hex values, compositing `/opacity` where the code applies it.

**Result:** all 8 findings from the previous report are **implemented and verified**;
the fresh scan finds **no new issues**. The only deterministic findings are the same
two ES2022 `toSorted()` candidates, both rubric-dropped.

| #   | Previous severity | Finding                                       | Status | Verification                                                                 |
| --- | ----------------- | --------------------------------------------- | ------ | ---------------------------------------------------------------------------- |
| 1   | Medium            | Duplicate `<h1>` on `/q-a/:docId`             | Fixed  | compiled `allDocs` now contains **0** `<h1>` elements                        |
| 2   | Medium            | `aria-hidden` panel kept a focusable `<pre>`  | Fixed  | `inert={!open}` + `Escape`-to-close; `inert` present in the SSR bundle       |
| 3   | Medium            | Auth prompt / coffee recipe contrast          | Fixed  | auth **7.41:1**, coffee **5.86:1**                                           |
| 4   | Low               | Order / elevator muted status contrast        | Fixed  | order **5.97:1**, elevator **5.55:1**                                        |
| 5   | Low               | Quiz lists lost list semantics                | Fixed  | `role="list"` on both lists                                                  |
| 6   | Low               | Tabs missing Home/End                         | Fixed  | `Home`/`End` handled in `onKeyDown`                                          |
| 7   | Low               | Wizard focus indicator below 3:1              | Fixed  | 2px solid `#3f7a54` outline, **4.80:1** (auth outline also raised to 6.62:1) |
| 8   | Low               | `color-scheme: dark` on the light wizard card | Fixed  | `colorScheme: 'light'` on the white card                                     |

---

## 1. Duplicate `<h1>` — fixed

`content-collections.ts` now has a `stripLeadingH1` helper used only by the Q&A
(`docs`) collection, before link rewriting:

```ts
const stripLeadingH1 = (html: string) =>
  html.replace(/^\s*<h1\b[^>]*>[\s\S]*?<\/h1>\s*/, '');
```

The route keeps its header `<h1>` (frontmatter title); the body copy no longer
repeats it. Verification:

- `allDocs.js` → **0** `<h1>` elements (was 6);
- `allGuideDocs.js` → **0** (unchanged — `/docs` sources start at `##`);
- no Markdown or TSX links target the removed heading ids.

## 2. `aria-hidden` focusable panel — fixed

`MachineConfigAccordion` now:

- adds `inert={!open}` to the panel container (`MachineConfigAccordion.tsx:88`), so
  the `<pre tabIndex={0}>` leaves the tab order while closed;
- registers a `keydown` listener while open: `Escape` closes the panel and returns
  focus to the trigger (`buttonRef`).

The disclosure button still exposes `aria-expanded`/`aria-controls`, and the open
panel keeps its named `role="region"` contract.

## 3–4. Contrast — fixed

| Page     | Old value                       | New value | New ratio |
| -------- | ------------------------------- | --------- | --------- |
| auth     | `#6d6385` terminal prompt       | `#a39ab8` | 7.41      |
| coffee   | `#4b3526` at 60%                | `#6b5546` | 5.86      |
| order    | `#6d6450` pending labels        | `#9b9177` | 5.97      |
| elevator | `#394f58` redundant `FLx` label | `#6f8f9a` | 5.55      |

All now clear 4.5:1 for normal text. Shared tokens and the rest of the demo palettes
were re-checked and still pass.

## 5. Quiz list semantics — fixed

`role="list"` added to both `list-none`/grid lists in `routes/quiz/-Quiz.tsx` (the
review `<ol>` and the “Go deeper” `<ul>`), matching `QuickStart` and `Family`.

## 6. Tabs keyboard support — fixed

`InstallTabs` now handles `Home` and `End` in addition to `ArrowLeft`/ `ArrowRight`,
selecting the first/last package-manager tab. Roving tabindex and the labelled
tablist are unchanged.

## 7. Focus indicators — fixed

- **Wizard inputs:** removed `outline-none` (which set `--tw-outline-style: none` and
  neutralised the outline) and the faint `ring-[#3f7a54]/20`. They now use a 2px
  solid `focus-visible:outline-[#3f7a54]` with `outline-offset-2` — **4.80:1**
  against the white card.
- **Auth input:** same treatment with `focus-visible:outline-mono-purple` —
  **6.62:1** against `#130f1e`.

The built CSS confirms `focus-visible:outline-2` resolves through the
`--tw-outline-style` custom property, whose initial value is `solid`.

## 8. `color-scheme` on the light card — fixed

The wizard’s white card now sets `style={{ colorScheme: 'light' }}`
(`wizard/-page.tsx:193`), so native input chrome (autofill, placeholder, selection,
scrollbars) matches the light surface. The dark site keeps its
`:root { color-scheme: dark }`.

---

## `legacy-scan` results (unchanged, both dropped)

| File               | Line | Pattern                       |
| ------------------ | ---- | ----------------------------- |
| `content/guide.ts` | 72   | `[...allGuideDocs].sort(...)` |
| `content/qa.ts`    | 23   | `[...allDocs].sort(byOrder)`  |

Dropped per the rubric's `dropWhen`: `tsconfig.json` targets `ES2022` with
`lib: ["ES2022", …]`, so `toSorted()` is not in the project type library. Runtime
Node `>=24` supports it; bumping `lib` to `ES2023` would allow the one-line
modernization.

## Confirmed correct (re-checked after the changes)

- One `<h1>` per page now holds for **every** route (`/q-a`, `/docs`, machines, home,
  quiz, 404s).
- `lang="en"`, viewport, `theme-color`, titles/descriptions.
- Skip link + `<main id="main-content" tabIndex={-1}>`; all six `<nav>` landmarks are
  named.
- Docs navigation labels are non-headings; the article `<h1>` is the first heading in
  DOM order.
- Reduced motion: every runtime `animate-*` is `motion-safe:` or
  `motion-reduce:animate-none`; the timing ring is slowed, not removed; the pipeline
  has a pause control.
- `transition-all`: zero occurrences.
- Scrollable code regions are named, focusable `role="region"` elements (`CodeBlock`,
  `ContextPanel`, generated Markdown `<pre>`, accordion `<pre>` when open).
- Generated tables carry `scope="col"`; `autocomplete` tokens are present.
- Lists use `role="list"` wherever `list-none`/grid removes semantics.
- ATM/door-lock keypads use `min-h-*`; remaining `h-11`/`h-12` are icon-only.
- Live output is announced (`role="status"`/`aria-live`, quiz feedback, copy status);
  focus has a `forced-colors` fallback.

### Accepted gaps / notes

- **Table `<caption>`:** not expressible in GFM; `scope="col"` is applied and
  captions remain a documented gap.
- **Coffee status dots:** 2.29 / 2.82 non-text contrast, but the adjacent text
  conveys the state, so they are redundant decoration.
- **`autoFocus`** on wizard step inputs is intentional (focus follows the active
  step).
- **`outline-none`** remains only on the quiz’s programmatically focused live-status
  `<div>` (`tabIndex={-1}`), which is non-interactive and announced by `aria-live`.

## Validation

- `vp check` — passes: all 219 files formatted; 165 files with no warnings, lint
  errors, or type errors.
- `vp build` — succeeds; generated `allDocs`/`allGuideDocs` contain 0 `<h1>`; built
  CSS contains the solid `focus-visible` outline rules.
- `vp test run` — 60 passed, 8 failed. The 8 failures are the same pre-existing
  machine/service assertions in `examples.test.ts` and `machines.test.ts` (door-lock,
  ATM, `docsMachine` guard/timer); no source files involved in those tests were
  modified by this pass.
