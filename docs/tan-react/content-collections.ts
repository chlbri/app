import { defineCollection, defineConfig } from '@content-collections/core';
import { compileMarkdown } from '@content-collections/markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import * as v from 'valibot';

/**
 * The markdown collection backing the `/q-a` section.
 *
 * The configuration mirrors the one used on `beme.dev`: every document is a
 * frontmatter-tagged markdown file compiled to HTML at build time. Adapted to
 * this folder, the source directory is `markdown/` — the written documentation
 * set of the family.
 *
 * State-machine example files will land in `markdown/examples/` later; add
 * `examples/*.md` to `include` when they do.
 */

const KINDS = ['qa', 'guide', 'example'] as const;
const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

/**
 * Rewrites the relative markdown links of the written documentation
 * (`./glossary.md`) to their client routes (`/q-a/glossary`), so the compiled
 * HTML keeps navigating inside the site. Links to the repository packages and
 * to the demo app are pointed at their public destinations.
 */
const rewriteDocLinks = (html: string) =>
  html
    .replace(
      /href="\.\/([^"#]+)\.md(#[^"]*)?"/g,
      (_match, file: string, hash = '') =>
        `href="${file === 'README' ? '/q-a' : `/q-a/${file}${hash}`}"`,
    )
    .replace(/href="\.\.\/tan-react"/g, 'href="/roadmap"')
    .replace(
      /href="\.\.\/\.\.\/packages\/([^"]+)\/README\.md"/g,
      (_match, path: string) =>
        `href="https://github.com/chlbri/app/tree/main/packages/${path}"`,
    );

const docs = defineCollection({
  name: 'docs',
  directory: 'markdown',
  include: ['*.md'],

  schema: v.object({
    title: v.string(),
    summary: v.string(),
    content: v.string(),
    kind: v.optional(v.picklist(KINDS), 'guide'),
    level: v.optional(v.picklist(LEVELS), 'beginner'),
    tags: v.optional(v.array(v.string()), []),
    order: v.optional(v.number(), 0),
    author: v.optional(v.string(), 'chlbri'),
    date: v.optional(v.string(), ''),
    views: v.optional(v.number(), 0),
  }),

  transform: async (document, context) => {
    const html = await compileMarkdown(context, document, {
      allowDangerousHtml: true,
      remarkPlugins: [remarkGfm],
      rehypePlugins: [rehypeSlug],
    });

    return { ...document, html: rewriteDocLinks(html) };
  },
});

export default defineConfig({ content: [docs] });
