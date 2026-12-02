import { useEffect, useState } from 'react';

import type { GuideHeading } from '#/content/guide';

/**
 * Tracks which section heading is currently in view.
 *
 * The outline is rendered from the document metadata, so it is available on the
 * server. The observer only adds the active marker once the page is interactive.
 *
 * @param headings - Headings of the current document.
 *
 * @returns The id of the heading closest to the top of the viewport.
 */
export const useActiveHeading = (headings: readonly GuideHeading[]) => {
  const key = headings.map(heading => heading.id).join('|');
  const [active, setActive] = useState<string | undefined>(headings[0]?.id);

  useEffect(() => {
    setActive(headings[0]?.id);

    const elements = headings
      .map(heading => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => Boolean(element));

    if (!elements.length || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-88px 0px -62% 0px', threshold: [0, 1] },
    );

    elements.forEach(element => observer.observe(element));
    return () => observer.disconnect();
    // `key` captures the ordered ids; `headings` itself is a stable metadata object.
  }, [key]);

  return active;
};
