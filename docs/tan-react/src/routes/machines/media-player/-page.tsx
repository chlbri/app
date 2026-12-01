import type { MediaPlayerService } from './-service';
import type { FC } from '#types';
import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  Volume1,
  Volume2,
} from 'lucide-react';
import { MachineFooter, useStartMachine } from '../-components/shared';

type Props = { service: MediaPlayerService };

const TRACKS = [
  {
    title: 'Monokai Dreams',
    artist: 'The Interpreters',
    tone: 'from-[#ae81ff] via-[#fd971f] to-[#e6db74]',
  },
  {
    title: 'Guarded Loop',
    artist: 'Context Shift',
    tone: 'from-[#66d9ef] via-[#a6e22e] to-[#e6db74]',
  },
  {
    title: 'Delayed Transition',
    artist: 'After Hours',
    tone: 'from-[#ff7b9c] via-[#ae81ff] to-[#66d9ef]',
  },
  {
    title: 'Terminal State',
    artist: 'The Final Nodes',
    tone: 'from-[#fd971f] via-[#ff7b9c] to-[#ae81ff]',
  },
] as const;

const BARS = [
  22, 40, 65, 34, 78, 52, 89, 46, 70, 31, 58, 84, 38, 62, 92, 47, 73, 29, 56, 80, 42,
  68, 95, 51, 77, 35, 61, 87, 44, 72, 33, 59, 82, 48, 69, 27, 54, 90, 39, 64,
] as const;

