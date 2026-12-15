import type { FileRouteTypes } from '@tanstack/react-router';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, BookOpenText } from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machines.i18n';
import { useLocale } from '#locale';
import type { FC } from '#types';

/**
 * Route paths that point at a machine detail page.
 */
export type MachineTo = Extract<FileRouteTypes['to'], `/machines/${string}`>;

/**
 * A neighbouring machine route and its display name.
 */
type MachineLink = { to: MachineTo; title: string; slug: string };

/**
 * Neutral previous/next navigation shared by every machine page.
 *
 * Rendered by the `/machines` layout route, which reads the machine routes and
 * their `staticData` titles from the router and picks the alphabetical
 * neighbours of the current page. It also links to the matching deep
 * explanation under `/docs/machines`.
 *
 * @param props - Component props.
 * @param props.previous - Machine before the current one, alphabetically.
 * @param props.next - Machine after the current one, alphabetically.
 * @param props.current - Machine currently displayed.
 *
 * @returns A navigation bar linking to the previous, next, explained and index
 * pages.
 */
export const MachineFooter: FC<{
  previous: MachineLink;
  next: MachineLink;
  current: MachineLink;
}> = ({ previous, next, current }) => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const titles = translate('titles').to(locale);

        return (
          <nav
            aria-label={translate('footer.navAria').to(locale)}
            className='z-30 border-white/10 bg-[#171812] px-4 py-3 sm:px-8'
          >
            <div className='mx-auto mt-3 mb-5 flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center'>
              <Link
                to='/docs/machines/$machineId'
                params={{ machineId: current.slug }}
                className='border-mono-orange-light/40 bg-mono-orange-light/10 text-mono-orange-light hover:bg-mono-orange-light/20 inline-flex items-center gap-2 rounded-xl border px-4 py-1.5 font-mono text-xs font-semibold transition-colors'
              >
                <BookOpenText className='h-3.5 w-3.5' />
                {translate('footer.how').to(locale)}
              </Link>
            </div>

            <div className='mx-auto grid max-w-6xl grid-cols-1 gap-3 sm:grid-cols-2'>
              <Link
                to={previous.to}
                className='group hover:border-mono-orange-light/40 flex items-center gap-5 rounded-xl border border-white/10 bg-white/3 px-4 py-2 transition hover:bg-white/6'
              >
                <ArrowLeft className='text-mono-orange-light h-5 w-5 shrink-0 transition-transform group-hover:-translate-x-1' />
                <span className='min-w-0'>
                  <span className='text-mono-comment text-2xs block font-mono tracking-widest uppercase'>
                    {translate('footer.previous').to(locale)}
                  </span>
                  <span className='text-mono-fg block truncate font-sans text-sm font-semibold'>
                    {titles[previous.slug as keyof typeof titles] ?? previous.title}
                  </span>
                </span>
              </Link>

              <Link
                to={next.to}
                className='group hover:border-mono-orange-light/40 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/3 px-4 py-2 pl-6 text-right transition hover:bg-white/6'
              >
                <span className='flex min-w-0 flex-col text-start'>
                  <span className='text-mono-comment text-2xs font-mono tracking-widest uppercase'>
                    {translate('footer.next').to(locale)}
                  </span>
                  <span className='text-mono-fg truncate font-sans text-sm font-semibold'>
                    {titles[next.slug as keyof typeof titles] ?? next.title}
                  </span>
                </span>
                <ArrowRight className='text-mono-orange-light h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1' />
              </Link>
            </div>

            <div className='mx-auto mt-3 flex max-w-6xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center'>
              <Link
                to='/machines'
                className='text-mono-comment hover:text-mono-orange-light inline-flex items-center gap-2 font-mono text-xs transition-colors'
              >
                <ArrowLeft className='h-3.5 w-3.5' />{' '}
                {translate('footer.all').to(locale)}
              </Link>
            </div>
          </nav>
        );
      }}
    </LocaleC>
  );
};
