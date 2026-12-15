import { createFileRoute, notFound } from '@tanstack/react-router';

import { findGuide } from '#/content/guide';
import { useLocale } from '#locale';

import { DocsNotFound } from './-components/DocsNotFound';
import { GuideArticle } from './-components/GuideArticle';

/**
 * Dynamic route for the concept and flow chapters.
 *
 * Machine walkthroughs live under `/docs/machines/$machineId`; the guard here
 * keeps a stray `/docs/machines/...` path from resolving to a concept page.
 */
export const Route = createFileRoute('/docs/$pageId')({
  loader: ({ params }) => {
    const entry = findGuide(params.pageId);
    if (!entry || entry.group === 'machines') throw notFound();
    return entry;
  },

  head: ({ loaderData }) =>
    loaderData
      ? {
          meta: [
            { title: `${loaderData.title} — @bemedev/app* documentation` },
            { name: 'description', content: loaderData.summary },
          ],
        }
      : {},

  notFoundComponent: DocsNotFound,

  component: function GuidePage() {
    const canonical = Route.useLoaderData();
    const { Locale: LocaleC } = useLocale();

    return (
      <LocaleC>
        {locale => {
          const entry = findGuide(canonical.basePath, locale) ?? canonical;
          return <GuideArticle {...{ entry }} />;
        }}
      </LocaleC>
    );
  },
});
