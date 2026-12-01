import { Link } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect } from 'react';

import { getMachineNeighbours } from '#/machines/catalog';
import type { FC } from '#types';

/**
 * Structural contract for a route-owned machine service.
 *
 * The gallery only needs the current status plus lifecycle methods to start
 * and stop a session around the component lifetime.
 */
type ManagedService = { status: string; start: () => void; stop: () => void };

// const RUNNING = new Set(['started', 'busy', 'working', 'paused', 'sending', 'idle']);

/**
 * Starts a route-owned service on mount and stops it on unmount.
 *
 * The service is created by the route's `beforeLoad` and lives in the route
 * context, so navigation creates and destroys a complete machine session.
 *
 * @param service - Route-owned service to start on mount and stop on unmount.
 *
 * @see -- type {@linkcode ManagedService}
 */
export const useStartMachine = (service: ManagedService) => {
  useEffect(() => {
    service.start();
    return service.stop;
  }, [service]);
};

/**
 * Neutral previous/next navigation shared by every machine page.
 * Placed after each themed page so the site-wide chrome stays consistent.
 *
 * @param props - Component props.
 * @param props.slug - Machine slug used to resolve its gallery neighbours.
 *
 * @returns A navigation bar linking to the previous, next and index pages.
 *
 * @see {@linkcode getMachineNeighbours}
 */
export const MachineFooter: FC<{ slug: string }> = ({ slug }) => {
  const { previous, next } = getMachineNeighbours(slug);

  return (
    <nav
      aria-label='Machine gallery navigation'
      className='border-white/10 bg-[#171812] px-4 py-8 sm:px-8'
    >
      <div className='mx-auto grid max-w-6xl grid-cols-1 gap-3 sm:grid-cols-2'>
        {previous ? (
          <Link
            to='/machines/$machineId'
            params={{ machineId: previous.slug }}
            className='group hover:border-mono-orange-light/40 flex items-center gap-3 rounded-xl border border-white/10 bg-white/3 p-4 transition hover:bg-white/6'
          >
            <ArrowLeft className='text-mono-orange-light h-5 w-5 shrink-0 transition-transform group-hover:-translate-x-1' />
            <span className='min-w-0'>
              <span className='text-mono-comment text-2xs block font-mono tracking-widest uppercase'>
                Previous machine
              </span>
              <span className='text-mono-fg block truncate font-sans text-sm font-semibold'>
                {previous.title}
              </span>
            </span>
          </Link>
        ) : (
          <span />
        )}

        {next ? (
          <Link
            to='/machines/$machineId'
            params={{ machineId: next.slug }}
            className='group hover:border-mono-orange-light/40 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/3 p-4 text-right transition hover:bg-white/6'
          >
            <span className='min-w-0'>
              <span className='text-mono-comment text-2xs block font-mono tracking-widest uppercase'>
                Next machine
              </span>
              <span className='text-mono-fg block truncate font-sans text-sm font-semibold'>
                {next.title}
              </span>
            </span>
            <ArrowRight className='text-mono-orange-light h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1' />
          </Link>
        ) : null}
      </div>

      <div className='mx-auto mt-6 max-w-6xl text-center'>
        <Link
          to='/machines'
          className='text-mono-comment hover:text-mono-orange-light inline-flex items-center gap-2 font-mono text-xs transition-colors'
        >
          <ArrowLeft className='h-3.5 w-3.5' /> All twenty machines
        </Link>
      </div>
    </nav>
  );
};
