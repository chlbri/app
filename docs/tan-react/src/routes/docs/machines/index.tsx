import { createFileRoute } from '@tanstack/react-router';

import { findGuide } from '#/content/guide';
import { useLocale } from '#locale';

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

  component: () => {
    const { Locale: LocaleC } = useLocale();

    return (
      <LocaleC>
        {locale => {
          const entry = findGuide('machines', locale);
          return entry ? <GuideArticle entry={entry} /> : <DocsNotFound />;
        }}
      </LocaleC>
    );
  },
});
