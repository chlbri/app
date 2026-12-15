import { createFileRoute, Link } from '@tanstack/react-router';
import {
  ArrowUpRight,
  BookOpenText,
  Boxes,
  Layers3,
  MousePointerClick,
} from 'lucide-react';
import { useState } from 'react';

import { cn } from '#/ui/cn';
import { useLocale } from '#locale';

import {
  ACCENT,
  MACHINE_FAMILIES,
  MACHINES,
  machinesOfFamily,
  type MachineFamily,
} from './-data';
import { translate } from './-i18n/machines.i18n';

const LINK_CLASS =
  'text-mono-orange-light font-semibold underline decoration-mono-orange-light/40 decoration-2 underline-offset-4 transition-colors hover:text-mono-yellow';

/**
 * Gallery index route at `/machines/`.
 *
 * Renders every example machine grouped by family, with filtering by family and
 * aggregate state and event counts in the header.
 *
 * @see -- type {@linkcode MachineFamily}
 */
export const Route = createFileRoute('/machines/')({
  head: () => ({
    meta: [
      { title: 'Machine examples — @bemedev/app*' },
      {
        name: 'description',
        content:
          'Twenty very different finite state machines, each with its own page, visual language and route-owned interpreter.',
      },
    ],
  }),
  component: () => {
    const { Locale: LocaleC } = useLocale();
    const [filter, setFilter] = useState<Filter>('all');
    const visibleFamilies =
      filter === 'all'
        ? MACHINE_FAMILIES
        : MACHINE_FAMILIES.filter(f => f === filter);

    return (
      <LocaleC>
        {locale => {
          const families = translate('families').to(locale);

          return (
            <div className='relative overflow-hidden'>
              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-0 opacity-[0.18]'
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(248,248,242,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(248,248,242,0.15) 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                  maskImage:
                    'radial-gradient(ellipse at 50% 0%, black 0%, transparent 72%)',
                }}
              />

              <div className='relative px-4 py-10 sm:px-8 sm:py-14'>
                <div className='mx-auto max-w-7xl'>
                  <header className='max-w-4xl'>
                    <div className='text-mono-orange-light flex items-center gap-2 font-mono text-xs tracking-widest uppercase'>
                      <Boxes className='h-4 w-4' />
                      {translate('gallery.kicker').to(locale)}
                    </div>

                    <h1 className='text-mono-fg mt-4 font-sans text-4xl leading-[0.98] font-extrabold tracking-tight sm:text-6xl lg:text-7xl'>
                      {translate('gallery.titleLead').to(locale)}
                      <br />
                      <span className='text-mono-orange-light'>
                        {translate('gallery.titleAccent').to(locale)}
                      </span>
                      {translate('gallery.titleTail').to(locale)}
                    </h1>

                    <p className='text-mono-dim mt-5 max-w-2xl font-sans text-base leading-relaxed sm:text-lg'>
                      {translate('gallery.description').to(locale)}
                    </p>

                    <p className='text-mono-comment mt-3 max-w-2xl font-sans text-sm leading-relaxed'>
                      {translate('gallery.theoryLead').to(locale)}
                      <Link to='/docs' className={LINK_CLASS}>
                        {translate('gallery.handbook').to(locale)}
                      </Link>
                      {translate('gallery.theoryMiddle').to(locale)}
                      <Link to='/' className={LINK_CLASS}>
                        {translate('gallery.overview').to(locale)}
                      </Link>
                      {translate('gallery.theoryTail').to(locale)}
                    </p>

                    <div className='mt-7 flex flex-wrap gap-2.5'>
                      <span className='border-mono-line bg-mono-panel/70 text-mono-dim inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs'>
                        <Layers3 className='text-mono-cyan h-3.5 w-3.5' />
                        {translate('stats.machines', {
                          machines: MACHINES.length,
                          states: STATE_COUNT,
                        }).to(locale)}
                      </span>
                      <span className='border-mono-line bg-mono-panel/70 text-mono-dim inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs'>
                        <MousePointerClick className='text-mono-green h-3.5 w-3.5' />
                        {translate('stats.events', { count: EVENT_COUNT }).to(
                          locale,
                        )}
                      </span>
                      <span className='border-mono-line bg-mono-panel/70 text-mono-dim inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs'>
                        <span className='bg-mono-orange-light h-2 w-2 rounded-full motion-safe:animate-pulse' />
                        {translate('stats.routeOwned').to(locale)}
                      </span>
                    </div>
                  </header>

                  <div className='border-mono-line mt-10 flex flex-wrap gap-2 border-t pt-6'>
                    <FilterChip
                      active={filter === 'all'}
                      onClick={() => setFilter('all')}
                    >
                      {translate('filters.all', { count: MACHINES.length }).to(
                        locale,
                      )}
                    </FilterChip>
                    {MACHINE_FAMILIES.map(family => (
                      <FilterChip
                        key={family}
                        active={filter === family}
                        onClick={() => setFilter(family)}
                      >
                        {families[family].label} · {machinesOfFamily(family).length}
                      </FilterChip>
                    ))}
                  </div>

                  <div className='mt-10 space-y-14'>
                    {visibleFamilies.map(family => {
                      const machines = machinesOfFamily(family);

                      return (
                        <section key={family} aria-labelledby={`family-${family}`}>
                          <div className='mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between'>
                            <div>
                              <p className='text-mono-comment text-2xs font-mono tracking-widest uppercase'>
                                {families[family].kicker}
                              </p>
                              <h2
                                id={`family-${family}`}
                                className='text-mono-fg font-sans text-2xl font-bold tracking-tight'
                              >
                                {families[family].label}
                              </h2>
                            </div>
                            <p className='text-mono-comment max-w-xl font-sans text-xs leading-relaxed'>
                              {families[family].description}
                            </p>
                          </div>

                          <div className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
                            {machines.map(machine => (
                              <MachineCard
                                key={machine.slug}
                                index={MACHINES.findIndex(
                                  m => m.slug === machine.slug,
                                )}
                                machine={machine}
                              />
                            ))}
                          </div>
                        </section>
                      );
                    })}
                  </div>

                  <aside className='border-mono-line bg-mono-panel/50 mt-16 rounded-2xl border p-6 sm:p-8'>
                    <p className='text-mono-orange-light text-2xs font-mono tracking-widest uppercase'>
                      {translate('aside.kicker').to(locale)}
                    </p>
                    <h2 className='text-mono-fg mt-2 font-sans text-xl font-bold tracking-tight'>
                      {translate('aside.title').to(locale)}
                    </h2>
                    <p className='text-mono-dim mt-2 max-w-3xl font-sans text-sm leading-relaxed'>
                      {translate('aside.bodyApiLead').to(locale)}
                      <code className='text-mono-yellow font-mono text-xs'>
                        service.send
                      </code>
                      {translate('aside.bodyApiMiddle').to(locale)}
                      <code className='text-mono-yellow font-mono text-xs'>
                        useService
                      </code>
                      {translate('aside.bodyApiTail').to(locale)}
                    </p>

                    <p className='text-mono-comment mt-3 max-w-3xl font-sans text-sm leading-relaxed'>
                      {translate('aside.quizLead').to(locale)}
                      <Link to='/q-a' className={LINK_CLASS}>
                        {translate('aside.qa').to(locale)}
                      </Link>
                      {translate('aside.quizMiddle').to(locale)}
                      <Link to='/quiz' className={LINK_CLASS}>
                        {translate('aside.quiz').to(locale)}
                      </Link>
                      {translate('aside.quizTail').to(locale)}
                    </p>
                  </aside>
                </div>
              </div>
            </div>
          );
        }}
      </LocaleC>
    );
  },
});

