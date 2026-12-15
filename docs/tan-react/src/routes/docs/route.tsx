import { createFileRoute, Outlet, useRouterState } from '@tanstack/react-router';

import { findGuideByPathname } from '#/content/guide';
import { createOutlineService } from '#/machines/outline';
import { cn } from '#/ui/cn';
import { useLocale } from '#locale';

import { DocsMobileMenu } from './-components/DocsMobileMenu';
import { DocsOutlineRail } from './-components/DocsOutlineRail';
import { DocsSidebar } from './-components/DocsSidebar';

/**
 * Layout route of the `/docs` section.
 *
 * On large screens it is a three-column layout:
 *
 * 1. the global documentation navigation, grouped by reading path;
 * 2. the article;
 * 3. the outline of the current page, extracted at build time from its
 *    `h2`/`h3` headings.
 *
 * Below `lg`, the navigation and outline collapse into a disclosure menu.
 */
export const Route = createFileRoute('/docs')({
  context: () => ({ outlineService: createOutlineService() }),

  head: () => ({
    meta: [
      { title: 'Documentation — @bemedev/app*' },
      {
        name: 'description',
        content:
          'The handbook of the @bemedev/app* family: concepts, runtime flows and one deep walkthrough per example machine.',
      },
    ],
  }),

  component: () => {
    const { Locale: LocaleC } = useLocale();
    const pathname = useRouterState({ select: s => s.location.pathname });

    return (
      <LocaleC>
        {locale => {
          const entry = findGuideByPathname(pathname, locale);
          const hasOutline = Boolean(entry?.headings.length);

          return (
            <div className='relative'>
              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-0 opacity-[0.14]'
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(248,248,242,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(248,248,242,0.12) 1px, transparent 1px)',
                  backgroundSize: '44px 44px',
                  maskImage:
                    'radial-gradient(ellipse at 20% 0%, black 0%, transparent 68%)',
                }}
              />

              <div
                className={cn(
                  'relative mx-auto max-w-376 lg:grid',
                  hasOutline
                    ? 'lg:grid-cols-[17rem_minmax(0,1fr)_12rem] xl:grid-cols-[18rem_minmax(0,1fr)_13rem]'
                    : 'lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)]',
                )}
              >
                <DocsSidebar activePath={entry?.basePath} />

                <div className='min-w-0'>
                  <DocsMobileMenu
                    activePath={entry?.basePath}
                    headings={entry?.headings}
                    title={entry?.title}
                  />

                  <div className='mx-auto max-w-4xl px-4 py-10 sm:px-8 lg:px-10 lg:py-14'>
                    <Outlet />
                  </div>
                </div>

                <DocsOutlineRail
                  page={entry?.basePath}
                  headings={entry?.headings}
                  title={entry?.title}
                />
              </div>
            </div>
          );
        }}
      </LocaleC>
    );
  },
});
