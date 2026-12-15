import { createFileRoute, notFound } from '@tanstack/react-router';

import { findGuide } from '#/content/guide';
import { useLocale } from '#locale';

import { DocsNotFound } from '../-components/DocsNotFound';
import { GuideArticle } from '../-components/GuideArticle';

/**
 * One documentation page per machine in the live gallery.
 *
 * The walkthrough is plain markdown; the machine accent, live link and counts
 * come from the shared gallery metadata through `GuideArticle`.
 */
export const Route = createFileRoute('/docs/machines/$machineId')({
  loader: ({ params }) => {
    const entry = findGuide(`machines/${params.machineId}`);
    if (!entry || !entry.machine) throw notFound();
    return entry;
  },

  head: ({ loaderData }) =>
    loaderData
      ? {
          meta: [
            { title: `${loaderData.title} walkthrough — @bemedev/app*` },
            { name: 'description', content: loaderData.summary },
          ],
        }
      : {},

  notFoundComponent: DocsNotFound,

  component: () => {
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
