import type { KanbanService } from './-service';
import type { FC } from '#types';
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
import { MachineFooter, useStartMachine } from '../-components/shared';

type Props = { service: KanbanService };

const COLUMNS = [
  { key: 'backlog', label: 'Backlog', color: 'border-[#4a4a4a] text-[#b9b9b9]' },
  {
    key: 'inProgress',
    label: 'In progress',
    color: 'border-[#66d9ef] text-[#66d9ef]',
  },
  { key: 'blocked', label: 'Blocked', color: 'border-[#ff7b9c] text-[#ff7b9c]' },
  { key: 'inReview', label: 'In review', color: 'border-[#e6db74] text-[#e6db74]' },
  { key: 'done', label: 'Done', color: 'border-[#a6e22e] text-[#a6e22e]' },
] as const;

export const KanbanPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const hooks = useService(service);
  const state = hooks.state({ selector: s => s.value as string });
  const task = hooks.state({ selector: s => s.context.task });
  const moves = hooks.state({ selector: s => s.context.moves });
  const message = hooks.state({ selector: s => s.context.message });

  const active = COLUMNS.findIndex(column => column.key === state);

  return (
    <>
      <div className='relative overflow-hidden bg-[#11100d] text-[#f4f2ea]'>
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
              className='inline-flex items-center gap-2 font-mono text-xs text-[#8f8a7c] transition-colors hover:text-[#fd971f]'
            >
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
            </Link>
            <span className='text-2xs rounded-full border border-[#403b2d] bg-[#1b1912] px-3 py-1 font-mono tracking-widest text-[#c9c1a9] uppercase'>
              card workflow · no jumps
            </span>
          </div>

          <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
            <div>
              <p className='font-mono text-xs tracking-[0.3em] text-[#fd971f] uppercase'>
                // board · sprint 14
              </p>
              <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
                The board is
                <br />
                the <span className='text-[#fd971f]'>transition map.</span>
              </h1>
              <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#bdb5a0]'>
                One ticket, five columns. The card cannot jump to done; blocking is a
                branch that only returns to progress, and review is a real gate.
              </p>
            </div>
            <div className='rounded-2xl border border-[#403b2d] bg-[#1b1912] px-5 py-4 text-right'>
              <p className='text-2xs font-mono tracking-widest text-[#8f8a7c] uppercase'>
                column moves
              </p>
              <p className='font-mono text-4xl font-bold text-[#fd971f]'>{moves}</p>
            </div>
          </header>

          <div className='mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5'>
            {COLUMNS.map((column, columnIndex) => {
              const isActive = columnIndex === active;
              const isDone = columnIndex < active;

              return (
                <div
                  key={column.key}
                  className={`min-h-64 rounded-2xl border bg-[#191710] p-3 transition-colors ${
                    isActive ? column.color.split(' ')[0] : 'border-[#332f22]'
                  }`}
                >
                  <div className='flex items-center justify-between px-1'>
                    <span
                      className={`text-2xs font-mono tracking-widest uppercase ${isActive ? column.color.split(' ')[1] : 'text-[#8f8a7c]'}`}
                    >
                      {column.label}
                    </span>
                    <span className='text-3xs font-mono text-[#6d6758]'>
                      {columnIndex + 1}/5
                    </span>
                  </div>

                  <div className='mt-3 space-y-2'>
                    {isActive ? (
                      <div className='rounded-xl border border-[#4a4330] bg-[#262218] p-3 shadow-lg shadow-black/30'>
                        <div className='flex items-start justify-between gap-2'>
                          <span className='text-3xs rounded bg-[#fd971f]/20 px-1.5 py-0.5 font-mono text-[#fd971f]'>
                            FEAT
                          </span>
                          <Columns3 className='h-3.5 w-3.5 text-[#8f8a7c]' />
                        </div>
                        <p className='mt-2 font-sans text-sm leading-snug font-semibold text-[#f4f2ea]'>
                          {task}
                        </p>
                        <p className='text-3xs mt-1 font-mono text-[#8f8a7c]'>
                          assigned · bri
                        </p>
                        <div className='mt-3 h-1 overflow-hidden rounded-full bg-[#3a3426]'>
                          <div
                            className='h-full rounded-full bg-[#fd971f] transition-all'
                            style={{ width: `${((columnIndex + 1) / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    ) : isDone ? (
                      <div className='rounded-xl border border-dashed border-[#3a3426] p-3 opacity-40'>
                        <p className='text-3xs font-mono text-[#6d6758]'>
                          moved from this column
                        </p>
                      </div>
                    ) : (
                      <div className='rounded-xl border border-dashed border-[#332f22] p-3'>
                        <p className='text-3xs font-mono text-[#5f594b]'>
                          empty lane
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className='mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_0.8fr]'>
            <div className='rounded-2xl border border-[#403b2d] bg-[#1b1912] p-5'>
              <p className='text-2xs font-mono tracking-widest text-[#8f8a7c] uppercase'>
                ticket actions
              </p>
              <div className='mt-3 flex flex-wrap gap-2'>
                <button
                  type='button'
                  onClick={() => service.send('START')}
                  disabled={state !== 'backlog'}
                  className='inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#fd971f] px-4 py-2.5 font-mono text-xs font-bold text-[#11100d] transition hover:bg-[#ffad4d] disabled:cursor-not-allowed disabled:opacity-30'
                >
                  START <ArrowRight className='h-4 w-4' />
                </button>
                <button
                  type='button'
                  onClick={() => service.send('BLOCK')}
                  disabled={state !== 'inProgress'}
                  className='inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#5a3038] bg-[#1c0f13] px-4 py-2.5 font-mono text-xs text-[#ff7b9c] transition hover:bg-[#2a161b] disabled:cursor-not-allowed disabled:opacity-30'
                >
                  <AlertOctagon className='h-4 w-4' /> BLOCK
                </button>
                <button
                  type='button'
                  onClick={() => service.send('UNBLOCK')}
                  disabled={state !== 'blocked'}
                  className='cursor-pointer rounded-xl border border-[#66d9ef]/40 bg-[#66d9ef]/10 px-4 py-2.5 font-mono text-xs text-[#66d9ef] transition hover:bg-[#66d9ef]/20 disabled:cursor-not-allowed disabled:opacity-30'
                >
                  UNBLOCK
                </button>
                <button
                  type='button'
                  onClick={() => service.send('REVIEW')}
                  disabled={state !== 'inProgress'}
                  className='inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#e6db74]/40 bg-[#e6db74]/10 px-4 py-2.5 font-mono text-xs text-[#e6db74] transition hover:bg-[#e6db74]/20 disabled:cursor-not-allowed disabled:opacity-30'
                >
                  <Eye className='h-4 w-4' /> REVIEW
                </button>
                <button
                  type='button'
                  onClick={() => service.send('APPROVE')}
                  disabled={state !== 'inReview'}
                  className='inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#a6e22e] px-4 py-2.5 font-mono text-xs font-bold text-[#11100d] transition hover:bg-[#b9f054] disabled:cursor-not-allowed disabled:opacity-30'
                >
                  <Check className='h-4 w-4' /> APPROVE
                </button>
                <button
                  type='button'
                  onClick={() => service.send('REOPEN')}
                  disabled={!['inReview', 'done'].includes(state)}
                  className='inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#403b2d] px-4 py-2.5 font-mono text-xs text-[#c9c1a9] transition hover:bg-[#262218] disabled:cursor-not-allowed disabled:opacity-30'
                >
                  <Undo2 className='h-4 w-4' /> REOPEN
                </button>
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
                card log
              </p>
              <p className='mt-2 min-h-14 font-sans text-sm leading-relaxed text-[#d6cfba]'>
                {message}
              </p>
              <div className='text-3xs mt-3 flex flex-wrap gap-1.5 font-mono text-[#8f8a7c]'>
                {['backlog', 'inProgress', 'blocked', 'inReview', 'done'].map(
                  column => (
                    <span
                      key={column}
                      className={`rounded border px-2 py-1 ${
                        column === state
                          ? 'border-[#fd971f]/50 text-[#fd971f]'
                          : 'border-[#332f22]'
                      }`}
                    >
                      {column}
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <MachineFooter slug='kanban' />
    </>
  );
};
