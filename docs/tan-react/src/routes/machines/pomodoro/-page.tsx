import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  Coffee,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Timer,
} from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-pomodoro.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { PomodoroService } from './-service';

/**
 * Props for the {@linkcode PomodoroPage} component.
 *
 * @property service - Interpreter of type {@linkcode PomodoroService} that drives the timer.
 */
type Props = { service: PomodoroService };

/**
 * Total ticks each phase starts from, used as the denominator for the
 * circular progress ring.
 */
const TOTAL = { focus: 25, short: 5, long: 15 };

/**
 * Renders the pomodoro example page: a circular countdown ring, session dots
 * and controls to start, pause, resume, skip and reset the machine.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode PomodoroService} provided by the route.
 *
 * @returns The interactive pomodoro timer page.
 */
export const PomodoroPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#170b0d] text-[#fff1ed]'>
            <div
              aria-hidden='true'
              className='bg-mono-red/10 pointer-events-none absolute top-16 left-1/2 h-136 w-136 -translate-x-1/2 rounded-full blur-3xl'
            />
            <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='hover:text-mono-red inline-flex items-center gap-2 font-mono text-xs text-[#a3797f] transition-colors'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('header.allMachines').to(locale)}
                </Link>
                <Wrapper
                  selector={({ value }) => {
                    const state = String(value);
                    const onBreak = state === 'shortBreak' || state === 'longBreak';
                    const phase =
                      state === 'focus'
                        ? 'focus'
                        : state === 'shortBreak'
                          ? 'short'
                          : state === 'longBreak'
                            ? 'long'
                            : state === 'paused'
                              ? 'paused'
                              : 'idle';
                    return { phase, accent: onBreak ? '#a6e22e' : '#ff7b9c' };
                  }}
                >
                  {({ phase, accent }) => (
                    <span
                      className='text-2xs rounded-full border px-3 py-1 font-mono tracking-widest uppercase'
                      style={{ borderColor: `${accent}44`, color: accent }}
                    >
                      {phase} · {translate('header.pausedNote').to(locale)}
                    </span>
                  )}
                </Wrapper>
              </div>

              <header className='mt-10 text-center'>
                <p className='text-mono-red font-mono text-xs tracking-[0.3em] uppercase'>
                  {translate('hero.kicker').to(locale)}
                </p>
                <h1 className='mt-2 font-serif text-5xl font-bold tracking-tight sm:text-7xl'>
                  {translate('hero.titleLead').to(locale)}
                  <br />
                  <span className='text-mono-red italic'>
                    {translate('hero.titleAccent').to(locale)}
                  </span>
                  {translate('hero.titleTail').to(locale)}
                </h1>
                <p className='mx-auto mt-3 max-w-lg font-sans text-sm leading-relaxed text-[#c9a1a7]'>
                  {translate('hero.description').to(locale)}
                </p>
              </header>

              <div className='mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_0.85fr]'>
                <div className='flex justify-center'>
                  <div className='relative flex h-84 w-84 items-center justify-center rounded-full bg-linear-to-b from-[#45242a] via-[#261216] to-[#14090b] p-3 shadow-[0_24px_60px_rgba(0,0,0,0.75),inset_0_2px_3px_rgba(255,255,255,0.16)] sm:h-96 sm:w-96'>
                    <Wrapper
                      selector={({ value, context }) => {
                        const state = String(value);
                        const shortBreak = state === 'shortBreak';
                        const longBreak = state === 'longBreak';
                        const paused = state === 'paused';
                        const running = state === 'focus' || shortBreak || longBreak;
                        const phase =
                          state === 'focus'
                            ? 'focus'
                            : shortBreak
                              ? 'short'
                              : longBreak
                                ? 'long'
                                : paused
                                  ? 'paused'
                                  : 'idle';
                        const total = focusedTotal(phase, context.remaining);
                        const progress = Math.min(
                          100,
                          Math.max(0, ((total - context.remaining) / total) * 100),
                        );
                        const accent =
                          shortBreak || longBreak ? '#a6e22e' : '#ff7b9c';
                        return { accent, progress, running };
                      }}
                    >
                      {({ accent, progress, running }) => (
                        <>
                          <div
                            className='absolute inset-3 rounded-full'
                            style={{
                              background: `conic-gradient(from -90deg, ${accent} 0deg, ${accent} ${
                                progress * 3.6
                              }deg, rgba(255,255,255,0.07) ${progress * 3.6}deg 360deg)`,
                              maskImage:
                                'radial-gradient(farthest-side, transparent calc(100% - 18px), black calc(100% - 17px))',
                            }}
                          />
                          {/* Precision analog dial ticks + sweeping needle */}
                          <svg
                            aria-hidden='true'
                            viewBox='0 0 200 200'
                            className='pointer-events-none absolute inset-7 h-[calc(100%-3.5rem)] w-[calc(100%-3.5rem)]'
                          >
                            <circle
                              cx='100'
                              cy='100'
                              r='94'
                              fill='none'
                              stroke='#ffffff'
                              strokeOpacity='0.14'
                              strokeWidth='5'
                              strokeDasharray='1.5 8.34'
                            />
                            <g
                              style={{
                                transform: `rotate(${progress * 3.6}deg)`,
                                transformOrigin: '100px 100px',
                                transition: 'transform 350ms ease-out',
                              }}
                            >
                              <line
                                x1='100'
                                y1='22'
                                x2='100'
                                y2='10'
                                stroke={accent}
                                strokeWidth='3'
                                strokeLinecap='round'
                              />
                            </g>
                          </svg>
                          <div
                            className={`absolute inset-8 rounded-full border border-white/12 bg-linear-to-b from-[#291318] to-[#170a0d] shadow-[inset_0_8px_24px_rgba(0,0,0,0.85)] ${
                              running ? 'ring-1 ring-white/10' : ''
                            }`}
                          />
                        </>
                      )}
                    </Wrapper>
                    <div className='relative text-center'>
                      <Wrapper
                        selector={({ value }) => {
                          const state = String(value);
                          return state === 'shortBreak' || state === 'longBreak'
                            ? '#a6e22e'
                            : '#ff7b9c';
                        }}
                      >
                        {accent => (
                          <Timer
                            className='mx-auto h-5 w-5'
                            style={{ color: accent }}
                          />
                        )}
                      </Wrapper>
                      <Wrapper selector={s => s.context.remaining}>
                        {remaining => (
                          <p className='mt-2 font-mono text-7xl font-bold tabular-nums'>
                            {String(remaining).padStart(2, '0')}
                          </p>
                        )}
                      </Wrapper>
                      <p className='text-2xs font-mono tracking-[0.3em] text-[#a3797f] uppercase'>
                        {translate('timer.ticksRemaining').to(locale)}
                      </p>
                      <Wrapper selector={s => s.context.sessions}>
                        {sessions => (
                          <div className='mt-4 flex justify-center gap-1.5'>
                            {Array.from({ length: 4 }).map((_, index) => (
                              <span
                                key={index}
                                className={`h-2.5 w-2.5 rounded-full transition-colors ${
                                  index < sessions % 4
                                    ? 'bg-mono-green shadow-[0_0_8px_#a6e22e]'
                                    : 'bg-white/15'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </Wrapper>
                    </div>
                  </div>
                </div>

                <div className='space-y-4'>
                  <div className='grid grid-cols-2 gap-2'>
                    <Wrapper
                      selector={({ value }) => {
                        const state = String(value);
                        return {
                          idle: state === 'idle',
                          paused: state === 'paused',
                        };
                      }}
                    >
                      {({ idle, paused }) =>
                        idle ? (
                          <button
                            type='button'
                            onClick={() => service.send('START')}
                            className='bg-mono-red col-span-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-4 font-sans text-base font-bold text-[#170b0d] transition hover:bg-[#ff9db5]'
                          >
                            <Play className='h-5 w-5' />{' '}
                            {translate('controls.start').to(locale)}
                          </button>
                        ) : paused ? (
                          <button
                            type='button'
                            onClick={() => service.send('RESUME')}
                            className='bg-mono-green col-span-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-4 font-sans text-base font-bold text-[#170b0d] transition hover:bg-[#b9f054]'
                          >
                            <Play className='h-5 w-5' />{' '}
                            {translate('controls.resume').to(locale)}
                          </button>
                        ) : (
                          <button
                            type='button'
                            onClick={() => service.send('PAUSE')}
                            className='border-mono-red/40 bg-mono-red/10 text-mono-red hover:bg-mono-red/20 col-span-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border py-4 font-sans text-base font-bold transition'
                          >
                            <Pause className='h-5 w-5' />{' '}
                            {translate('controls.pause').to(locale)}
                          </button>
                        )
                      }
                    </Wrapper>
                    <button
                      type='button'
                      onClick={() => service.send('SKIP')}
                      className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#4a2a30] py-3 font-mono text-xs text-[#c9a1a7] transition hover:bg-[#2a1418]'
                    >
                      <SkipForward className='h-4 w-4' /> SKIP
                    </button>
                    <button
                      type='button'
                      onClick={() => service.send('RESET')}
                      className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#4a2a30] py-3 font-mono text-xs text-[#c9a1a7] transition hover:bg-[#2a1418]'
                    >
                      <RotateCcw className='h-4 w-4' /> RESET
                    </button>
                  </div>

                  <div className='rounded-2xl border border-[#4a2a30] bg-[#211013] p-5'>
                    <div className='flex items-center justify-between'>
                      <span className='text-2xs font-mono tracking-widest text-[#a3797f] uppercase'>
                        {translate('stats.sessions').to(locale)}
                      </span>
                      <Wrapper selector={s => s.context.sessions}>
                        {sessions => (
                          <span className='text-mono-red font-mono text-sm font-bold'>
                            {sessions}
                          </span>
                        )}
                      </Wrapper>
                    </div>
                    <div className='mt-4 flex items-center justify-between'>
                      <span className='text-2xs font-mono tracking-widest text-[#a3797f] uppercase'>
                        {translate('stats.focusedTicks').to(locale)}
                      </span>
                      <Wrapper selector={s => s.context.totalFocus}>
                        {totalFocus => (
                          <span className='text-mono-green font-mono text-sm font-bold'>
                            {totalFocus}
                          </span>
                        )}
                      </Wrapper>
                    </div>
                    <div className='mt-4 flex items-start gap-2 rounded-xl border border-[#4a2a30] bg-[#170b0d] p-3'>
                      <Coffee className='text-mono-yellow mt-0.5 h-4 w-4 shrink-0' />
                      <Wrapper selector={s => s.context.message}>
                        {message => (
                          <p className='font-sans text-xs leading-relaxed text-[#c9a1a7]'>
                            {message}
                          </p>
                        )}
                      </Wrapper>
                    </div>
                  </div>

                  <div className='rounded-2xl border border-[#4a2a30] bg-[#211013]/70 p-5'>
                    <p className='text-2xs font-mono tracking-widest text-[#a3797f] uppercase'>
                      {translate('explain.title').to(locale)}
                    </p>
                    <p className='mt-2 font-sans text-xs leading-relaxed text-[#c9a1a7]'>
                      {translate('explain.lead').to(locale)}
                      <code className='text-mono-yellow font-mono'>focus</code>
                      {translate('explain.tail').to(locale)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </LocaleC>
  );
};

/**
 * Resolves the denominator used for the ring progress in a given phase.
 *
 * @param phase - Current phase key (`focus`, `short` or `long`).
 * @param remaining - Ticks left, used as a floor during break phases.
 *
 * @returns The total ticks the phase started from.
 */
function focusedTotal(phase: string, remaining: number) {
  if (phase === 'focus') return TOTAL.focus;
  if (phase === 'short') return Math.max(TOTAL.short, remaining);
  if (phase === 'long') return Math.max(TOTAL.long, remaining);
  return TOTAL.focus;
}
