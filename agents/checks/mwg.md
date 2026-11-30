## Modern Web Guidance scan — `docs/tan-react`

**Method:** `legacy-scan docs/tan-react/src --json` → **0 findings across 45 files /
38 guides**, so no curated legacy patterns matched. I then audited the specific
platform-sensitive areas against the retrieved guides (`motion`, `performance`,
`html`, `accessibility`, `color`, `typography`, `navbar`,
`visually-stable-font-fallbacks`, `contrast-color`). No files were modified.

| #   | Severity | Finding                                                                                         | Location                                               |
| --- | -------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1   | High     | No `<main>` landmark, no skip link                                                              | `src/routes/__root.tsx:45-48`                          |
| 2   | High     | Muted text and red fail 4.5:1; opacity variants much worse                                      | `src/styles.css:27,30` + usages                        |
| 3   | High     | Web fonts loaded through CSS `@import` (render-blocking chain)                                  | `src/styles.css:1`                                     |
| 4   | Medium   | Animations/scroll ignore `prefers-reduced-motion`                                               | `src/styles.css:43-110`, several components            |
| 5   | Medium   | Infinite animations paint `box-shadow` / `background-position` instead of `opacity`/`transform` | `src/styles.css:82-110`                                |
| 6   | Medium   | Scrollable code blocks are not keyboard-reachable / not a named region                          | `src/ui/components/CodeBlock.tsx:89-111`               |
| 7   | Medium   | `px` font sizes + fixed heights on text-bearing controls                                        | `StateRing`, `PipeLine`, `ControlButton`, `button.tsx` |
| 8   | Medium   | Header/footer inline links below 24×24 target                                                   | `Header.tsx:22-36`, `Footer.tsx:12-37`                 |
| 9   | Medium   | Interactive "inactive" stage buttons at `opacity-60` (~2.3:1)                                   | `roadmap/-components/Pipeline/PipeLine.tsx:195-200`    |
| 10  | Low      | Ordered steps rendered as `<div>`s, not `<ol>/<li>`                                             | `(home)/-components/QuickStart.tsx:24-36`              |
| 11  | Low      | Invalid HTML: `<div>` lines inside `<pre><code>`                                                | `src/ui/components/CodeBlock.tsx:96-108`               |
| 12  | Low      | No font-swap metric adjustment (`size-adjust`/`font-size-adjust`)                               | `src/styles.css:12-18`                                 |
| 13  | Low      | Focus rings are box-shadow only (invisible in forced colors)                                    | `button.tsx:6`, `badge.tsx:6`                          |
| 14  | Low      | No live announcement for machine output; `transition-all`; no `theme-color`                     | `TransitionLog`, `ServiceStatus`, etc.                 |

---

### 1. Landmarks and bypass block (High)

`__root.tsx` wraps page content in a `<div>` between `<header>` and `<footer>`.
Guidance is explicit: every page needs one `<main>` and a skip link before repeated
navigation.

```tsx
<a href="#main-content" className="sr-only focus:not-sr-only ...">Skip to content</a>
<Header />
<main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
<Footer />
```

Target the `<main>`/`<h1>` with `tabindex="-1"` so focus moves on activation (WCAG
2.4.1, 1.3.6).

### 2. Contrast failures (High)

Computed against the actual tokens:

| Token                            | On `mono-bg` | On `mono-panel` | Requirement |
| -------------------------------- | ------------ | --------------- | ----------- |
| `--color-mono-comment` `#88846f` | **3.95:1**   | **3.59:1**      | 4.5:1       |
| `--color-mono-red` `#f92672`     | **3.93:1**   | 3.57:1          | 4.5:1       |
| `text-mono-comment/70`           | **2.65:1**   | —               | 4.5:1       |
| `text-mono-comment/50`           | **2.01:1**   | —               | 4.5:1       |
| `opacity-60` + comment           | **2.31:1**   | —               | 4.5:1       |

These tokens carry 9–12 px labels across `Kicker`, `TransitionLog`, `ServiceStatus`,
`StateRing`, `PipeLine`, `Family`, and the code tokenizer. Suggested minimums that
pass:

```css
--color-mono-comment: #a09c88; /* 5.38 on bg, 4.90 on panel */
--color-mono-red: #ff7b9c; /* 6.06 on bg, 5.51 on panel */
```

Also stop dimming meaningful labels with `/50`, `/70`, or `opacity-60`; use
borders/backgrounds for de-emphasis while keeping text ≥4.5:1 (`PipeLine.tsx`
inactive stage buttons are interactive and still fail).

### 3. Font loading (High)

`@import url('https://fonts.googleapis.com…')` creates a sequential request chain
that delays CSSOM — an explicit performance “DON'T” (the `@import 'tailwindcss'` line
is build-time and fine). If you keep Google Fonts, move it to `<head>` with a
preconnect:

