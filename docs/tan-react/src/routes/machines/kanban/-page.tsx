import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  AlertOctagon,
  ArrowLeft,
  ArrowRight,
  Check,
  Columns3,
  Eye,
  RotateCcw,
  Undo2,
} from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-kanban.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { KanbanService } from './-service';

/**
 * Props for the {@linkcode KanbanPage} component.
 *
 * @property service - Interpreter of type {@linkcode KanbanService} that drives the board.
 */
type Props = { service: KanbanService };

/**
 * The five board columns in workflow order, each pairing a machine state key
 * with the translation key of its label and accent colors.
 */
const COLUMNS = [
  {
    key: 'backlog',
    label: 'columns.backlog',
    color: 'border-[#4a4a4a] text-[#b9b9b9]',
  },
  {
    key: 'inProgress',
    label: 'columns.inProgress',
    color: 'border-mono-cyan text-mono-cyan',
  },
  {
    key: 'blocked',
    label: 'columns.blocked',
    color: 'border-mono-red text-mono-red',
  },
  {
    key: 'inReview',
    label: 'columns.inReview',
    color: 'border-mono-yellow text-mono-yellow',
  },
  { key: 'done', label: 'columns.done', color: 'border-mono-green text-mono-green' },
] as const;

/**
 * Renders the kanban example page: a five-column board, a summary of column
 * moves and the ticket action buttons that send machine events.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode KanbanService} provided by the route.
 *
 * @returns The interactive kanban board page.
 */
