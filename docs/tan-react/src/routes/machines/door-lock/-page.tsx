import { useService } from '@bemedev/app-reactjs';
import { KEYS, SECRET } from '@bemedev/machines/door-lock';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  Check,
  DoorClosed,
  DoorOpen,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-door-lock.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { DoorLockService } from './-service';

/**
 * Props accepted by {@linkcode DoorLockPage}: the shared door lock service of
 * type {@linkcode DoorLockService}.
 */
type Props = { service: DoorLockService };

/**
 * Keypad door page that renders the animated door, the digit keypad, attempt
 * counters and the open, close, lock and reset controls.
 *
 * @param props - Page props; `props.service` is the door lock service to bind.
 */
export const DoorLockPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#1c1610] text-[#f7efe3]'>
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0 opacity-25'
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, transparent 0 39px, rgba(230,219,116,0.12) 39px 40px), repeating-linear-gradient(0deg, transparent 0 39px, rgba(230,219,116,0.08) 39px 40px)',
            }}
          />
          <div className='relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <Link
                to='/machines'
                className='hover:text-mono-yellow inline-flex items-center gap-2 font-mono text-xs text-[#a2917c] transition-colors'
              >
                <ArrowLeft className='h-3.5 w-3.5' />{' '}
                {translate('nav.allMachines').to(locale)}
              </Link>
              <span className='text-2xs rounded-full border border-[#463b2a] bg-[#241d14] px-3 py-1 font-mono tracking-widest text-[#c9bba3] uppercase'>
                {translate('header.badge').to(locale)}
              </span>
            </div>

            <header className='mt-10 grid grid-cols-1 gap-5 sm:grid-cols-[1fr_auto] sm:items-end'>
              <div>
                <p className='text-mono-yellow font-mono text-xs tracking-[0.3em] uppercase'>
                  {translate('hero.kicker').to(locale)}
                </p>
                <h1 className='mt-2 font-serif text-5xl font-bold tracking-tight sm:text-7xl'>
                  {translate('hero.titleLead').to(locale)}
                  <br />
                  {translate('hero.titleTailLead').to(locale)}
                  <span className='text-mono-yellow italic'>
                    {translate('hero.titleAccent').to(locale)}
                  </span>
                </h1>
                <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#c9bba3]'>
                  {translate('hero.description').to(locale)}
                </p>
              </div>
              <div className='text-2xs font-mono text-[#a2917c]'>
                <p>{translate('header.demoCode').to(locale)}</p>
                <p className='text-mono-yellow mt-1 text-lg tracking-[0.4em]'>
                  {SECRET}
                </p>
              </div>
            </header>

            <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.05fr]'>
              <div className='relative flex min-h-112 items-center justify-center rounded-3xl border border-[#463b2a] bg-[#241d14] p-6'>
                <Wrapper
                  selector={({ value }) => {
                    const state = String(value);
                    return {
                      alarm: state === 'alarm',
                      opened: state === 'opened',
                      unlocked: state === 'unlocked' || state === 'opened',
                    };
                  }}
                >
                  {({ alarm, opened, unlocked }) => (
                    <div
                      className='relative h-72 w-44'
                      style={{ perspective: '1200px' }}
                    >
                      {/* Doorway revealed once the panel swings away. */}
                      <div
                        className={`absolute inset-0 rounded-md border-2 bg-[#0d0906] transition-colors ${
                          alarm ? 'border-[#7a3a45]' : 'border-[#5a4a32]'
                        }`}
                      >
                        <div className='absolute inset-3 rounded border border-[#59492f]/50 bg-linear-to-b from-[#0a0705] to-[#1a130b]' />
                      </div>

                      {/* The panel swings around its left hinge, moving its free edge along Z. */}
                      <div
                        className={`absolute inset-0 origin-left rounded-md border-2 shadow-2xl shadow-black/50 transition-[transform,background-color,border-color] duration-700 ease-out motion-reduce:transition-none ${
                          alarm
                            ? 'border-[#7a3a45] bg-[#3b1f24]'
                            : 'border-[#5a4a32] bg-[#3a2d1e]'
                        }`}
                        style={{
                          transform: opened ? 'rotateY(-72deg)' : 'rotateY(0deg)',
                          transformStyle: 'preserve-3d',
                        }}
                      >
                        <div className='absolute inset-3 rounded border border-[#59492f]' />
                        <div
                          className={`absolute top-1/2 left-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[#241d14] transition-colors ${
                            unlocked ? 'border-mono-green/70' : 'border-[#8c764f]'
                          }`}
                        >
                          <div
                            className='absolute inset-0 transition-transform duration-500'
                            style={{
                              transform: unlocked
                                ? 'rotate(-90deg)'
                                : 'rotate(0deg)',
                            }}
                          >
                            <div
                              className={`absolute top-1/2 left-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors ${
                                unlocked
                                  ? 'border-mono-green/60 bg-mono-green/20'
                                  : 'border-mono-yellow/60 bg-mono-yellow/20'
                              }`}
                            />
                            <div
                              className={`absolute top-1/2 left-1/2 h-10 w-1 -translate-x-1/2 -translate-y-1/2 transition-colors ${
                                unlocked ? 'bg-mono-green' : 'bg-[#8c764f]'
                              }`}
                            />
                          </div>
                        </div>
                      </div>

                      <div className='absolute bottom-5 left-1/2 -translate-x-1/2 text-center'>
                        <p className='text-3xs font-mono tracking-[0.3em] text-[#a2917c] uppercase'>
                          {opened
                            ? translate('door.open').to(locale)
                            : alarm
                              ? translate('door.alarm').to(locale)
                              : unlocked
                                ? translate('door.unlocked').to(locale)
                                : translate('door.locked').to(locale)}
                        </p>
                      </div>
                    </div>
                  )}
                </Wrapper>

                <Wrapper
                  selector={({ value }) => {
                    const state = String(value);
                    return {
                      alarm: state === 'alarm',
                      opened: state === 'opened',
                      state,
                    };
                  }}
                >
                  {({ alarm, opened, state }) => (
                    <div className='absolute top-5 left-5 flex items-center gap-2'>
                      {alarm ? (
                        <ShieldAlert className='text-mono-red h-4 w-4' />
                      ) : opened ? (
                        <DoorOpen className='text-mono-green h-4 w-4' />
                      ) : (
                        <Lock className='text-mono-yellow h-4 w-4' />
                      )}
                      <span className='text-2xs font-mono tracking-widest text-[#c9bba3] uppercase'>
                        {state}
                      </span>
                    </div>
                  )}
                </Wrapper>
              </div>

              <aside className='space-y-4'>
                <div className='rounded-2xl border border-[#463b2a] bg-[#241d14] p-5'>
                  <div className='flex items-center justify-between'>
                    <span className='text-2xs inline-flex items-center gap-2 font-mono tracking-widest text-[#a2917c] uppercase'>
                      <KeyRound className='h-4 w-4' />{' '}
                      {translate('keypad.title').to(locale)}
                    </span>
                    <Wrapper selector={s => s.context.entry}>
                      {entry => (
                        <span className='text-mono-yellow font-mono text-2xl tracking-[0.35em]'>
                          {entry.padEnd(4, '·')}
                        </span>
                      )}
                    </Wrapper>
                  </div>
                  <Wrapper selector={s => String(s.value) !== 'locked'}>
                    {disabled => (
                      <div className='mt-4 grid grid-cols-3 gap-2'>
                        {KEYS.map(payload => (
                          <button
                            key={payload}
                            type='button'
                            disabled={disabled}
                            onClick={() => service.send({ type: 'PRESS', payload })}
                            className='hover:border-mono-yellow/50 flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-[#5a4a32] bg-[#1c1610] font-mono text-base text-[#f7efe3] transition hover:bg-[#2b2318] disabled:cursor-not-allowed disabled:opacity-30'
                          >
                            {payload}
                          </button>
                        ))}
                      </div>
                    )}
                  </Wrapper>
                  <Wrapper
                    selector={({ context }) => ({
                      attempts: context.attempts,
                      lastCode: context.lastCode,
                    })}
                  >
                    {({ attempts, lastCode }) => (
                      <div className='text-2xs mt-3 flex items-center justify-between font-mono text-[#a2917c]'>
                        <span>
                          {translate('keypad.attempts', { count: attempts }).to(
                            locale,
                          )}
                        </span>
                        <span>
                          {translate('keypad.last', { code: lastCode || '—' }).to(
                            locale,
                          )}
                        </span>
                      </div>
                    )}
                  </Wrapper>
                </div>

                <div className='grid grid-cols-2 gap-2'>
                  <Wrapper selector={s => String(s.value) !== 'unlocked'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('OPEN')}
                        disabled={disabled}
                        className='text-mono-green cursor-pointer rounded-xl border border-[#5a7a45] bg-[#2e3b24] py-2.5 font-mono text-xs transition hover:bg-[#384a2c] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        {translate('controls.open').to(locale)}
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) !== 'opened'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('CLOSE')}
                        disabled={disabled}
                        className='cursor-pointer rounded-xl border border-[#5a4a32] py-2.5 font-mono text-xs text-[#c9bba3] transition hover:bg-[#2b2318] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        {translate('controls.close').to(locale)}
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) === 'opened'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('LOCK')}
                        disabled={disabled}
                        className='text-mono-yellow cursor-pointer rounded-xl border border-[#5a4a32] py-2.5 font-mono text-xs transition hover:bg-[#2b2318] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        {translate('controls.lock').to(locale)}
                      </button>
                    )}
                  </Wrapper>
                  <button
                    type='button'
                    onClick={() => service.send('RESET')}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5a4a32] py-2.5 font-mono text-xs text-[#a2917c] transition hover:bg-[#2b2318]'
                  >
                    <RotateCcw className='h-3.5 w-3.5' />{' '}
                    {translate('controls.reset').to(locale)}
                  </button>
                </div>

                <div className='h-30 rounded-2xl border border-[#463b2a] bg-[#241d14] py-2 pl-5'>
                  <p className='text-2xs font-mono tracking-widest text-[#a2917c] uppercase'>
                    {translate('log.title').to(locale)}
                  </p>
                  <Wrapper selector={s => s.context.message}>
                    {message => (
                      <p className='mt-2 min-h-10 font-sans text-sm leading-relaxed text-[#d8cbb8]'>
                        {message}
                      </p>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) === 'unlocked'}>
                    {unlocked =>
                      unlocked ? (
                        <p className='text-2xs text-mono-green mt-2 inline-flex items-center gap-1.5 font-mono'>
                          <Check className='h-3.5 w-3.5' />{' '}
                          {translate('log.unlocked').to(locale)}
                        </p>
                      ) : null
                    }
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) === 'alarm'}>
                    {alarm =>
                      alarm ? (
                        <p className='text-2xs text-mono-red mt-2 inline-flex items-center gap-1.5 font-mono'>
                          <DoorClosed className='h-3.5 w-3.5' />{' '}
                          {translate('log.alarm').to(locale)}
                        </p>
                      ) : null
                    }
                  </Wrapper>
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}
    </LocaleC>
  );
};
