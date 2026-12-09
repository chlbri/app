import { defineCollection, defineConfig } from '@content-collections/core';
import { compileMarkdown } from '@content-collections/markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import * as v from 'valibot';

import { rehypeHighlightCode } from './src/content/highlight';
import { parseDocPath } from './src/content/locale';
import { rehypeA11y } from './src/content/rehype-a11y';

/**
 * The markdown collection backing the `/q-a` section.
 *
 * The configuration mirrors the one used on `beme.dev`: every document is a
 * frontmatter-tagged markdown file compiled to HTML at build time. Adapted to
 * this folder, the source directory is `markdown/` — the written documentation
 * set of the family.
 *
 * Every document exists once per locale, named `<path>.<locale>.md`: `en` is
 * the reference version and `fr-FR` / `es-ES` are its translations. The
 * `locale` and `basePath` fields added by the transforms let the site filter
 * the collection by language while keeping one canonical path per document.
 *
 * State-machine example files will land in `markdown/examples/` later; add
 * `examples/*.<locale>.md` to `include` when they do.
 */

const KINDS = ['qa', 'guide', 'example'] as const;
const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

/**
 * Sections of the structured documentation under `/docs`.
 *
 * `start` is the reading path, `concepts` and `flows` are the reference
 * chapters, `action-helpers` and `guard-helpers` are the option-helper
 * reference pages, and `machines` holds the per-machine walkthroughs.
 */
const GUIDE_GROUPS = [
  'start',
  'concepts',
  'action-helpers',
  'guard-helpers',
  'flows',
  'machines',
] as const;

type GuideGroup = (typeof GUIDE_GROUPS)[number];

/** One heading extracted from the compiled guide HTML. */
export type GuideHeading = { id: string; text: string; level: 2 | 3 };

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&#x27;': "'",
};

const decodeEntities = (value: string) =>
  value.replace(/&(?:amp|lt|gt|quot|#39|#x27);/g, entity => ENTITIES[entity]);

/**
 * Extracts the `h2`/`h3` outline from compiled HTML.
 *
 * `rehype-slug` runs before this transform, so every heading already carries
 * the stable `id` used by the in-page anchors and by the left-hand outline.
 *
 * @param html - Compiled HTML of a guide document.
 *
 * @returns The ordered headings of the document.
 */
const extractHeadings = (html: string): GuideHeading[] =>
  Array.from(html.matchAll(/<h([23])\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)).map(
    ([, level, id, inner]) => ({
      level: Number(level) as 2 | 3,
      id,
      text: decodeEntities(inner.replace(/<[^>]*>/g, '')).trim(),
    }),
  );

/**
 * The structured guide collection backing the `/docs` section.
 *
 * It is separate from the Q&A collection: the Q&A set is a flat list of
 * question-oriented documents, while the guide is an ordered tree with a
 * navigation group, an order inside that group and an optional machine slug.
 */
const DOC_LOCALES = ['en', 'fr-FR', 'es-ES'] as const;

const LOCALE_INCLUDE = DOC_LOCALES.map(locale => `**/*.${locale}.md`);

const guideDocs = defineCollection({
  name: 'guideDocs',
  directory: 'markdown/guide',
  include: LOCALE_INCLUDE,

  schema: v.object({
    title: v.string(),
    summary: v.string(),
    content: v.string(),
    group: v.picklist(GUIDE_GROUPS),
    order: v.optional(v.number(), 0),
    machine: v.optional(v.string(), ''),
    tags: v.optional(v.array(v.string()), []),
    install: v.optional(v.array(v.string()), []),
    installDev: v.optional(v.boolean(), false),
  }),

  transform: async (document, context) => {
    const html = await compileMarkdown(context, document, {
      allowDangerousHtml: true,
      remarkPlugins: [remarkGfm],
      rehypePlugins: [rehypeSlug, rehypeA11y, rehypeHighlightCode],
    });

    const { basePath, locale } = parseDocPath(document._meta.path);

    return { ...document, html, headings: extractHeadings(html), basePath, locale };
  },
});

/** Keep the group type exported for the site-side helpers. */
export type { GuideGroup };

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
    .replace(/href="\.\.\/tan-react"/g, 'href="/"')
    .replace(
      /href="\.\.\/\.\.\/packages\/([^"]+)\/README\.md"/g,
      (_match, path: string) =>
        `href="https://github.com/chlbri/app/tree/main/packages/${path}"`,
    );

/**
 * Removes the leading `<h1>` from a compiled Q&A document.
 *
 * The top-level markdown sources start with an `# Title` heading, while the
 * route already renders the frontmatter title as the page `<h1>`. Keeping both
 * would put two `<h1>` elements on the same page, so the body copy drops its
 * own heading.
 *
 * @param html - Compiled HTML of a Q&A document.
 *
 * @returns The HTML without its leading level-one heading.
 */
const stripLeadingH1 = (html: string) =>
  html.replace(/^\s*<h1\b[^>]*>[\s\S]*?<\/h1>\s*/, '');

const docs = defineCollection({
  name: 'docs',
  directory: 'markdown',
  include: DOC_LOCALES.map(locale => `*.${locale}.md`),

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
      rehypePlugins: [rehypeSlug, rehypeA11y, rehypeHighlightCode],
    });

    const { basePath, locale } = parseDocPath(document._meta.path);

    return {
      ...document,
      html: stripLeadingH1(rewriteDocLinks(html)),
      basePath,
      locale,
    };
  },
});

export default defineConfig({ content: [docs, guideDocs] });
