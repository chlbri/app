import { useEffect, useRef } from 'react';

import type { GuideHeading } from '#/content/guide';
import type { OutlineService } from '#/machines/outline';

/**
 * Distance from the top of the viewport where a section counts as being read.
 *
 * It sits just below the `scroll-margin-top` of the markdown headings (6rem), so
 * a heading snapped into place by its anchor is already past the line, even
 * when the browser rounds the scroll position by a fraction of a pixel.
 */
const READING_LINE = 100;

/**
 * Feeds the scroll-spy machine with the section currently in view.
 *
 * The spy runs in the article of the page, so the headings it resolves are
 * mounted in the same commit. Running it from the layout would observe the
 * previous document, because the layout renders before the routed article.
 *
 * A section is active while its heading is the last one above the reading line,
 * which keeps the outline in sync with the paragraph being read — including at
 * the bottom of the page, where the last section can never scroll past the line.
 *
 * @param page - Canonical path of the document, so switching documents restarts
 * the spy even when two documents happen to share the same heading ids.
 * @param headings - Headings of the current document.
 * @param service - Machine service read by the outlines of the page.
 */
export const useActiveHeading = (
  page: string,
  headings: readonly GuideHeading[],
  service: OutlineService,
) => {
  const key = headings.map(heading => heading.id).join('|');
  const published = useRef<string | undefined>(undefined);

  useEffect(() => {
    const publish = (active?: string) => {
      const marker = `${page}:${active ?? ''}`;
      if (published.current === marker) return;

      published.current = marker;
      service.send({ type: 'SET', payload: { page, active: active ?? '' } });
    };

    const elements = headings
      .map(heading => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => Boolean(element));

    if (!elements.length) {
      publish(headings[0]?.id);
      return;
    }

    let frame = 0;

    const update = () => {
      frame = 0;

      const scrollable = document.documentElement.scrollHeight - window.innerHeight;

      if (scrollable > 0 && window.scrollY >= scrollable - 2) {
        const last = elements[elements.length - 1];
        if (last) publish(last.id);
        return;
      }

      let current = elements[0]?.id;

      for (const element of elements) {
        if (element.getBoundingClientRect().top > READING_LINE) break;
        current = element.id;
      }

      if (current) publish(current);
    };

    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
    // `page` and `key` capture the document; `headings` is stable metadata.
  }, [page, key, service]);
};
