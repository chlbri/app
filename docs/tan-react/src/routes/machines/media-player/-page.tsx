import { useService } from '@bemedev/app-reactjs';
import { trackAt } from '@bemedev/machines/media-player';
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
import { useEffect, useRef, useState } from 'react';

import { translate } from '#/routes/machines/-i18n/machine-media-player.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { MediaPlayerService } from './-service';

/**
 * Props for the {@linkcode MediaPlayerPage} component.
 *
 * @property service - Interpreter of type {@linkcode MediaPlayerService} that drives the transport.
 */
type Props = { service: MediaPlayerService };

/**
 * Relative bar heights that shape the animated equalizer while playing.
 */
const BARS = [
  22, 40, 65, 34, 78, 52, 89, 46, 70, 31, 58, 84, 38, 62, 92, 47, 73, 29, 56, 80, 42,
  68, 95, 51, 77, 35, 61, 87, 44, 72, 33, 59, 82, 48, 69, 27, 54, 90, 39, 64,
] as const;

/**
 * Formats a duration in seconds as an `mm:ss` label, clamping negative values
 * to zero.
 *
 * @param seconds - Elapsed or total time in seconds.
 *
 * @returns The zero-padded `mm:ss` string.
 */
const formatTime = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safe / 60);
  return `${String(minutes).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
};

/**
 * Props for the {@linkcode TrackProgress} component.
 *
 * @property value - Current transport state as a string (`playing`, `paused` or `stopped`).
 * @property track - The 1-based index of the selected track.
 */
type TrackProgressProps = { value: string; track: number };

/**
 * Drives the transport timeline from the selected track's duration.
 *
 * Elapsed time advances only while `playing`, so pausing freezes the bar in
 * place and resuming continues from the same spot. Changing track or stopping
 * rewinds it.
 */
const TrackProgress: FC<TrackProgressProps> = ({ value, track }) => {
  const { Locale: LocaleC } = useLocale();
  const duration = trackAt(track).duration;
  const playing = value === 'playing';
  const stopped = value === 'stopped';
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);

  useEffect(() => {
    elapsedRef.current = 0;
    setElapsed(0);
  }, [track, stopped]);

  useEffect(() => {
    if (!playing) return;

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      elapsedRef.current = Math.min(elapsedRef.current + delta, duration);
      setElapsed(elapsedRef.current);
      if (elapsedRef.current < duration) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, duration]);

  const progress = duration > 0 ? (elapsed / duration) * 100 : 0;

  return (
    <LocaleC>
      {locale => {
        const label = translate(
          value === 'playing'
            ? 'progress.rolling'
            : value === 'paused'
              ? 'progress.held'
              : 'progress.stopped',
        ).to(locale);

        return (
          <>
            <div className='text-2xs mt-5 flex items-center justify-between font-mono text-[#8f82a3]'>
              <span className='tabular-nums'>{formatTime(elapsed)}</span>
              <span>{label}</span>
              <span className='tabular-nums'>{formatTime(duration)}</span>
            </div>

            <div className='mt-4 h-1.5 overflow-hidden rounded-full bg-[#2a1f39]'>
              <div
                className='from-mono-purple to-mono-yellow h-full rounded-full bg-linear-to-r'
                style={{ width: `${progress}%` }}
              />
            </div>
          </>
        );
      }}
    </LocaleC>
  );
};

/**
 * Renders the media player example page: a spinning artwork disc, an animated
 * equalizer, the transport timeline and controls for play, pause, track and
 * volume changes.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode MediaPlayerService} provided by the route.
 *
 * @returns The interactive media player page.
 */
export const MediaPlayerPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#0a0710] text-[#f5eefc]'>
            <Wrapper selector={s => trackAt(s.context.track).tone}>
              {tone => (
                <div
                  aria-hidden='true'
                  className={`pointer-events-none absolute inset-x-0 top-0 h-112 bg-linear-to-b ${tone} opacity-20 blur-3xl`}
                />
              )}
            </Wrapper>
            <div className='relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='hover:text-mono-purple inline-flex items-center gap-2 font-mono text-xs text-[#8f82a3] transition-colors'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('common.allMachines').to(locale)}
                </Link>
                <Wrapper selector={s => String(s.value)}>
                  {value => (
                    <span className='text-2xs rounded-full border border-[#38294c] bg-[#160f21] px-3 py-1 font-mono tracking-widest text-[#c0aee0] uppercase'>
                      {translate('header.transport', { state: value }).to(locale)}
                    </span>
                  )}
                </Wrapper>
              </div>

              <header className='mt-10'>
                <p className='text-mono-purple font-mono text-xs tracking-[0.3em] uppercase'>
                  {translate('hero.kicker').to(locale)}
                </p>
                <h1 className='mt-2 font-sans text-4xl font-extrabold tracking-tight sm:text-6xl'>
                  {translate('hero.titleLead').to(locale)}
                  <br />
                  <span className='text-mono-purple'>
                    {translate('hero.titleAccent').to(locale)}
                  </span>
                </h1>
              </header>

              <div className='mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr]'>
                <div className='flex flex-col items-center'>
                  <Wrapper
                    selector={({ value, context }) => ({
                      tone: trackAt(context.track).tone,
                      playing: String(value) === 'playing',
                    })}
                  >
                    {({ tone, playing }) => (
                      <div
                        className={`relative aspect-square w-full max-w-sm overflow-hidden rounded-3xl bg-linear-to-br ${tone} p-1 shadow-2xl shadow-black/60 transition-transform duration-700 ${
                          playing ? 'scale-[1.01]' : 'scale-100'
                        }`}
                      >
                        <div className='relative h-full w-full overflow-hidden rounded-[1.35rem] bg-[#0d0815]'>
                          <div className='absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.18),transparent_55%)]' />
                          <Wrapper selector={s => String(s.value) === 'playing'}>
                            {spinning => (
                              <div
                                className={`absolute top-1/2 left-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-[#0a0710] ${
                                  spinning
                                    ? 'motion-safe:animate-[spin_9s_linear_infinite]'
                                    : ''
                                }`}
                              >
                                <div className='absolute top-1/2 left-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-[#14101c]' />
                                <div className='bg-mono-purple absolute top-1/2 left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full' />
                              </div>
                            )}
                          </Wrapper>
                          <p className='text-2xs absolute bottom-6 left-6 font-mono tracking-[0.3em] text-white/60 uppercase'>
                            {translate('art.side').to(locale)}
                          </p>
                        </div>
                      </div>
                    )}
                  </Wrapper>

                  <Wrapper selector={s => trackAt(s.context.track)}>
                    {({ title, artist }) => (
                      <div className='mt-6 text-center'>
                        <p className='font-sans text-2xl font-bold'>{title}</p>
                        <p className='font-mono text-xs text-[#a99abf]'>{artist}</p>
                      </div>
                    )}
                  </Wrapper>
                </div>

                <div className='space-y-4'>
                  <div className='rounded-3xl border border-[#38294c] bg-[#140e1e]/80 p-5 sm:p-6'>
                    <Wrapper
                      selector={s => ({
                        playing: String(s.value) === 'playing',
                        volume: s.context.volume,
                      })}
                    >
                      {({ playing, volume }) => (
                        <div className='flex h-28 items-end justify-between gap-0.5 px-1'>
                          {BARS.map((height, index) => (
                            <span
                              key={index}
                              className={`w-full rounded-t-full bg-linear-to-t ${
                                playing
                                  ? 'from-mono-purple to-mono-yellow opacity-90 motion-safe:animate-pulse'
                                  : 'from-[#4a3a60] to-[#6a5684] opacity-40'
                              }`}
                              style={{
                                height: `${Math.max(3, height * (volume / 10))}%`,
                                transition:
                                  'height 300ms ease-out, opacity 300ms ease-out',
                                animationDelay: playing
                                  ? `${(index % 9) * 0.08}s`
                                  : undefined,
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </Wrapper>

                    <Wrapper
                      selector={s => ({
                        value: String(s.value),
                        track: s.context.track,
                      })}
                    >
                      {({ value, track }) => (
                        <TrackProgress value={value} track={track} />
                      )}
                    </Wrapper>

                    <div className='mt-6 flex items-center justify-center gap-4'>
                      <button
                        type='button'
                        aria-label={translate('controls.previous').to(locale)}
                        onClick={() => service.send('PREV_TRACK')}
                        className='flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#38294c] text-[#c0aee0] transition hover:bg-[#1d1529]'
                      >
                        <SkipBack className='h-5 w-5' />
                      </button>
                      <Wrapper selector={s => String(s.value) === 'playing'}>
                        {playing => (
                          <button
                            type='button'
                            aria-label={translate(
                              playing ? 'controls.pause' : 'controls.play',
                            ).to(locale)}
                            onClick={() => service.send(playing ? 'PAUSE' : 'PLAY')}
                            className='bg-mono-purple shadow-mono-purple/30 flex h-16 w-16 cursor-pointer items-center justify-center rounded-full text-[#0a0710] shadow-lg transition hover:bg-[#c2a0ff]'
                          >
                            {playing ? (
                              <Pause className='h-7 w-7' />
                            ) : (
                              <Play className='h-7 w-7' />
                            )}
                          </button>
                        )}
                      </Wrapper>
                      <button
                        type='button'
                        aria-label={translate('controls.stop').to(locale)}
                        onClick={() => service.send('STOP')}
                        className='flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#38294c] text-[#c0aee0] transition hover:bg-[#1d1529]'
                      >
                        <Square className='h-4 w-4' />
                      </button>
                      <button
                        type='button'
                        aria-label={translate('controls.next').to(locale)}
                        onClick={() => service.send('NEXT_TRACK')}
                        className='flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#38294c] text-[#c0aee0] transition hover:bg-[#1d1529]'
                      >
                        <SkipForward className='h-5 w-5' />
                      </button>
                    </div>

                    <div className='mt-5 flex items-center justify-between rounded-xl border border-[#38294c] bg-[#0f0a16] px-4 py-3'>
                      <button
                        type='button'
                        aria-label={translate('controls.volumeDown').to(locale)}
                        onClick={() => service.send('VOLUME_DOWN')}
                        className='cursor-pointer text-[#8f82a3] transition hover:text-[#f5eefc]'
                      >
                        <Volume1 className='h-5 w-5' />
                      </button>
                      <Wrapper selector={s => s.context.volume}>
                        {volume => (
                          <div className='flex flex-1 gap-1 px-3'>
                            {Array.from({ length: 10 }).map((_, index) => (
                              <span
                                key={index}
                                className={`h-2 flex-1 rounded-full ${
                                  index < volume ? 'bg-mono-purple' : 'bg-[#2a1f39]'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                      </Wrapper>
                      <Wrapper selector={s => s.context.volume}>
                        {volume => (
                          <span className='text-2xs w-10 text-center font-mono text-[#c0aee0]'>
                            {volume}
                          </span>
                        )}
                      </Wrapper>
                      <button
                        type='button'
                        aria-label={translate('controls.volumeUp').to(locale)}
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
                        {translate('stats.plays').to(locale)}
                      </p>
                      <Wrapper selector={s => s.context.plays}>
                        {plays => (
                          <p className='text-mono-green mt-1 font-mono text-2xl font-bold'>
                            {plays}
                          </p>
                        )}
                      </Wrapper>
                    </div>
                    <div className='rounded-2xl border border-[#38294c] bg-[#140e1e] p-4'>
                      <p className='text-2xs font-mono tracking-widest text-[#8f82a3] uppercase'>
                        {translate('stats.lastEvent').to(locale)}
                      </p>
                      <Wrapper selector={s => s.context.message}>
                        {message => (
                          <p className='mt-1 font-sans text-xs leading-relaxed text-[#c0aee0]'>
                            {message}
                          </p>
                        )}
                      </Wrapper>
                    </div>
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
