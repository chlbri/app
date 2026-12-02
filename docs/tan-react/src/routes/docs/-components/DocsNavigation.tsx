import { Link } from '@tanstack/react-router';
import { ArrowUpRight, BookOpenText } from 'lucide-react';

import {
  GUIDE_GROUPS,
  GUIDE_GROUP_META,
  MACHINE_DOC_GROUPS,
  entriesOfGroup,
  findGuide,
  machineGuide,
  type GuideEntry,
} from '#/content/guide';
import { cn } from '#/ui/cn';
import type { FC } from '#types';

type NavigationProps = {
  /** Canonical path of the active document. */
  activePath?: string;
  /** Called after a navigation link is activated. */
  onNavigate?: () => void;
  /** Accessible name of the navigation landmark. */
  label?: string;
};

type LinkProps = {
  entry: GuideEntry;
  active: boolean;
  onNavigate?: () => void;
  compact?: boolean;
};

/**
 * Renders one guide entry as a typed, active-aware link.
 *
 * Each route shape is selected explicitly so TanStack Router can keep the
 * `to`/`params` pair checked at compile time.
 */
const GuideLink: FC<LinkProps> = ({
  entry,
  active,
  onNavigate,
  compact = false,
}) => {
  const className = cn(
    'group relative flex items-center justify-between gap-2 rounded-lg py-1.5 pr-2 pl-3 transition-colors',
    compact ? 'text-xs' : 'text-[0.8125rem]',
    active
      ? 'bg-mono-orange-light/10 text-mono-orange-light font-semibold'
      : 'text-mono-dim hover:bg-mono-panel hover:text-mono-fg',
  );

  const content = (
    <>
      <span
        aria-hidden='true'
        className={cn(
          'absolute left-0 h-4 w-px rounded-full transition-colors',
          active
            ? 'bg-mono-orange-light'
            : 'bg-transparent group-hover:bg-mono-line',
        )}
      />
      <span className='truncate'>{entry.title}</span>
      {active ? (
        <span className='bg-mono-orange-light h-1.5 w-1.5 shrink-0 rounded-full' />
      ) : null}
    </>
  );

  const common = {
    onClick: onNavigate,
    className,
    'aria-current': active ? ('page' as const) : undefined,
  };

  if (entry._meta.path === 'index') {
    return (
      <Link to='/docs' {...common}>
        {content}
      </Link>
    );
  }

  if (entry._meta.path === 'machines') {
    return (
      <Link to='/docs/machines' {...common}>
        {content}
      </Link>
    );
  }

  if (entry.machine) {
    return (
      <Link
        to='/docs/machines/$machineId'
        params={{ machineId: entry.machine }}
        {...common}
      >
        {content}
      </Link>
    );
  }

  return (
    <Link to='/docs/$pageId' params={{ pageId: entry._meta.path }} {...common}>
      {content}
    </Link>
  );
};

/**
 * The documentation navigation tree.
 *
 * Shared by the desktop rail and the mobile disclosure menu. The machine
 * walkthroughs are grouped by the same families used by the live gallery.
 */
export const DocsNavigation: FC<NavigationProps> = ({
  activePath,
  onNavigate,
  label = 'Documentation',
}) => {
  return (
    <nav aria-label={label} className='space-y-7'>
      {GUIDE_GROUPS.filter(group => group !== 'machines').map(group => {
        const meta = GUIDE_GROUP_META[group];
        const entries = entriesOfGroup(group);

        return (
          <section key={group}>
            <div className='mb-2 flex items-baseline justify-between gap-2 px-3'>
              <h2 className='text-mono-fg font-sans text-xs font-bold tracking-wide'>
                {meta.label}
              </h2>
              <span className='text-mono-comment text-3xs font-mono'>
                {entries.length}
              </span>
            </div>
            <ul className='space-y-0.5'>
              {entries.map(entry => (
                <li key={entry._meta.path}>
                  <GuideLink
                    entry={entry}
                    active={entry._meta.path === activePath}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section>
        <div className='mb-2 flex items-baseline justify-between gap-2 px-3'>
          <h2 className='text-mono-fg font-sans text-xs font-bold tracking-wide'>
            {GUIDE_GROUP_META.machines.label}
          </h2>
          <span className='text-mono-comment text-3xs font-mono'>
            {MACHINE_DOC_GROUPS.reduce(
              (total, group) => total + group.machines.length,
              0,
            )}
          </span>
        </div>

        {(() => {
          const overview = findGuide('machines');
          return overview ? (
            <ul className='mb-1 space-y-0.5'>
              <li>
                <GuideLink
                  entry={overview}
                  active={overview._meta.path === activePath}
                  onNavigate={onNavigate}
                />
              </li>
            </ul>
          ) : null;
        })()}

        <ul className='space-y-0.5'>
          {MACHINE_DOC_GROUPS.map(group => (
            <li key={group.family}>
              <p className='text-mono-comment text-3xs mt-3 mb-1 px-3 font-mono tracking-[0.18em] uppercase'>
                {group.meta.label}
              </p>
              <ul className='space-y-0.5'>
                {group.machines.map(machine => {
                  const entry = machineGuide(machine.slug);
                  if (!entry) return null;

                  return (
                    <li key={machine.slug}>
                      <GuideLink
                        entry={entry}
                        active={entry._meta.path === activePath}
                        onNavigate={onNavigate}
                        compact
                      />
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>

        <Link
          to='/machines'
          className='text-mono-comment hover:text-mono-orange-light text-2xs mt-4 inline-flex items-center gap-1.5 px-3 font-mono transition-colors'
        >
          <BookOpenText className='h-3.5 w-3.5' />
          Open the live gallery
          <ArrowUpRight className='h-3 w-3' />
        </Link>
      </section>
    </nav>
  );
};
