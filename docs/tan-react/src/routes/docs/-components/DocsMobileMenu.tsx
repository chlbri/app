import { ChevronDown, Menu } from 'lucide-react';

import type { GuideHeading } from '#/content/guide';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { translate } from '../-i18n/docs.i18n';
import { DocsNavigation } from './DocsNavigation';
import { DocsOutline } from './DocsOutline';
import { useOutlineActive } from './useOutlineActive';

type Props = {
  activePath?: string;
  headings?: readonly GuideHeading[];
  title?: string;
};

/**
 * Mobile counterpart of {@linkcode DocsSidebar}.
 *
 * A native disclosure keeps the menu keyboard-accessible, and the same
 * navigation/outline components are reused so both layouts stay in sync.
 */
export const DocsMobileMenu: FC<Props> = ({ activePath, headings, title }) => {
  const active = useOutlineActive(activePath, headings ?? []);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const menuLabel = translate('nav.menu').to(locale);

        return (
          <details className='group border-mono-line bg-mono-panel/40 mx-4 mt-4 rounded-xl border lg:hidden'>
            <summary className='flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden'>
              <span className='flex items-center gap-2'>
                <Menu className='text-mono-orange-light h-4 w-4' />
                <span className='text-mono-fg font-mono text-xs font-semibold tracking-widest uppercase'>
                  {menuLabel}
                </span>
              </span>
              <ChevronDown className='text-mono-comment h-4 w-4 transition-transform group-open:rotate-180' />
            </summary>

            <div className='border-mono-line border-t px-4 pt-5 pb-6'>
              <DocsNavigation activePath={activePath} label={menuLabel} />
              {headings?.length ? (
                <DocsOutline headings={headings} active={active} title={title} />
              ) : null}
            </div>
          </details>
        );
      }}
    </LocaleC>
  );
};
