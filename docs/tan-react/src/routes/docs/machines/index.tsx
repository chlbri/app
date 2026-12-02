import { createFileRoute } from '@tanstack/react-router';

import { findGuide } from '#/content/guide';

import { DocsNotFound } from '../-components/DocsNotFound';
import { GuideArticle } from '../-components/GuideArticle';

const ENTRY = findGuide('machines');

export const Route = createFileRoute('/docs/machines/')({
  head: () =>
    ENTRY
      ? {
          meta: [
            { title: `${ENTRY.title} — @bemedev/app* documentation` },
            { name: 'description', content: ENTRY.summary },
          ],
        }
      : {},

  component: () => (ENTRY ? <GuideArticle entry={ENTRY} /> : <DocsNotFound />),
});
