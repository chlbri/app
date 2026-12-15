import { Link } from '@tanstack/react-router';
import { ArrowUpRight, BookOpenText, ChevronRight } from 'lucide-react';
import { useEffect, useId, useState, type ReactNode } from 'react';

import {
  GUIDE_GROUPS,
  HELPER_GROUPS,
  MACHINE_DOC_GROUPS,
  entriesOfGroup,
  findGuide,
  isHelperGroup,
  machineGuide,
  type GuideEntry,
} from '#/content/guide';
import { translate as translateMachines } from '#/routes/machines/-i18n/machines.i18n';
import { cn } from '#/ui/cn';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { GROUP_LABEL_KEYS, translate } from '../-i18n/docs.i18n';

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

type GroupProps = {
  /** Human-facing label of the group. */
  label: string;
  /** Number of documents rendered inside the group. */
  count: number;
  /** Heading level, so nested groups keep the document outline consistent. */
  level?: 2 | 3;
  /** Whether the group contains the active document. */
  active?: boolean;
  children: ReactNode;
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
    // `Link` also marks ancestors with `aria-current`, so the rail needs its own
    // marker to reveal the link of the current document.
    'data-active': active ? '' : undefined,
  };

  if (entry.basePath === 'index') {
    return (
      <Link to='/docs' {...common}>
        {content}
      </Link>
    );
  }

  if (entry.basePath === 'machines') {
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
    <Link to='/docs/$pageId' params={{ pageId: entry.basePath }} {...common}>
      {content}
    </Link>
  );
};

/**
 * A foldable navigation group.
 *
 * Groups nest recursively: a group can contain other groups, and each one keeps
 * its own disclosure state. The group reopens automatically when the active
 * document moves into it, so the current page never stays hidden.
 */
const NavigationGroup: FC<GroupProps> = ({
  label,
  count,
  level = 2,
  active = false,
  children,
}) => {
  const [open, setOpen] = useState(true);
  const panelId = useId();
  const triggerId = `${panelId}-trigger`;

  useEffect(() => {
    if (active) setOpen(true);
  }, [active]);

  return (
    <section>
      <div className={level === 2 ? 'mb-2' : 'mt-3 mb-1'}>
        <button
          type='button'
          id={triggerId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(value => !value)}
          className='group hover:bg-mono-panel flex w-full cursor-pointer items-center justify-between gap-2 rounded-md py-1 pr-2 pl-3 text-left transition-colors'
        >
          <span
            className={cn(
              level === 2
                ? 'text-mono-fg font-sans text-xs font-bold tracking-wide'
                : 'text-mono-comment text-3xs font-mono tracking-[0.18em] uppercase',
            )}
          >
            {label}
          </span>
          <span className='flex shrink-0 items-center gap-1.5'>
            <span className='text-mono-comment text-3xs font-mono'>{count}</span>
            <ChevronRight
              aria-hidden='true'
              className={cn(
                'text-mono-comment h-3.5 w-3.5 transition-transform duration-200',
                open && 'rotate-90',
              )}
            />
          </span>
        </button>
      </div>

      <div
        id={panelId}
        role='group'
        aria-labelledby={triggerId}
        hidden={!open}
        className={level === 3 ? 'pl-2' : undefined}
      >
        {children}
      </div>
    </section>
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
  label,
}) => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const navLabel = label ?? translate('nav.label').to(locale);
        const families = translateMachines('families').to(locale);
        const overview = findGuide('machines', locale);
        const helperEntries = HELPER_GROUPS.flatMap(group =>
          entriesOfGroup(group, locale),
        );
        const helpersActive = helperEntries.some(
          entry => entry.basePath === activePath,
        );

        const isMachineActive = (slug: string) =>
          machineGuide(slug, locale)?.basePath === activePath;

        const machinesActive =
          overview?.basePath === activePath ||
          MACHINE_DOC_GROUPS.some(group =>
            group.machines.some(machine => isMachineActive(machine.slug)),
          );

        return (
          <nav aria-label={navLabel} className='space-y-7'>
            {GUIDE_GROUPS.filter(group => group !== 'machines').map(group => {
              if (isHelperGroup(group)) {
                // The helper groups are rendered once, nested inside the single
                // `Helpers` parent, at the position of the first helper group.
                if (group !== HELPER_GROUPS[0]) return null;

                return (
                  <NavigationGroup
                    key='helpers'
                    label={translate('groups.helpers').to(locale)}
                    count={helperEntries.length}
                    active={helpersActive}
                  >
                    {HELPER_GROUPS.map(helperGroup => {
                      const helperGroupEntries = entriesOfGroup(helperGroup, locale);

                      return (
                        <NavigationGroup
                          key={helperGroup}
                          label={translate(GROUP_LABEL_KEYS[helperGroup]).to(locale)}
                          count={helperGroupEntries.length}
                          level={3}
                          active={helperGroupEntries.some(
                            entry => entry.basePath === activePath,
                          )}
                        >
                          <ul className='space-y-0.5'>
                            {helperGroupEntries.map(entry => (
                              <li key={entry.basePath}>
                                <GuideLink
                                  entry={entry}
                                  active={entry.basePath === activePath}
                                  onNavigate={onNavigate}
                                  compact
                                />
                              </li>
                            ))}
                          </ul>
                        </NavigationGroup>
                      );
                    })}
                  </NavigationGroup>
                );
              }

              const entries = entriesOfGroup(group, locale);

              return (
                <NavigationGroup
                  key={group}
                  label={translate(GROUP_LABEL_KEYS[group]).to(locale)}
                  count={entries.length}
                  active={entries.some(entry => entry.basePath === activePath)}
                >
                  <ul className='space-y-0.5'>
                    {entries.map(entry => (
                      <li key={entry.basePath}>
                        <GuideLink
                          entry={entry}
                          active={entry.basePath === activePath}
                          onNavigate={onNavigate}
                        />
                      </li>
                    ))}
                  </ul>
                </NavigationGroup>
              );
            })}

            <NavigationGroup
              label={translate('groups.machines.label').to(locale)}
              count={MACHINE_DOC_GROUPS.reduce(
                (total, group) => total + group.machines.length,
                0,
              )}
              active={machinesActive}
            >
              {overview ? (
                <ul className='mb-1 space-y-0.5'>
                  <li>
                    <GuideLink
                      entry={overview}
                      active={overview.basePath === activePath}
                      onNavigate={onNavigate}
                    />
                  </li>
                </ul>
              ) : null}

              {MACHINE_DOC_GROUPS.map(group => (
                <NavigationGroup
                  key={group.family}
                  label={families[group.family].label}
                  count={group.machines.length}
                  level={3}
                  active={group.machines.some(machine =>
                    isMachineActive(machine.slug),
                  )}
                >
                  <ul className='space-y-0.5'>
                    {group.machines.map(machine => {
                      const entry = machineGuide(machine.slug, locale);
                      if (!entry) return null;

                      return (
                        <li key={machine.slug}>
                          <GuideLink
                            entry={entry}
                            active={entry.basePath === activePath}
                            onNavigate={onNavigate}
                            compact
                          />
                        </li>
                      );
                    })}
                  </ul>
                </NavigationGroup>
              ))}

              <Link
                to='/machines'
                className='text-mono-comment hover:text-mono-orange-light text-2xs mt-4 inline-flex items-center gap-1.5 px-3 font-mono transition-colors'
              >
                <BookOpenText className='h-3.5 w-3.5' />
                {translate('gallery').to(locale)}
                <ArrowUpRight className='h-3 w-3' />
              </Link>
            </NavigationGroup>
          </nav>
        );
      }}
    </LocaleC>
  );
};