/**
 * Selected family filter, or `all` when the gallery is unfiltered.
 */
type Filter = MachineFamily | 'all';

/**
 * Total number of states across every machine in the gallery.
 */
const STATE_COUNT = MACHINES.reduce(
  (total, machine) => total + machine.states.length,
  0,
);

/**
 * Total number of typed events across every machine in the gallery.
 */
const EVENT_COUNT = MACHINES.reduce(
  (total, machine) => total + machine.events.length,
  0,
);

/**
 * Pill-shaped toggle used to filter the gallery by machine family.
 *
 * @param props - Component props.
 * @param props.active - Whether the chip represents the currently active filter.
 * @param props.children - Chip label content.
 * @param props.onClick - Callback invoked when the chip is activated.
 *
 * @returns A button exposing its pressed state through `aria-pressed`.
 */
function FilterChip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type='button'
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium transition-colors',
        active
          ? 'border-mono-orange-light/60 bg-mono-orange-light/15 text-mono-orange-light'
          : 'border-mono-line bg-mono-panel/60 text-mono-dim hover:border-mono-orange-light/30 hover:text-mono-fg',
      )}
    >
      {children}
    </button>
  );
}

/**
 * Catalog card linking to a single machine page.
 *
 * @param props - Component props.
 * @param props.index - Zero-based position used for the numbered badge.
 * @param props.machine - Machine metadata rendered in the card.
 *
 * @returns An accent-tinted link card summarising the machine.
 *
 * @see {@linkcode MACHINES}
 */
