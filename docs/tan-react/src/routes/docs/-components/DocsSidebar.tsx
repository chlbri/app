import { Link } from '@tanstack/react-router';
import { BookOpen } from 'lucide-react';

import { useLocale } from '#locale';
import type { FC } from '#types';

import { translate } from '../-i18n/docs.i18n';
import { DocsNavigation } from './DocsNavigation';
import { useSidebarActiveScroll } from './useSidebarActiveScroll';

type Props = { activePath?: string };

/**
 * Persistent left rail of the documentation navigation.
 *
 * The rail scrolls independently from the article so a long machine list never
 * hides the current page outline rendered in the right rail. It also scrolls
 * itself — and nothing else — to the link of the current document on entry.
 */
export const DocsSidebar: FC<Props> = ({ activePath }) => {
  const scrollRef = useSidebarActiveScroll(activePath);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <aside className='border-mono-line hidden lg:block lg:border-r'>
          <div
            ref={scrollRef}
            className='sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto px-5 pt-8 pb-12'
          >
            <Link
              to='/docs'
              className='group flex items-center gap-2.5 no-underline'
            >
              <span className='border-mono-orange-light/40 bg-mono-orange-light/10 flex h-8 w-8 items-center justify-center rounded-lg border'>
                <BookOpen className='text-mono-orange-light h-4 w-4' />
              </span>
              <span>
                <span className='text-mono-fg block font-mono text-sm font-bold tracking-tight'>
                  docs
                  <span className='text-mono-orange-light'>/app*</span>
                </span>
                <span className='text-mono-comment text-2xs block font-sans font-medium'>
                  {translate('sidebar.subtitle').to(locale)}
                </span>
              </span>
            </Link>

            <div className='mt-7'>
              <DocsNavigation activePath={activePath} />
            </div>
          </div>
        </aside>
      )}
    </LocaleC>
  );
};
