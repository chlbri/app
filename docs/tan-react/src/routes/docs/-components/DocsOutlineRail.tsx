import type { GuideHeading } from '#/content/guide';
import type { FC } from '#types';

import { DocsOutline } from './DocsOutline';

type Props = { headings?: readonly GuideHeading[]; title?: string };

/**
 * Right rail: the outline of the page currently being read.
 *
 * Keeping it in its own sticky column means the current page structure stays
 * visible even when the global navigation is long (the machine catalog lists
 * twenty walkthroughs).
 */
export const DocsOutlineRail: FC<Props> = ({ headings, title }) => {
  if (!headings?.length) return null;

  return (
    <aside className='border-mono-line hidden lg:block lg:border-l'>
      <div className='sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto px-4 pt-8 pb-12'>
        <DocsOutline headings={headings} title={title} variant='rail' />
      </div>
    </aside>
  );
};
