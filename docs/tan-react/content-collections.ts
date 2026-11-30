import { defineCollection, defineConfig } from '@content-collections/core';
import { compileMarkdown } from '@content-collections/markdown';
import remarkGfm from 'remark-gfm';
import * as v from 'valibot';

/**
 * The markdown collection backing the `/examples` section.
 *
 * The configuration mirrors the one used on `beme.dev`: every document is a
 * frontmatter-tagged markdown file compiled to HTML at build time. The only
 * difference is the source directory (`markdown/` — the written documentation
 * set of the family) and the extra `kind`/`level` metadata used by the index.
 *
 * `markdown/*.md` are the companion guides, `markdown/examples/*.md` are the
 * state-machine examples themselves.
 */

const KINDS = ['example', 'guide'] as const;
const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

/**
 * Rewrites the relative markdown links of the written documentation
 * (`./faq.md`) to their client routes (`/examples/faq`), so the compiled HTML
 * keeps navigating inside the site.
 */
const rewriteDocLinks = (html: string) =>
  html.replace(
    /href="\.\/([^"#]+)\.md(#[^"]*)?"/g,
    (_match, file: string, hash = '') =>
      file === 'README' ? '/examples' : `/examples/${file}${hash}`,
  );

const examples = defineCollection({
  name: 'examples',
  directory: 'markdown',
  include: ['*.md', 'examples/*.md'],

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
    });

    return { ...document, html: rewriteDocLinks(html) };
  },
});

export default defineConfig({ collections: [examples] });