export const MediaPlayerPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const hooks = useService(service);
  const track = hooks.state({ selector: s => s.context.track });
  const volume = hooks.state({ selector: s => s.context.volume });
  const plays = hooks.state({ selector: s => s.context.plays });
  const message = hooks.state({ selector: s => s.context.message });

  const playing = hooks.isInside('playing');
  const paused = hooks.isInside('paused');
  const current = TRACKS[track - 1] ?? TRACKS[0];

  return (
    <>
      <div className='relative overflow-hidden bg-[#0a0710] text-[#f5eefc]'>
        <div
          aria-hidden='true'
          className={`pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-gradient-to-b ${current.tone} opacity-20 blur-3xl`}
        />
        <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Link
              to='/machines'
              className='inline-flex items-center gap-2 font-mono text-xs text-[#8f82a3] transition-colors hover:text-[#ae81ff]'
            >
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
            </Link>
            <span className='text-2xs rounded-full border border-[#38294c] bg-[#160f21] px-3 py-1 font-mono tracking-widest text-[#c0aee0] uppercase'>
              transport · {playing ? 'playing' : paused ? 'paused' : 'stopped'}
            </span>
          </div>

          <header className='mt-10'>
            <p className='font-mono text-xs tracking-[0.3em] text-[#ae81ff] uppercase'>
              // now spinning
            </p>
            <h1 className='mt-2 font-sans text-4xl font-extrabold tracking-tight sm:text-6xl'>
              Music is context.
              <br />
              <span className='text-[#ae81ff]'>Playing is a state.</span>
            </h1>
          </header>

          <div className='mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr]'>
            <div className='flex flex-col items-center'>
              <div
                className={`relative aspect-square w-full max-w-sm overflow-hidden rounded-3xl bg-gradient-to-br ${current.tone} p-1 shadow-2xl shadow-black/60 transition-transform duration-700 ${
                  playing ? 'scale-[1.01]' : 'scale-100'
                }`}
              >
                <div className='relative h-full w-full overflow-hidden rounded-[1.35rem] bg-[#0d0815]'>
                  <div className='absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.18),transparent_55%)]' />
                  <div
                    className={`absolute top-1/2 left-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-[#0a0710] ${
                      playing ? 'motion-safe:animate-[spin_9s_linear_infinite]' : ''
                    }`}
                  >
                    <div className='absolute top-1/2 left-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-[#14101c]' />
                    <div className='absolute top-1/2 left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ae81ff]' />
                  </div>
                  <p className='text-2xs absolute bottom-6 left-6 font-mono tracking-[0.3em] text-white/60 uppercase'>
                    side a · 33 ⅓
                  </p>
                </div>
              </div>

              <div className='mt-6 text-center'>
                <p className='font-sans text-2xl font-bold'>{current.title}</p>
                <p className='font-mono text-xs text-[#a99abf]'>{current.artist}</p>
              </div>
            </div>

            <div className='space-y-4'>
              <div className='rounded-3xl border border-[#38294c] bg-[#140e1e]/80 p-5 sm:p-6'>
                <div className='flex h-28 items-end justify-between gap-[2px] px-1'>
                  {BARS.map((height, index) => (
                    <span
                      key={index}
                      className={`w-full rounded-t-full bg-gradient-to-t transition-opacity duration-500 ${
                        playing
                          ? 'from-[#ae81ff] to-[#e6db74] opacity-90 motion-safe:animate-pulse'
                          : 'from-[#4a3a60] to-[#6a5684] opacity-40'
                      }`}
                      style={{
                        height: `${height}%`,
                        animationDelay: playing
                          ? `${(index % 9) * 0.08}s`
                          : undefined,
                      }}
                    />
                  ))}
                </div>

                <div className='text-2xs mt-5 flex items-center justify-between font-mono text-[#8f82a3]'>
                  <span>01:42</span>
                  <span>
                    {playing ? '›› rolling' : paused ? '‖ held' : '■ stopped'}
                  </span>
                  <span>04:08</span>
                </div>

                <div className='mt-4 h-1.5 overflow-hidden rounded-full bg-[#2a1f39]'>
                  <div
                    className={`h-full rounded-full bg-gradient-to-r from-[#ae81ff] to-[#e6db74] transition-all duration-700 ${
                      playing ? 'w-2/5' : paused ? 'w-1/3' : 'w-0'
                    }`}
                  />
                </div>

                <div className='mt-6 flex items-center justify-center gap-4'>
                  <button
                    type='button'
                    aria-label='Previous track'
                    onClick={() => service.send('PREV_TRACK')}
                    className='flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#38294c] text-[#c0aee0] transition hover:bg-[#1d1529]'
                  >
                    <SkipBack className='h-5 w-5' />
                  </button>
                  <button
                    type='button'
                    aria-label={playing ? 'Pause' : 'Play'}
                    onClick={() => service.send(playing ? 'PAUSE' : 'PLAY')}
                    className='flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-[#ae81ff] text-[#0a0710] shadow-lg shadow-[#ae81ff]/30 transition hover:bg-[#c2a0ff]'
                  >
                    {playing ? (
                      <Pause className='h-7 w-7' />
                    ) : (
                      <Play className='h-7 w-7' />
                    )}
                  </button>
                  <button
                    type='button'
                    aria-label='Stop'
                    onClick={() => service.send('STOP')}
                    className='flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#38294c] text-[#c0aee0] transition hover:bg-[#1d1529]'
                  >
                    <Square className='h-4 w-4' />
                  </button>
                  <button
                    type='button'
                    aria-label='Next track'
                    onClick={() => service.send('NEXT_TRACK')}
                    className='flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#38294c] text-[#c0aee0] transition hover:bg-[#1d1529]'
                  >
                    <SkipForward className='h-5 w-5' />
                  </button>
                </div>

                <div className='mt-5 flex items-center justify-between rounded-xl border border-[#38294c] bg-[#0f0a16] px-4 py-3'>
                  <button
                    type='button'
                    aria-label='Volume down'
                    onClick={() => service.send('VOLUME_DOWN')}
                    className='cursor-pointer text-[#8f82a3] transition hover:text-[#f5eefc]'
                  >
                    <Volume1 className='h-5 w-5' />
                  </button>
                  <div className='flex flex-1 gap-1 px-3'>
                    {Array.from({ length: 10 }).map((_, index) => (
                      <span
                        key={index}
                        className={`h-2 flex-1 rounded-full ${
                          index < volume ? 'bg-[#ae81ff]' : 'bg-[#2a1f39]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className='text-2xs w-10 text-center font-mono text-[#c0aee0]'>
                    {volume}
                  </span>
                  <button
                    type='button'
                    aria-label='Volume up'
                    onClick={() => service.send('VOLUME_UP')}
                    className='cursor-pointer text-[#8f82a3] transition hover:text-[#f5eefc]'
                  >
                    <Volume2 className='h-5 w-5' />
                  </button>
                </div>
              </div>

              <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                <div className='rounded-2xl border border-[#38294c] bg-[#140e1e] p-4'>
                  <p className='text-2xs font-mono tracking-widest text-[#8f82a3] uppercase'>
                    plays started
                  </p>
                  <p className='mt-1 font-mono text-2xl font-bold text-[#a6e22e]'>
                    {plays}
                  </p>
                </div>
                <div className='rounded-2xl border border-[#38294c] bg-[#140e1e] p-4'>
                  <p className='text-2xs font-mono tracking-widest text-[#8f82a3] uppercase'>
                    last event
                  </p>
                  <p className='mt-1 font-sans text-xs leading-relaxed text-[#c0aee0]'>
                    {message}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MachineFooter slug='media-player' />
    </>
  );
};
