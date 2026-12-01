import type { FC } from '#types';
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
import { MachineFooter, useStartMachine } from '../-components/shared';
import type { PomodoroService } from './-service';

type Props = { service: PomodoroService };

const TOTAL = { focus: 25, short: 5, long: 15 };

export const PomodoroPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);

  return (
    <>
      <div className='relative overflow-hidden bg-[#170b0d] text-[#fff1ed]'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute top-16 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-[#ff7b9c]/10 blur-3xl'
        />
        <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Link
              to='/machines'
              className='inline-flex items-center gap-2 font-mono text-xs text-[#a3797f] transition-colors hover:text-[#ff7b9c]'
            >
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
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
                  {phase} · paused is a state
                </span>
              )}
            </Wrapper>
          </div>

          <header className='mt-10 text-center'>
            <p className='font-mono text-xs tracking-[0.3em] text-[#ff7b9c] uppercase'>
              // kitchen timer
            </p>
            <h1 className='mt-2 font-serif text-5xl font-bold tracking-tight sm:text-7xl'>
              Twenty-five
              <br />
              <span className='text-[#ff7b9c] italic'>honest</span> ticks.
            </h1>
            <p className='mx-auto mt-3 max-w-lg font-sans text-sm leading-relaxed text-[#c9a1a7]'>
              The clock is not an interval in the component. It is the machine
              counting down its own context, one delayed transition at a time.
            </p>
          </header>

          <div className='mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_0.85fr]'>
            <div className='flex justify-center'>
              <div className='relative flex h-80 w-80 items-center justify-center sm:h-96 sm:w-96'>
                <Wrapper
                  selector={({ value, context }) => {
                    const state = String(value);
                    const shortBreak = state === 'shortBreak';
                    const longBreak = state === 'longBreak';
                    const paused = state === 'paused';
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
                    const accent = shortBreak || longBreak ? '#a6e22e' : '#ff7b9c';
                    return { accent, progress };
                  }}
                >
                  {({ accent, progress }) => (
                    <div
                      className='absolute inset-0 rounded-full'
                      style={{
                        background: `conic-gradient(from -90deg, ${accent} 0deg, ${accent} ${
                          progress * 3.6
                        }deg, rgba(255,255,255,0.07) ${progress * 3.6}deg 360deg)`,
                        maskImage:
                          'radial-gradient(farthest-side, transparent calc(100% - 20px), black calc(100% - 19px))',
                      }}
                    />
                  )}
                </Wrapper>
                <div className='absolute inset-7 rounded-full border border-white/10 bg-[#211013] shadow-2xl shadow-black/60' />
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
                      <Timer className='mx-auto h-5 w-5' style={{ color: accent }} />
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
                    ticks remaining
                  </p>
                  <Wrapper selector={s => s.context.sessions}>
                    {sessions => (
                      <div className='mt-4 flex justify-center gap-1.5'>
                        {Array.from({ length: 4 }).map((_, index) => (
                          <span
                            key={index}
                            className={`h-2 w-2 rounded-full ${
                              index < sessions % 4 ? 'bg-[#a6e22e]' : 'bg-white/15'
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
                    return { idle: state === 'idle', paused: state === 'paused' };
                  }}
                >
                  {({ idle, paused }) =>
                    idle ? (
                      <button
                        type='button'
                        onClick={() => service.send('START')}
                        className='col-span-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#ff7b9c] py-4 font-sans text-base font-bold text-[#170b0d] transition hover:bg-[#ff9db5]'
                      >
                        <Play className='h-5 w-5' /> Start focus block
                      </button>
                    ) : paused ? (
                      <button
                        type='button'
                        onClick={() => service.send('RESUME')}
                        className='col-span-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#a6e22e] py-4 font-sans text-base font-bold text-[#170b0d] transition hover:bg-[#b9f054]'
                      >
                        <Play className='h-5 w-5' /> Resume
                      </button>
                    ) : (
                      <button
                        type='button'
                        onClick={() => service.send('PAUSE')}
                        className='col-span-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#ff7b9c]/40 bg-[#ff7b9c]/10 py-4 font-sans text-base font-bold text-[#ff7b9c] transition hover:bg-[#ff7b9c]/20'
                      >
                        <Pause className='h-5 w-5' /> Pause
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
                    sessions
                  </span>
                  <Wrapper selector={s => s.context.sessions}>
                    {sessions => (
                      <span className='font-mono text-sm font-bold text-[#ff7b9c]'>
                        {sessions}
                      </span>
                    )}
                  </Wrapper>
                </div>
                <div className='mt-4 flex items-center justify-between'>
                  <span className='text-2xs font-mono tracking-widest text-[#a3797f] uppercase'>
                    focused ticks
                  </span>
                  <Wrapper selector={s => s.context.totalFocus}>
                    {totalFocus => (
                      <span className='font-mono text-sm font-bold text-[#a6e22e]'>
                        {totalFocus}
                      </span>
                    )}
                  </Wrapper>
                </div>
                <div className='mt-4 flex items-start gap-2 rounded-xl border border-[#4a2a30] bg-[#170b0d] p-3'>
                  <Coffee className='mt-0.5 h-4 w-4 shrink-0 text-[#e6db74]' />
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
                  why pause is not a boolean
                </p>
                <p className='mt-2 font-sans text-xs leading-relaxed text-[#c9a1a7]'>
                  Leaving <code className='font-mono text-[#e6db74]'>focus</code>{' '}
                  cancels the tick timer. The paused state holds the remaining ticks
                  until RESUME routes back to the right phase.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MachineFooter slug='pomodoro' />
    </>
  );
};

function focusedTotal(phase: string, remaining: number) {
  if (phase === 'focus') return TOTAL.focus;
  if (phase === 'short') return Math.max(TOTAL.short, remaining);
  if (phase === 'long') return Math.max(TOTAL.long, remaining);
  return TOTAL.focus;
}
