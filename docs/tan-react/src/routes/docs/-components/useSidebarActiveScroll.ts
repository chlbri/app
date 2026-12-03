import { useRouter } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';

/** Breathing room kept between the active link and the edges of the rail. */
const EDGE_PADDING = 24;

/**
 * Scrolls the navigation rail to the link of the current document on entry.
 *
 * The rail owns its own scroll container, so the scroll is written straight to
 * that container instead of going through `scrollIntoView`, which would also
 * move the window and the article away from the top of the page.
 *
 * The link is centered when it is out of view and left untouched when it is
 * already readable, so switching between neighbouring documents does not move
 * the rail for no reason.
 *
 * The reveal also runs on the router's `onRendered` event: the scroll
 * restoration tracks every scroll container it sees and replays the rail's
 * previous offset after a navigation, which would otherwise hide the link of
 * the page being opened.
 *
 * @param activePath - Canonical path of the current document, so every page
 *   change (and the first mount) reveals the matching link.
 */
export const useSidebarActiveScroll = (activePath?: string) => {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!activePath) return;

    const reveal = () => {
      const container = ref.current;
      if (!container || !container.clientHeight) return;

      const link = container.querySelector<HTMLElement>('[data-active]');
      // A link inside a collapsed group has no box to measure yet.
      if (!link?.getClientRects().length) return;

      const box = container.getBoundingClientRect();
      const linkBox = link.getBoundingClientRect();
      const offset = linkBox.top - box.top + container.scrollTop;

      const visible = offset - EDGE_PADDING >= container.scrollTop;
      const readable =
        offset + linkBox.height + EDGE_PADDING <=
        container.scrollTop + container.clientHeight;

      if (visible && readable) return;

      const centered = offset - (container.clientHeight - linkBox.height) / 2;
      const max = container.scrollHeight - container.clientHeight;

      // `html` sets `scroll-behavior: smooth`, which is inherited; the reveal
      // must land on entry instead of animating under the reader.
      container.scrollTo({
        top: Math.min(Math.max(centered, 0), max),
        behavior: 'instant',
      });
    };

    const frame = window.requestAnimationFrame(reveal);
    const unsubscribe = router.subscribe('onRendered', reveal);

    return () => {
      window.cancelAnimationFrame(frame);
      unsubscribe();
    };
  }, [activePath, router]);

  return ref;
};
