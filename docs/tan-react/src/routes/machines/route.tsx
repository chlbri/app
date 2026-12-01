import { createFileRoute, Outlet, useRouterState } from '@tanstack/react-router';

import { getMachineMeta } from '#/machines/catalog';

import { MachineFooter } from './-components/MachineFooter';

/**
 * Resolves the machine slug from a `/machines/<slug>` pathname.
 *
 * @param pathname - Current router pathname.
 *
 * @returns The slug of a known machine detail page, otherwise `undefined`.
 *
 * @see {@linkcode getMachineMeta}
 */
const machineSlugFrom = (pathname: string) => {
  const slug = /^\/machines\/([^/]+)\/?$/.exec(pathname)?.[1];
  return slug && getMachineMeta(slug) ? slug : undefined;
};

/**
 * Layout route for every page under `/machines`.
 *
 * Renders the child route outlet followed by the shared gallery footer. The
 * footer only appears on machine detail pages, where the first segment below
 * `/machines` resolves to a machine declared in the catalog.
 *
 * @see {@linkcode MachineFooter}
 */
export const Route = createFileRoute('/machines')({
  component: function MachinesLayoutRoute() {
    const slug = useRouterState({
      select: state => machineSlugFrom(state.location.pathname),
    });

    return (
      <>
        <Outlet />
        {slug ? <MachineFooter slug={slug} /> : null}
      </>
    );
  },
});
