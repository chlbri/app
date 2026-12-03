import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';

import type { GuideHeading } from '#/content/guide';

/**
 * Subscribes an outline to the scroll-spy machine.
 *
 * The machine also stores the document of the marker, so a heading of the
 * previous page is never shown as active while the next article mounts.
 *
 * @param page - Canonical path of the rendered document.
 * @param headings - Headings of the rendered document.
 *
 * @returns The active heading id, falling back to the first heading of the
 * document before the article publishes its position.
 */
export const useOutlineActive = (
  page: string | undefined,
  headings: readonly GuideHeading[],
) => {
  const service = useRouteContext({
    from: '/docs',
    select: state => state.outlineService,
  });

  const hooks = useService(service);

  const active = hooks.state({
    selector: ({ context }) =>
      context.page === page ? context.active : headings[0]?.id,
  });

  return active;
};