export const KanbanPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#11100d] text-[#f4f2ea]'>
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0 opacity-20'
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, transparent 0 27px, rgba(253,151,31,0.14) 27px 28px)',
              }}
            />
            <div className='relative mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='hover:text-mono-orange inline-flex items-center gap-2 font-mono text-xs text-[#8f8a7c] transition-colors'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('common.allMachines').to(locale)}
                </Link>
                <span className='text-2xs rounded-full border border-[#403b2d] bg-[#1b1912] px-3 py-1 font-mono tracking-widest text-[#c9c1a9] uppercase'>
                  {translate('hero.badge').to(locale)}
                </span>
              </div>

              <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
                <div>
                  <p className='text-mono-orange font-mono text-xs tracking-[0.3em] uppercase'>
                    {translate('hero.kicker').to(locale)}
                  </p>
                  <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
                    {translate('hero.titleLead').to(locale)}
                    <br />
                    {translate('hero.titleArticle').to(locale)}
                    <span className='text-mono-orange'>
                      {translate('hero.titleAccent').to(locale)}
                    </span>
                  </h1>
                  <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#bdb5a0]'>
                    {translate('hero.description').to(locale)}
                  </p>
                </div>
                <div className='rounded-2xl border border-[#403b2d] bg-[#1b1912] px-5 py-4 text-right'>
                  <p className='text-2xs font-mono tracking-widest text-[#8f8a7c] uppercase'>
                    {translate('stats.moves').to(locale)}
                  </p>
                  <Wrapper selector={s => s.context.moves}>
                    {moves => (
                      <p className='text-mono-orange font-mono text-4xl font-bold'>
                        {moves}
                      </p>
                    )}
                  </Wrapper>
                </div>
              </header>

              <Wrapper selector={s => String(s.value)}>
                {state => {
                  const active = COLUMNS.findIndex(column => column.key === state);

                  return (
                    <div className='mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5'>
                      {COLUMNS.map((column, columnIndex) => {
                        const isActive = columnIndex === active;
                        const isDone = columnIndex < active;

                        return (
                          <div
                            key={column.key}
                            className={`min-h-64 rounded-2xl border bg-[#191710] p-3 transition-colors ${
                              isActive
                                ? column.color.split(' ')[0]
                                : 'border-[#332f22]'
                            }`}
                          >
                            <div className='flex items-center justify-between px-1'>
                              <span
                                className={`text-2xs font-mono tracking-widest uppercase ${isActive ? column.color.split(' ')[1] : 'text-[#8f8a7c]'}`}
                              >
                                {translate(column.label).to(locale)}
                              </span>
                              <span className='text-3xs font-mono text-[#6d6758]'>
                                {translate('columns.position', {
                                  position: columnIndex + 1,
                                }).to(locale)}
                              </span>
                            </div>

                            <div className='mt-3 space-y-2'>
                              {isActive ? (
                                <div
                                  key={column.key}
                                  className={`motion-safe:animate-card-drop relative overflow-hidden rounded-xl border bg-linear-to-b from-[#2b261b] to-[#201c13] p-3.5 shadow-xl shadow-black/40 ${
                                    column.key === 'blocked'
                                      ? 'border-mono-red/60'
                                      : column.key === 'done'
                                        ? 'border-mono-green/60'
                                        : 'border-[#544b36]'
                                  }`}
                                >
                                  {/* Push-pin / magnetic tack */}
                                  <span
                                    aria-hidden='true'
                                    className='absolute top-2 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#a89f8a] shadow-xs'
                                  />
                                  {/* Hazard caution stripe on blocked */}
                                  {column.key === 'blocked' ? (
                                    <div
                                      aria-hidden='true'
                                      className='mb-2 h-1.5 rounded-xs'
                                      style={{
                                        backgroundImage:
                                          'repeating-linear-gradient(-45deg, #ff7b9c 0 6px, #2b161b 6px 12px)',
                                      }}
                                    />
                                  ) : null}
                                  <div className='mt-1 flex items-start justify-between gap-2'>
                                    <span className='text-3xs bg-mono-orange/20 text-mono-orange rounded px-1.5 py-0.5 font-mono'>
                                      FEAT
                                    </span>
                                    <Columns3 className='h-3.5 w-3.5 text-[#8f8a7c]' />
                                  </div>
                                  <Wrapper selector={s => s.context.task}>
                                    {task => (
                                      <p className='mt-2 font-sans text-sm leading-snug font-semibold text-[#f4f2ea]'>
                                        {task}
                                      </p>
                                    )}
                                  </Wrapper>
                                  <p className='text-3xs mt-1 font-mono text-[#8f8a7c]'>
                                    {translate('card.assigned').to(locale)}
                                  </p>
                                  <div className='mt-3 h-1.5 overflow-hidden rounded-full bg-[#3a3426]'>
                                    <div
                                      className={`h-full rounded-full transition-[width] duration-500 ${
                                        column.key === 'done'
                                          ? 'bg-mono-green'
                                          : column.key === 'blocked'
                                            ? 'bg-mono-red'
                                            : 'bg-mono-orange'
                                      }`}
                                      style={{
                                        width: `${((columnIndex + 1) / 5) * 100}%`,
                                      }}
                                    />
                                  </div>
                                </div>
                              ) : isDone ? (
                                <div className='rounded-xl border border-dashed border-[#3a3426] p-3 opacity-40'>
                                  <p className='text-3xs font-mono text-[#6d6758]'>
                                    {translate('card.moved').to(locale)}
                                  </p>
                                </div>
                              ) : (
                                <div className='rounded-xl border border-dashed border-[#332f22] p-3'>
                                  <p className='text-3xs font-mono text-[#5f594b]'>
                                    {translate('card.empty').to(locale)}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                }}
              </Wrapper>

              <div className='mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_0.8fr]'>
                <div className='rounded-2xl border border-[#403b2d] bg-[#1b1912] p-5'>
                  <p className='text-2xs font-mono tracking-widest text-[#8f8a7c] uppercase'>
                    {translate('actions.title').to(locale)}
                  </p>
                  <div className='mt-3 flex flex-wrap gap-2'>
                    <Wrapper selector={s => String(s.value) !== 'backlog'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('START')}
                          disabled={disabled}
                          className='bg-mono-orange inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-bold text-[#11100d] transition hover:bg-[#ffad4d] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          START <ArrowRight className='h-4 w-4' />
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => String(s.value) !== 'inProgress'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('BLOCK')}
                          disabled={disabled}
                          className='text-mono-red inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#5a3038] bg-[#1c0f13] px-4 py-2.5 font-mono text-xs transition hover:bg-[#2a161b] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          <AlertOctagon className='h-4 w-4' /> BLOCK
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => String(s.value) !== 'blocked'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('UNBLOCK')}
                          disabled={disabled}
                          className='border-mono-cyan/40 bg-mono-cyan/10 text-mono-cyan hover:bg-mono-cyan/20 cursor-pointer rounded-xl border px-4 py-2.5 font-mono text-xs transition disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          UNBLOCK
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => String(s.value) !== 'inProgress'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('REVIEW')}
                          disabled={disabled}
                          className='border-mono-yellow/40 bg-mono-yellow/10 text-mono-yellow hover:bg-mono-yellow/20 inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-xs transition disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          <Eye className='h-4 w-4' /> REVIEW
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => String(s.value) !== 'inReview'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('APPROVE')}
                          disabled={disabled}
                          className='bg-mono-green inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-bold text-[#11100d] transition hover:bg-[#b9f054] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          <Check className='h-4 w-4' /> APPROVE
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper
                      selector={s => !['inReview', 'done'].includes(String(s.value))}
                    >
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('REOPEN')}
                          disabled={disabled}
                          className='inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#403b2d] px-4 py-2.5 font-mono text-xs text-[#c9c1a9] transition hover:bg-[#262218] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          <Undo2 className='h-4 w-4' /> REOPEN
                        </button>
                      )}
                    </Wrapper>
                    <button
                      type='button'
                      onClick={() => service.send('RESET')}
                      className='inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#403b2d] px-4 py-2.5 font-mono text-xs text-[#8f8a7c] transition hover:bg-[#262218]'
                    >
                      <RotateCcw className='h-4 w-4' /> RESET
                    </button>
                  </div>
                </div>

                <div className='rounded-2xl border border-[#403b2d] bg-[#1b1912] p-5'>
                  <p className='text-2xs font-mono tracking-widest text-[#8f8a7c] uppercase'>
                    {translate('log.title').to(locale)}
                  </p>
                  <Wrapper selector={s => s.context.message}>
                    {message => (
                      <p className='mt-2 min-h-14 font-sans text-sm leading-relaxed text-[#d6cfba]'>
                        {message}
                      </p>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value)}>
                    {state => (
                      <div className='text-3xs mt-3 flex flex-wrap gap-1.5 font-mono text-[#8f8a7c]'>
                        {[
                          'backlog',
                          'inProgress',
                          'blocked',
                          'inReview',
                          'done',
                        ].map(column => (
                          <span
                            key={column}
                            className={`rounded border px-2 py-1 ${
                              column === state
                                ? 'border-mono-orange/50 text-mono-orange'
                                : 'border-[#332f22]'
                            }`}
                          >
                            {column}
                          </span>
                        ))}
                      </div>
                    )}
                  </Wrapper>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </LocaleC>
  );
};
