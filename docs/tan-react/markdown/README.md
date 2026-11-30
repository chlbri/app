---
title: '@bemedev/app* — the documentation set'
summary:
  'The written documentation of the @bemedev/app* family: glossary, statechart
  concept, how it works, packages and dependencies, and FAQ.'
kind: guide
level: beginner
tags:
  - overview
  - documentation
date: '2025-11-30'
author: chlbri
order: 4
---

# @bemedev/app\* — Documentation set

This folder holds the written documentation of the `@bemedev/app*` family: the
glossary of every term, the statechart concept behind the library, a guided tour of
how the whole stack works, and the FAQ.

The interactive, official documentation website lives in
[`../tan-react`](../tan-react) — a TanStack Start + React application that explains
the same content dynamically, with live machines running on the page.

## File map

| File                                   | Content                                                                                                                       |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [`glossary.md`](./glossary.md)         | Every term of the family, from `action` to `useService`, alphabetically.                                                      |
| [`statechart.md`](./statechart.md)     | The statechart concept: states, transitions, guards, actors, and how the library maps each idea to a token.                   |
| [`how-it-works.md`](./how-it-works.md) | The pipeline from contract to app: the 10 libraries, the 3 layers, the CLI code generation and the interpreter lifecycle.     |
| [`dependencies.md`](./dependencies.md) | The workspace inventory: public packages, bundled internals, apps, test fixtures, and every external peer or prod dependency. |
| [`faq.md`](./faq.md)                   | Questions and answers: installation, concepts, typing, tooling, migration to 4.0.0.                                           |

## How to read

- **New to state machines?** Start with [`statechart.md`](./statechart.md).
- **Evaluating the library?** Read [`how-it-works.md`](./how-it-works.md), then skim
  [`faq.md`](./faq.md).
- **Looking for a word?** It is in [`glossary.md`](./glossary.md).
- **Auditing what is installed?** Read [`dependencies.md`](./dependencies.md).

## Sources of truth

These documents summarize and link the per-package READMEs, which remain the
reference for each API:

- [`packages/app/README.md`](../../packages/app/README.md) — core runtime
- [`packages/contract/README.md`](../../packages/contract/README.md) — contract layer
- [`packages/reactjs/README.md`](../../packages/reactjs/README.md) — React hooks
- [`packages/solidjs/README.md`](../../packages/solidjs/README.md) — Solid primitives
- [`packages/cli/README.md`](../../packages/cli/README.md) — CLI and code generation
- [`packages/valibot/README.md`](../../packages/valibot/README.md) — config
  validation
- [`packages/vitest/README.md`](../../packages/vitest/README.md) — test sequences

## License

MIT — see the package `LICENSE` files.
