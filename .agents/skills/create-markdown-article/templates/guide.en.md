---
title: 'Page title'
summary: 'One or two sentences used in the sidebar and in the page header.'
group: concepts
order: 10
tags:
  - states
---

## The idea

Open with the single idea of the chapter. Do not add an `<h1>`: the route renders the
frontmatter title as the page heading.

## The model

Explain the concept, with a table or a short list when it helps.

| Piece   | Role                        |
| ------- | --------------------------- |
| `state` | A stable configuration.     |
| `event` | A message that can move it. |

## An example

```ts
const example = 'code fences keep their fence language';
```

Link to other guide pages with absolute site paths (adjust the base to your docs
routes):

- [States](<docs-base>/<page-slug>)
- [Machine walkthroughs](<docs-base>/machines)

## See also

- [Related chapter](<docs-base>/<related-slug>)
