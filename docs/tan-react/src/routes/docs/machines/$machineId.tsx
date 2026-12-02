import { createFileRoute, notFound } from '@tanstack/react-router';

import { findGuide } from '#/content/guide';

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

  component: function MachineGuidePage() {
    const entry = Route.useLoaderData();
    return <GuideArticle entry={entry} />;
  },
});
