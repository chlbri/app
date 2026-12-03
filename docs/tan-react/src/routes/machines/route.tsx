import {
  createFileRoute,
  Outlet,
  useRouter,
  useRouterState,
} from '@tanstack/react-router';

import type { MachineTo } from './-components/MachineFooter';
import { MachineFooter } from './-components/MachineFooter';

/**
 * Matches a `/machines/<slug>` pathname and captures the slug.
 */
const MACHINE_PATH = /^\/machines\/([^/]+)\/?$/;

/**
 * Resolves the alphabetical previous and next machine routes for the current
 * pathname.
 *
 * @returns The neighbouring machine links, or `undefined` values when the
 * current pathname is not a machine detail page.
 */
const useHooks = () => {
  const router = useRouter();
  const pathname = useRouterState({ select: s => s.location.pathname });

  const machines = Object.values(router.routesByPath)
    .flatMap(route => {
      const slug = MACHINE_PATH.exec(route.fullPath)?.[1];
      const title = route.options.staticData?.title;
      return slug && title
        ? [{ slug, title, to: route.fullPath.replace(/\/$/, '') as MachineTo }]
        : [];
    })
    .sort((a, b) => a.title.localeCompare(b.title, 'en'));

  const slug = MACHINE_PATH.exec(pathname)?.[1];
  const index = machines.findIndex(machine => machine.slug === slug);
  const current = index >= 0 ? machines[index] : undefined;
  const previous = current
    ? machines[(index - 1 + machines.length) % machines.length]
    : undefined;
  const next = current ? machines[(index + 1) % machines.length] : undefined;

  return { previous, next, current };
};

/**
 * Layout route for every page under `/machines`.
 *
 * Reads the current pathname from the router state and collects the machine
 * routes from the router's route map. Each machine route declares its display
 * name through the TanStack `staticData` option, so the footer can navigate to
 * the previous and next machine without importing a catalog.
 *
 * Routes are ordered alphabetically by name.
 *
 * @see {@linkcode MachineFooter}
 */
export const Route = createFileRoute('/machines')({
  component: () => {
    const { previous, next, current } = useHooks();

    return (
      <div className='flex flex-1 flex-col'>
        <div className='flex grow flex-col'>
          <Outlet />
        </div>
        {previous && next && current ? (
          <MachineFooter previous={previous} next={next} current={current} />
        ) : null}
      </div>
    );
  },
});