```tsx
links: [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?...&display=swap' },
];
```

Better: self-host/subset both families and
`<link rel="preload" as="font" type="font/woff2" crossorigin>` only the
above-the-fold weights. `display=swap` is already correct.

### 4. `prefers-reduced-motion` (Medium)

Unconditional motion: `scroll-behavior: smooth`, `.rise-in` (re-triggered by
`key={stage}`), `.glow-pulse`, `.flow-dash`, `stage-progress-ring`, plus
`animate-pulse` and `animate-[spin_3s_linear_infinite]`. Apply motion only when
allowed and keep final states visible:

```css
html {
  @media (prefers-reduced-motion: no-preference) {
    scroll-behavior: smooth;
  }
}
.rise-in {
  @media (prefers-reduced-motion: no-preference) {
    animation: rise-in 700ms … both;
  }
}
.glow-pulse {
  @media (prefers-reduced-motion: no-preference) {
    animation: glow-pulse 2s …;
  }
}
```

In JSX use Tailwind's `motion-safe:` prefix (`motion-safe:animate-pulse`,
`motion-safe:animate-[spin…]`). Keep the Pipeline progress ring but slow it under
`reduce`, since it conveys timing rather than decoration. The Pipeline already has a
proper Pause control (good, WCAG 2.2.2).

### 5. Compositor-friendly animation (Medium)

`glow-pulse` animates `box-shadow` and `flow-dash` animates `background-position` —
both repaint every frame. Animate a pseudo-element's `opacity`/`translate` instead
(e.g. a blurred ring whose opacity pulses, and a translating dashed layer inside an
`overflow: hidden` wrapper).

### 6. Scrollable code blocks (Medium)

`CodeBlock` uses `overflow-auto` but the `<pre>` is not focusable and has no region
name. Guidance: add `tabindex="0"`, `role="region"`, and an accessible name.

```tsx
<pre
  tabIndex={0}
  role="region"
  aria-label={title ?? `snippet.${lang === 'bash' ? 'sh' : lang}`}
  …
>
```

### 7. Typography and text spacing (Medium)

- `text-[9px]` / `text-[10px]` use `px` (`StateRing.tsx:76,100,115,121,125`,
  `PipeLine.tsx:139-152,217`, `ControlButton.tsx:31`, `Family.tsx:52`). Prefer the
  existing rem token `text-2xs` or add `--text-3xs: 0.5625rem`.
- Fixed heights on text-bearing controls (`h-9`, `h-10`, `h-12` in `PipeLine`,
  `button.tsx`, `Hero`, `cta`) can clip text at 200% spacing/resize (WCAG
  1.4.12/1.4.4). Use `min-h-*` + padding, reserving fixed `size-*` for icon-only
  controls.

### 8–14. Remaining items

- **Target size:** `Header` “Home/Roadmap” and footer links are text-height (~20 px);
  add `inline-flex min-h-6 items-center` (24×24, WCAG 2.5.8).
- **Lists:** `QuickStart` steps are numbered instructions — render `<ol>`/`<li>`;
  `Family` cards are repeated content — `<ul>`/`<li>`.
- **Invalid HTML:** replace per-line `<div>` inside `<pre><code>` with
  `<span className="flex …">`.
- **Font metrics:** `font-size-adjust: from-font` on the body (Baseline newly
  available since 2024; unsupported browsers degrade gracefully) or `@font-face`
  `size-adjust` fallbacks to avoid swap CLS.
- **Focus:** the Tailwind `ring` is a box-shadow; add a `forced-colors: active`
  outline fallback. Prefer `focus-visible` over `focus` (`badge.tsx`).
- **Live output:** `TransitionLog`/`ServiceStatus`/Pipeline inspector change silently
  for screen readers. A single `aria-live="polite"` status line would help; avoid
  announcing the 6-second auto-advance itself.
- **`transition-all`** appears on many controls; list explicit properties
  (`transition-colors`, `transition-transform`) to avoid animating layout properties.
- **Dark-only** is fine as a brand choice, but note `color-scheme: dark` currently
  overrides a light OS preference; `theme-color` meta would also improve mobile
  browser UI.

### What already matches guidance

`lang="en"`, single `<h1>` per page with sequential headings,
`<meta name="viewport">`, title/description, semantic `<header>/<nav>/<footer>`,
decorative SVGs marked `aria-hidden`, native `<button type="button">` everywhere,
TanStack `Link` auto-applying `aria-current="page"`, `color-scheme: dark` for native
scrollbars/controls, `display=swap`, and a keyboard-operable pause control on
auto-advancing content.

Want me to apply the high-priority patches (main/skip link, contrast tokens, font
loading, reduced-motion guards, code-block a11y) and re-run `legacy-scan`?
