import { Link, useRouteContext } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Clock,
  ExternalLink,
  PlayCircle,
} from 'lucide-react';

import {
  guideNeighbours,
  guideReadingTime,
  isHelperGroup,
  machineOfGuide,
  type GuideEntry,
} from '#/content/guide';
import { ACCENT } from '#/routes/machines/-data';
import { translate as translateMachines } from '#/routes/machines/-i18n/machines.i18n';
import { cn } from '#/ui/cn';
import { InstallTabs } from '#/ui/components/InstallTabs';
import { Markdown } from '#/ui/components/Markdown';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { GROUP_KICKER_KEYS, GROUP_LABEL_KEYS, translate } from '../-i18n/docs.i18n';
import { useActiveHeading } from './useActiveHeading';

type Props = { entry: GuideEntry };

type NeighbourProps = { direction: 'previous' | 'next'; entry: GuideEntry };

const Neighbour: FC<NeighbourProps> = ({ direction, entry }) => {
  const isNext = direction === 'next';
  const { Locale: LocaleC } = useLocale();

  const common = {
    className: cn(
      'border-mono-line bg-mono-panel/50 hover:border-mono-orange-light/40 hover:bg-mono-panel group flex flex-col gap-1 rounded-xl border p-4 transition-colors',
      isNext ? 'text-right' : '',
    ),
  };

  const content = (
    <LocaleC>
      {locale => (
        <>
          <span className='text-mono-comment text-2xs font-mono tracking-widest uppercase'>
            {translate(isNext ? 'article.next' : 'article.previous').to(locale)}
          </span>
          <span className='text-mono-fg group-hover:text-mono-orange-light inline-flex items-center gap-2 font-sans text-sm font-semibold transition-colors'>
            {!isNext ? <ArrowLeft className='h-4 w-4 shrink-0' /> : null}
            <span className='flex-1'>{entry.title}</span>
            {isNext ? <ArrowRight className='h-4 w-4 shrink-0' /> : null}
          </span>
        </>
      )}
    </LocaleC>
  );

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
 * Renders a guide document: its hero header, optional machine banner, compiled
 * markdown body and the previous/next pagination.
 *
 * The outline of the page is rendered by the `/docs` layout from the same
 * document metadata, so the article and the outline can never drift apart. The
 * article also reports the section being read to that outline.
 */
export const GuideArticle: FC<Props> = ({ entry }) => {
  const service = useRouteContext({
    from: '/docs',
    select: state => state.outlineService,
  });

  useActiveHeading(entry.basePath, entry.headings, service);
  const { Locale: LocaleC } = useLocale();
  const isHelper = isHelperGroup(entry.group);
  const machine = machineOfGuide(entry);
  const accent = ACCENT[machine?.accent ?? 'orange'];
  const Icon = machine?.icon;
  const { previous, next } = guideNeighbours(entry);
  const isIndex = entry.basePath === 'index';
  const isMachineIndex = entry.basePath === 'machines';
  const editPath = entry.basePath === 'machines' ? 'machines/index' : entry.basePath;

  return (
    <LocaleC>
      {locale => {
        const families = translateMachines('families').to(locale);
        const taglines = translateMachines('taglines').to(locale);
        const concepts = translateMachines('concepts').to(locale);
        const groupLabel = translate(GROUP_LABEL_KEYS[entry.group]).to(locale);
        const groupKicker = translate(GROUP_KICKER_KEYS[entry.group]).to(locale);

        return (
          <article className='min-w-0'>
            <nav
              aria-label={translate('article.breadcrumb').to(locale)}
              className='text-mono-comment text-2xs flex flex-wrap items-center gap-1.5 font-mono'
            >
              <Link
                to='/docs'
                className='hover:text-mono-orange-light transition-colors'
              >
                docs
              </Link>
              {!isIndex ? (
                <>
                  <ChevronRight aria-hidden='true' className='h-3 w-3' />
                  {isHelper ? (
                    <>
                      <span>{translate('groups.helpers').to(locale)}</span>
                      <ChevronRight aria-hidden='true' className='h-3 w-3' />
                    </>
                  ) : null}
                  <span>{groupLabel}</span>
                  {!isMachineIndex ? (
                    <>
                      <ChevronRight aria-hidden='true' className='h-3 w-3' />
                      <span className='text-mono-dim'>{entry.title}</span>
                    </>
                  ) : null}
                </>
              ) : null}
            </nav>

            <header className='mt-7'>
              <p
                className={cn(
                  'font-mono text-xs tracking-[0.3em] uppercase',
                  accent.text,
                )}
              >
                {groupKicker}
              </p>
              <h1 className='text-mono-fg mt-3 font-sans text-4xl leading-[1.02] font-extrabold tracking-tight sm:text-5xl'>
                {entry.title}
              </h1>
              <p className='text-mono-dim mt-4 max-w-2xl font-sans text-base leading-relaxed'>
                {entry.summary}
              </p>

              <div className='text-mono-comment text-2xs mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono'>
                <span className='border-mono-line bg-mono-panel/60 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1'>
                  {groupLabel}
                </span>
                <span className='inline-flex items-center gap-1.5'>
                  <Clock className='h-3 w-3' />
                  {translate('article.readTime', {
                    count: guideReadingTime(entry.content),
                  }).to(locale)}
                </span>
                <span>
                  {translate('article.sections', {
                    count: entry.headings.length,
                  }).to(locale)}
                </span>
                {entry.tags.length ? (
                  <span className='inline-flex flex-wrap items-center gap-1.5'>
                    {entry.tags.map(tag => (
                      <span
                        key={tag}
                        className='border-mono-line text-mono-dim rounded border px-1.5 py-0.5'
                      >
                        {tag}
                      </span>
                    ))}
                  </span>
                ) : null}
              </div>
            </header>

            {machine && Icon ? (
              <aside
                className={cn(
                  'mt-9 overflow-hidden rounded-2xl border p-5 sm:p-6',
                  accent.border,
                  accent.soft,
                )}
              >
                <div className='flex flex-wrap items-center justify-between gap-4'>
                  <div className='flex items-center gap-3'>
                    <span
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
                        accent.border,
                        accent.bg,
                      )}
                    >
                      <Icon className={cn('h-5 w-5', accent.text)} />
                    </span>
                    <div>
                      <p className='text-mono-comment text-2xs font-mono tracking-widest uppercase'>
                        {families[machine.family].label}
                      </p>
                      <p className='text-mono-fg mt-0.5 font-sans text-sm font-semibold'>
                        {translateMachines('card.states', {
                          count: machine.states.length,
                        }).to(locale)}{' '}
                        ·{' '}
                        {translateMachines('card.events', {
                          count: machine.events.length,
                        }).to(locale)}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/machines/${machine.slug}`}
                    className='border-mono-orange-light/50 bg-mono-orange-light/10 text-mono-orange-light hover:bg-mono-orange-light/20 inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-xs font-semibold transition-colors'
                  >
                    <PlayCircle className='h-4 w-4' />
                    {translate('article.openMachine').to(locale)}
                    <ArrowUpRight className='h-3.5 w-3.5' />
                  </Link>
                </div>

                <p className='text-mono-dim mt-4 font-sans text-sm leading-relaxed'>
                  {taglines[machine.slug] ?? machine.tagline}
                </p>

                <div className='mt-3 flex flex-wrap gap-1.5'>
                  {(concepts[machine.slug] ?? machine.concepts).map(concept => (
                    <span
                      key={concept}
                      className='border-mono-line bg-mono-bg/60 text-mono-comment text-3xs rounded-md border px-2 py-0.5 font-mono'
                    >
                      {concept}
                    </span>
                  ))}
                </div>
              </aside>
            ) : null}

            {entry.install.length ? (
              <section className='mt-9 space-y-3'>
                <p className='text-mono-comment text-2xs font-mono tracking-[0.25em] uppercase'>
                  {translate('article.install').to(locale)}
                </p>
                <InstallTabs packages={entry.install} dev={entry.installDev} />
              </section>
            ) : null}

            <Markdown html={entry.html} className='mt-10' />

            <div className='border-mono-line mt-12 flex flex-wrap items-center justify-between gap-3 border-t pt-5'>
              <a
                href={`https://github.com/chlbri/app/blob/main/docs/tan-react/markdown/guide/${editPath}.en.md`}
                target='_blank'
                rel='noreferrer'
                className='text-mono-comment hover:text-mono-orange-light text-2xs inline-flex items-center gap-1.5 font-mono transition-colors'
              >
                <ExternalLink className='h-3 w-3' />
                {translate('article.edit').to(locale)}
              </a>
              <span className='text-mono-comment text-2xs font-mono'>
                {entry.tags.join(' · ')}
              </span>
            </div>

            {previous || next ? (
              <nav
                aria-label={translate('article.pagination').to(locale)}
                className='mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2'
              >
                {previous ? (
                  <Neighbour direction='previous' entry={previous} />
                ) : (
                  <span aria-hidden='true' />
                )}
                {next ? <Neighbour direction='next' entry={next} /> : null}
              </nav>
            ) : null}
          </article>
        );
      }}
    </LocaleC>
  );
};
