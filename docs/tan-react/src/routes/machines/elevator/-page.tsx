import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  AlertOctagon,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  RotateCcw,
} from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-elevator.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { ElevatorService } from './-service';

/**
 * Props accepted by {@linkcode ElevatorPage}: the shared elevator service of
 * type {@linkcode ElevatorService}.
 */
type Props = { service: ElevatorService };

/** Floors drawn in the shaft, listed from top to bottom. */
const FLOORS = [5, 4, 3, 2, 1] as const;

/**
 * Elevator page that renders the shaft, the moving cabin, floor and trip
 * counters and the call, close, stop and reset controls.
 *
 * @param props - Page props; `props.service` is the elevator service to bind.
 */
export const ElevatorPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#0b1114] text-[#dbe9ee]'>
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0 opacity-30'
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, transparent 0 79px, rgba(102,217,239,0.12) 79px 80px)',
              }}
            />
            <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='hover:text-mono-cyan inline-flex items-center gap-2 font-mono text-xs text-[#6f8f9a] transition-colors'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('nav.allMachines').to(locale)}
                </Link>
                <span className='text-2xs rounded-full border border-[#28414b] bg-[#101a1e] px-3 py-1 font-mono tracking-widest text-[#8db4c2] uppercase'>
                  {translate('header.badge').to(locale)}
                </span>
              </div>

              <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
                <div>
                  <p className='text-mono-cyan font-mono text-xs tracking-[0.3em] uppercase'>
                    {translate('hero.kicker').to(locale)}
                  </p>
                  <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-6xl'>
                    {translate('hero.titleLead').to(locale)}
                    <br />
                    <span className='text-mono-cyan'>
                      {translate('hero.titleAccent').to(locale)}
                    </span>
                  </h1>
                  <p className='mt-3 max-w-lg font-sans text-sm leading-relaxed text-[#8db4c2]'>
                    {translate('hero.description').to(locale)}
                  </p>
                </div>
                <div className='grid grid-cols-3 gap-2 text-center'>
                  <div className='border border-[#28414b] bg-[#101a1e] px-3 py-2'>
                    <p className='text-2xs font-mono text-[#6f8f9a] uppercase'>
                      {translate('stats.floor').to(locale)}
                    </p>
                    <Wrapper selector={s => s.context.floor}>
                      {floor => (
                        <p className='text-mono-cyan font-mono text-2xl font-bold'>
                          {floor}
                        </p>
                      )}
                    </Wrapper>
                  </div>
                  <div className='border border-[#28414b] bg-[#101a1e] px-3 py-2'>
                    <p className='text-2xs font-mono text-[#6f8f9a] uppercase'>
                      {translate('stats.target').to(locale)}
                    </p>
                    <Wrapper selector={s => s.context.target}>
                      {target => (
                        <p className='text-mono-yellow font-mono text-2xl font-bold'>
                          {target}
                        </p>
                      )}
                    </Wrapper>
                  </div>
                  <div className='border border-[#28414b] bg-[#101a1e] px-3 py-2'>
                    <p className='text-2xs font-mono text-[#6f8f9a] uppercase'>
                      {translate('stats.trips').to(locale)}
                    </p>
                    <Wrapper selector={s => s.context.trips}>
                      {trips => (
                        <p className='text-mono-green font-mono text-2xl font-bold'>
                          {trips}
                        </p>
                      )}
                    </Wrapper>
                  </div>
                </div>
              </header>

              <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.05fr]'>
                <div className='rounded-2xl border border-[#28414b] bg-[#0e171b] p-4 sm:p-6'>
                  <div className='relative h-120 overflow-hidden rounded-xl border border-[#1e333b] bg-linear-to-b from-[#070e11] via-[#091216] to-[#060b0e]'>
                    {/* Steel guide rails */}
                    <div className='absolute inset-y-3 left-1/2 w-44 -translate-x-1/2 border-x-2 border-[#2a4650] bg-[#060d10]/70' />
                    <div className='absolute inset-y-3 left-[calc(50%-5.8rem)] w-1 bg-[#1b3139]' />
                    <div className='absolute inset-y-3 right-[calc(50%-5.8rem)] w-1 bg-[#1b3139]' />

                    {/* Overhead machine beam & aligned traction sheaves (pulleys) */}
                    <div
                      aria-hidden='true'
                      className='absolute inset-x-0 top-0 z-10 h-7 border-b border-[#28414b] bg-[#0c181d]/95'
                    />
                    <Wrapper
                      selector={s => {
                        const state = String(s.value);
                        return state === 'movingUp' || state === 'movingDown';
                      }}
                    >
                      {moving => (
                        <div
                          aria-hidden='true'
                          className='pointer-events-none absolute inset-x-0 top-1 z-20 h-5'
                        >
                          {/* Horizontal cable linking main sheave to counterweight sheave */}
                          <div className='absolute top-1 left-1/2 h-0.5 w-[6.7rem] bg-[#4d7b8a]' />

                          {/* Main cabin hoist sheave — centered directly over the cabin cables */}
                          <svg
                            viewBox='0 0 24 24'
                            className={`absolute top-0 left-1/2 h-5 w-5 -translate-x-1/2 ${
                              moving ? 'motion-safe:animate-drum-spin-slow' : ''
                            }`}
                          >
                            <circle
                              cx='12'
                              cy='12'
                              r='9.5'
                              fill='#0e2027'
                              stroke='#66d9ef'
                              strokeWidth='2'
                            />
                            <path
                              d='M12 3 V21 M3 12 H21'
                              stroke='#4d7b8a'
                              strokeWidth='1.6'
                            />
                            <circle cx='12' cy='12' r='3' fill='#66d9ef' />
                          </svg>

                          {/* Counterweight deflector sheave — centered directly over the counterweight */}
                          <svg
                            viewBox='0 0 24 24'
                            className={`absolute top-0 right-[calc(50%-7.45rem)] h-5 w-5 ${
                              moving ? 'motion-safe:animate-drum-spin-slow' : ''
                            }`}
                          >
                            <circle
                              cx='12'
                              cy='12'
                              r='9.5'
                              fill='#0e2027'
                              stroke='#4d7b8a'
                              strokeWidth='2'
                            />
                            <path
                              d='M12 3 V21 M3 12 H21'
                              stroke='#3a606c'
                              strokeWidth='1.6'
                            />
                            <circle cx='12' cy='12' r='2.8' fill='#8db4c2' />
                          </svg>
                        </div>
                      )}
                    </Wrapper>

                    {FLOORS.map(value => (
                      <div
                        key={value}
                        className='absolute inset-x-0 flex h-1/5 items-center border-b border-[#1a2c33] last:border-b-0'
                        style={{ bottom: `${(value - 1) * 20}%` }}
                      >
                        <span className='ml-3 w-8 font-mono text-sm text-[#6f8f9a]'>
                          {String(value).padStart(2, '0')}
                        </span>
                        <span className='h-px flex-1 bg-[#1a2c33]' />
                        <span className='text-2xs mr-3 font-mono text-[#6f8f9a]'>
                          {translate('shaft.floorShort').to(locale)}
                          {value}
                        </span>
                      </div>
                    ))}

                    {/* Counterweight + its vertical hoist cable aligned under the right pulley */}
                    <Wrapper
                      selector={({ value, context }) => {
                        const state = String(value);
                        const moving =
                          state === 'movingUp' || state === 'movingDown';
                        const shownFloor = moving ? context.target : context.floor;
                        return 6 - shownFloor;
                      }}
                    >
                      {counterFloor => (
                        <>
                          <div
                            aria-hidden='true'
                            className='absolute top-5 right-[calc(50%-6.85rem)] w-0.5 bg-linear-to-b from-[#4d7b8a] to-[#3a606c] transition-[bottom] duration-1400 ease-in-out'
                            style={{ bottom: `${(counterFloor - 1) * 20 + 16}%` }}
                          />
                          <div
                            aria-hidden='true'
                            className='absolute right-[calc(50%-7.2rem)] h-[14%] w-3.5 rounded-xs border border-[#3a606c] bg-linear-to-b from-[#2c4b55] to-[#172a30] transition-[bottom] duration-1400 ease-in-out'
                            style={{ bottom: `${(counterFloor - 1) * 20 + 2}%` }}
                          >
                            <div className='bg-mono-cyan/30 mx-auto h-full w-px' />
                          </div>
                        </>
                      )}
                    </Wrapper>

                    <Wrapper
                      selector={({ value, context }) => {
                        const state = String(value);
                        const moving =
                          state === 'movingUp' || state === 'movingDown';
                        return {
                          shownFloor: moving ? context.target : context.floor,
                          emergency: state === 'emergency',
                        };
                      }}
                    >
                      {({ shownFloor, emergency }) => (
                        <>
                          {/* Steel hoist cables stretching from top sheave to cabin */}
                          <div
                            aria-hidden='true'
                            className='absolute top-5 left-1/2 flex w-5 -translate-x-1/2 justify-between transition-[bottom] duration-1400 ease-in-out'
                            style={{ bottom: `${(shownFloor - 1) * 20 + 19}%` }}
                          >
                            <span className='h-full w-0.5 bg-linear-to-b from-[#4d7b8a] to-[#7fb5c4]' />
                            <span className='from-mono-cyan h-full w-0.5 bg-linear-to-b to-[#7fb5c4]' />
                            <span className='h-full w-0.5 bg-linear-to-b from-[#4d7b8a] to-[#7fb5c4]' />
                          </div>

                          <div
                            className='absolute left-1/2 h-[19%] w-38 -translate-x-1/2 transition-[bottom] duration-1400 ease-in-out'
                            style={{ bottom: `${(shownFloor - 1) * 20}%` }}
                          >
                            <div
                              className={`shadow-mono-cyan/15 relative flex h-full flex-col overflow-hidden rounded-md border-2 bg-linear-to-b from-[#1a3944] to-[#0c1d23] shadow-2xl ${
                                emergency
                                  ? 'border-mono-red shadow-mono-red/25'
                                  : 'border-[#4d7b8a]'
                              }`}
                            >
                              <div className='text-2xs text-mono-cyan flex h-6 items-center justify-between border-b border-[#2a4650] bg-[#0d1c22] px-2 font-mono'>
                                <Wrapper
                                  selector={s => {
                                    const state = String(s.value);
                                    return state === 'movingUp'
                                      ? 'up'
                                      : state === 'movingDown'
                                        ? 'down'
                                        : 'still';
                                  }}
                                >
                                  {direction => (
                                    <span
                                      className={
                                        direction === 'up'
                                          ? 'text-mono-green'
                                          : direction === 'down'
                                            ? 'text-mono-orange'
                                            : 'text-mono-cyan'
                                      }
                                    >
                                      {direction === 'up'
                                        ? '▲'
                                        : direction === 'down'
                                          ? '▼'
                                          : '■'}
                                    </span>
                                  )}
                                </Wrapper>
                                <Wrapper
                                  selector={s => String(s.value) === 'doorsOpen'}
                                >
                                  {open => (
                                    <span>
                                      {translate(
                                        open ? 'shaft.open' : 'shaft.cabin',
                                      ).to(locale)}
                                    </span>
                                  )}
                                </Wrapper>
                              </div>
                              <Wrapper
                                selector={s => String(s.value) === 'doorsOpen'}
                              >
                                {open => (
                                  <div
                                    className={`relative flex-1 overflow-hidden ${
                                      open
                                        ? 'bg-linear-to-b from-[#2f4538] via-[#1c2b24] to-[#0f1714]'
                                        : 'bg-[#10242b]'
                                    }`}
                                  >
                                    {/* Warm interior ceiling light strip when open */}
                                    <div
                                      className={`absolute inset-x-4 top-0 h-1.5 rounded-b bg-[#fef08a]/70 blur-[1px] transition-opacity duration-500 ${
                                        open ? 'opacity-100' : 'opacity-0'
                                      }`}
                                    />
                                    {/* Brushed stainless sliding doors */}
                                    <div
                                      className={`absolute inset-y-0 left-0 w-1/2 border-r border-[#4d7b8a] bg-linear-to-r from-[#1d3e4a] via-[#2b5766] to-[#1c3c47] transition-transform duration-500 ease-out ${
                                        open ? '-translate-x-full' : 'translate-x-0'
                                      }`}
                                    />
                                    <div
                                      className={`absolute inset-y-0 right-0 w-1/2 border-l border-[#4d7b8a] bg-linear-to-l from-[#1d3e4a] via-[#2b5766] to-[#1c3c47] transition-transform duration-500 ease-out ${
                                        open ? 'translate-x-full' : 'translate-x-0'
                                      }`}
                                    />
                                    {open ? (
                                      <span className='text-2xs text-mono-green absolute inset-0 flex items-center justify-center font-mono tracking-widest'>
                                        {translate('shaft.doorsOpen').to(locale)}
                                      </span>
                                    ) : null}
                                  </div>
                                )}
                              </Wrapper>
                            </div>
                          </div>
                        </>
                      )}
                    </Wrapper>
                  </div>

                  <div className='mt-4 flex items-center justify-between font-mono text-xs text-[#6f8f9a]'>
                    <Wrapper
                      selector={s => {
                        const state = String(s.value);
                        return state === 'movingUp'
                          ? 'up'
                          : state === 'movingDown'
                            ? 'down'
                            : 'still';
                      }}
                    >
                      {direction => (
                        <span className='inline-flex items-center gap-1.5'>
                          {direction === 'up' ? (
                            <ArrowUp className='text-mono-green h-4 w-4' />
                          ) : direction === 'down' ? (
                            <ArrowDown className='text-mono-orange h-4 w-4' />
                          ) : (
                            <span className='bg-mono-cyan h-1.5 w-1.5 rounded-full' />
                          )}
                          {translate(
                            direction === 'up'
                              ? 'direction.up'
                              : direction === 'down'
                                ? 'direction.down'
                                : 'direction.still',
                          ).to(locale)}
                        </span>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => s.context.message}>
                      {message => <span>{message}</span>}
                    </Wrapper>
                  </div>
                </div>

                <aside className='space-y-4'>
                  <div className='rounded-2xl border border-[#28414b] bg-[#0e171b] p-5'>
                    <p className='text-2xs font-mono tracking-widest text-[#6f8f9a] uppercase'>
                      {translate('panel.title').to(locale)}
                    </p>
                    <Wrapper selector={s => s.context.floor}>
                      {floor => (
                        <div className='mt-3 grid grid-cols-5 gap-2'>
                          {FLOORS.map(value => (
                            <button
                              key={value}
                              type='button'
                              onClick={() =>
                                service.send({ type: 'CALL', payload: value })
                              }
                              className={`cursor-pointer rounded-lg border py-3 font-mono text-lg font-bold transition ${
                                value === floor
                                  ? 'border-mono-cyan/60 bg-mono-cyan/15 text-mono-cyan'
                                  : 'hover:border-mono-cyan/40 border-[#28414b] bg-[#102127] text-[#9fc5d1]'
                              }`}
                            >
                              {value}
                            </button>
                          ))}
                        </div>
                      )}
                    </Wrapper>
                    <div className='mt-4 grid grid-cols-2 gap-2'>
                      <button
                        type='button'
                        onClick={() => service.send('CLOSE')}
                        className='cursor-pointer rounded-lg border border-[#28414b] py-2.5 font-mono text-xs text-[#9fc5d1] transition hover:bg-[#133039]'
                      >
                        {translate('panel.closeDoors').to(locale)}
                      </button>
                      <button
                        type='button'
                        onClick={() => service.send('EMERGENCY')}
                        className='text-mono-red inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#5c2c35] bg-[#1e0e12] py-2.5 font-mono text-xs transition hover:bg-[#2a141a]'
                      >
                        <AlertOctagon className='h-4 w-4' />{' '}
                        {translate('panel.stop').to(locale)}
                      </button>
                    </div>
                    <button
                      type='button'
                      onClick={() => service.send('RESET')}
                      className='mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#2a4650] py-2.5 font-mono text-xs text-[#8db4c2] transition hover:bg-[#133039]'
                    >
                      <RotateCcw className='h-4 w-4' />{' '}
                      {translate('panel.reset').to(locale)}
                    </button>
                  </div>

                  <div className='rounded-2xl border border-[#28414b] bg-[#0e171b] p-5'>
                    <p className='text-2xs font-mono tracking-widest text-[#6f8f9a] uppercase'>
                      {translate('why.title').to(locale)}
                    </p>
                    <p className='mt-2 font-sans text-sm leading-relaxed text-[#8db4c2]'>
                      {translate('why.body').to(locale)}
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </>
      )}
    </LocaleC>
  );
};