function MachineCard({
  index,
  machine,
}: {
  index: number;
  machine: (typeof MACHINES)[number];
}) {
  const { Locale: LocaleC } = useLocale();
  const accent = ACCENT[machine.accent];
  const Icon = machine.icon;

  return (
    <LocaleC>
      {locale => {
        const families = translate('families').to(locale);
        const titles = translate('titles').to(locale);
        const taglines = translate('taglines').to(locale);
        const descriptions = translate('descriptions').to(locale);
        const concepts = translate('concepts').to(locale);

        return (
          <article className='group border-mono-line bg-mono-panel/60 hover:border-mono-orange-light/40 relative flex flex-col overflow-hidden rounded-2xl border p-5 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-black/40'>
            <span
              aria-hidden='true'
              className={cn(
                'pointer-events-none absolute inset-x-0 top-0 h-32 bg-linear-to-b opacity-40 transition-opacity group-hover:opacity-80',
                accent.gradient,
              )}
            />

            <div className='relative flex items-start justify-between gap-3'>
              <div
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-xl border',
                  accent.border,
                  accent.bg,
                )}
              >
                <Icon className={cn('h-5 w-5', accent.text)} />
              </div>

              <span className='text-mono-comment text-2xs font-mono tracking-widest'>
                {String(index + 1).padStart(2, '0')}
              </span>
            </div>

            <div className='relative mt-4 flex-1'>
              <p
                className={cn(
                  'font-mono text-2xs tracking-widest uppercase',
                  accent.text,
                )}
              >
                {families[machine.family].label}
              </p>
              <h3 className='text-mono-fg mt-1 font-sans text-xl font-bold tracking-tight'>
                <Link
                  to={`/machines/${machine.slug}`}
                  className='hover:text-mono-orange-light transition-colors'
                >
                  {titles[machine.slug]}
                </Link>
              </h3>
              <p className='text-mono-dim mt-1 font-sans text-sm leading-snug font-medium'>
                {taglines[machine.slug]}
              </p>
              <p className='text-mono-comment mt-2 font-sans text-xs leading-relaxed'>
                {descriptions[machine.slug]}
              </p>
            </div>

            <div className='relative mt-4 flex flex-wrap gap-1.5'>
              {concepts[machine.slug].map(concept => (
                <span
                  key={concept}
                  className='border-mono-line bg-mono-bg/70 text-mono-comment text-3xs rounded-md border px-2 py-0.5 font-mono'
                >
                  {concept}
                </span>
              ))}
            </div>

            <div className='border-mono-line/70 relative mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3'>
              <Link
                to={`/machines/${machine.slug}`}
                className='text-mono-fg hover:text-mono-orange-light text-2xs inline-flex items-center gap-1.5 font-mono font-semibold transition-colors'
              >
                {translate('card.open').to(locale)}
                <ArrowUpRight className='h-3.5 w-3.5' />
              </Link>

              <Link
                to='/docs/machines/$machineId'
                params={{ machineId: machine.slug }}
                className='border-mono-cyan/30 bg-mono-cyan/10 text-mono-cyan hover:bg-mono-cyan/20 text-2xs inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono font-semibold transition-colors'
              >
                <BookOpenText className='h-3.5 w-3.5' />
                {translate('card.explanation').to(locale)}
              </Link>
            </div>

            <div className='text-mono-comment text-2xs relative mt-2 flex items-center gap-3 font-mono'>
              <span>
                {translate('card.states', { count: machine.states.length }).to(
                  locale,
                )}
              </span>
              <span aria-hidden='true'>·</span>
              <span>
                {translate('card.events', { count: machine.events.length }).to(
                  locale,
                )}
              </span>
            </div>
          </article>
        );
      }}
    </LocaleC>
  );
}
