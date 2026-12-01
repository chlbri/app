import type { FC } from '#types';
import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Bell, CreditCard, RotateCcw, Ticket, Users } from 'lucide-react';
import { MachineFooter, useStartMachine } from '../-components/shared';
import type { TurnstileService } from './-service';

type Props = { service: TurnstileService };

export const TurnstilePage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);

  return (
    <>
      <div className='relative overflow-hidden bg-[#0e100c] text-[#f1f4e9]'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-x-0 top-0 h-2 bg-[repeating-linear-gradient(90deg,#e6db74_0_24px,#0e100c_24px_48px)] opacity-70'
        />
        <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Link
              to='/machines'
              className='inline-flex items-center gap-2 font-mono text-xs text-[#8e9585] transition-colors hover:text-[#e6db74]'
            >
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
            </Link>
            <span className='text-2xs rounded border border-[#3b4034] bg-[#171a12] px-3 py-1 font-mono tracking-widest text-[#aeb59f] uppercase'>
              station 14 · entry
            </span>
          </div>

          <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
            <div>
              <p className='font-mono text-xs tracking-[0.3em] text-[#e6db74] uppercase'>
                // tap · push · pass
              </p>
              <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
                One tap,
                <br />
                <span className='text-[#a6e22e]'>one passage.</span>
              </h1>
              <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#aeb59f]'>
                The gate relocks itself after five seconds. Pushing while locked is
                not a soft error — it is a declared path to the alarm.
              </p>
            </div>
            <div className='flex gap-2'>
              <div className='rounded-xl border border-[#3b4034] bg-[#171a12] px-4 py-3 text-center'>
                <Users className='mx-auto h-4 w-4 text-[#a6e22e]' />
                <Wrapper selector={s => s.context.entries}>
                  {entries => (
                    <p className='mt-1 font-mono text-xl font-bold'>{entries}</p>
                  )}
                </Wrapper>
                <p className='text-2xs font-mono text-[#8e9585] uppercase'>
                  entries
                </p>
              </div>
              <div className='rounded-xl border border-[#3b4034] bg-[#171a12] px-4 py-3 text-center'>
                <Bell className='mx-auto h-4 w-4 text-[#ff7b9c]' />
                <Wrapper selector={s => s.context.alerts}>
                  {alerts => (
                    <p className='mt-1 font-mono text-xl font-bold'>{alerts}</p>
                  )}
                </Wrapper>
                <p className='text-2xs font-mono text-[#8e9585] uppercase'>alerts</p>
              </div>
            </div>
          </header>

          <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]'>
            <div className='relative flex min-h-[26rem] items-center justify-center overflow-hidden rounded-3xl border border-[#3b4034] bg-gradient-to-b from-[#191c13] to-[#10120d] p-6'>
              <div
                aria-hidden='true'
                className='absolute inset-y-0 left-1/2 w-px bg-[#2b3024]'
              />
              <div className='relative flex w-full max-w-md items-end justify-center gap-10'>
                <div className='h-52 w-20 rounded-t-2xl border border-[#3b4034] bg-[#22261a] shadow-xl shadow-black/40'>
                  <div className='mx-auto mt-5 h-8 w-10 rounded border border-[#4a503e] bg-[#10120d]' />
                  <div className='mx-auto mt-6 h-2 w-8 rounded bg-[#3b4034]' />
                </div>

                <div className='relative -mb-2 h-64 w-32'>
                  <div className='absolute bottom-0 left-1/2 h-56 w-8 -translate-x-1/2 rounded-full border border-[#4a503e] bg-gradient-to-b from-[#303627] to-[#181b13]' />
                  <Wrapper selector={s => String(s.value) === 'unlocked'}>
                    {unlocked => (
                      <div
                        className='absolute bottom-24 left-1/2 h-6 w-44 -translate-x-1/2 rounded-full border border-[#4a503e] bg-[#252a1d] transition-transform duration-500'
                        style={{
                          transform: `translateX(-50%) rotate(${unlocked ? -55 : 0}deg)`,
                          boxShadow: unlocked
                            ? '0 0 24px rgba(166,226,46,0.35)'
                            : 'none',
                        }}
                      >
                        <span className='absolute top-1/2 left-0 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-[#a6e22e]' />
                        <span className='absolute top-1/2 right-0 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-[#e6db74]' />
                        <span className='absolute top-1/2 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff7b9c]' />
                      </div>
                    )}
                  </Wrapper>
                  <div className='absolute bottom-0 left-1/2 h-20 w-16 -translate-x-1/2 rounded-t-xl border border-[#4a503e] bg-[#22261a]'>
                    <div className='mx-auto mt-3 h-1.5 w-8 rounded bg-[#a6e22e]/70' />
                  </div>
                </div>

                <div className='h-52 w-20 rounded-t-2xl border border-[#3b4034] bg-[#22261a] shadow-xl shadow-black/40'>
                  <div className='mx-auto mt-5 flex h-10 w-10 items-center justify-center rounded border border-[#4a503e] bg-[#10120d]'>
                    <CreditCard className='h-5 w-5 text-[#e6db74]' />
                  </div>
                  <div className='mx-auto mt-4 h-2 w-8 rounded bg-[#3b4034]' />
                </div>
              </div>

              <div className='absolute top-5 left-5 flex items-center gap-2'>
                <Wrapper
                  selector={({ value }) => {
                    const state = String(value);
                    return {
                      alarm: state === 'alarm',
                      unlocked: state === 'unlocked',
                      state,
                    };
                  }}
                >
                  {({ alarm, unlocked, state }) => (
                    <>
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          alarm
                            ? 'animate-pulse bg-[#ff7b9c]'
                            : unlocked
                              ? 'bg-[#a6e22e]'
                              : 'bg-[#e6db74]'
                        }`}
                      />
                      <span className='text-2xs font-mono tracking-widest text-[#aeb59f] uppercase'>
                        {state}
                      </span>
                    </>
                  )}
                </Wrapper>
              </div>

              <Wrapper selector={s => String(s.value) === 'unlocked'}>
                {unlocked =>
                  unlocked ? (
                    <span className='text-2xs absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-[#a6e22e]/40 bg-[#a6e22e]/10 px-3 py-1 font-mono text-[#a6e22e]'>
                      RELOCKING IN 5s
                    </span>
                  ) : null
                }
              </Wrapper>
            </div>

            <aside className='space-y-4'>
              <div className='rounded-2xl border border-[#3b4034] bg-[#171a12] p-5'>
                <p className='text-2xs font-mono tracking-widest text-[#8e9585] uppercase'>
                  rider controls
                </p>
                <div className='mt-3 grid grid-cols-2 gap-2'>
                  <button
                    type='button'
                    onClick={() => service.send('TAP')}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#e6db74] py-3 font-sans text-sm font-bold text-[#0e100c] transition hover:bg-[#f0e78a]'
                  >
                    <Ticket className='h-4 w-4' /> TAP CARD
                  </button>
                  <button
                    type='button'
                    onClick={() => service.send('PUSH')}
                    className='cursor-pointer rounded-xl border border-[#a6e22e]/40 bg-[#a6e22e]/10 py-3 font-sans text-sm font-bold text-[#a6e22e] transition hover:bg-[#a6e22e]/20'
                  >
                    PUSH ARM
                  </button>
                </div>
                <button
                  type='button'
                  onClick={() => service.send('RESET')}
                  className='mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#3b4034] py-2.5 font-mono text-xs text-[#aeb59f] transition hover:bg-[#20251a]'
                >
                  <RotateCcw className='h-4 w-4' /> RESET ALARM
                </button>
              </div>

              <div className='rounded-2xl border border-[#3b4034] bg-[#171a12] p-5'>
                <p className='text-2xs font-mono tracking-widest text-[#8e9585] uppercase'>
                  current message
                </p>
                <Wrapper selector={s => s.context.message}>
                  {message => (
                    <p className='mt-2 min-h-12 font-sans text-sm leading-relaxed text-[#c3c9b7]'>
                      {message}
                    </p>
                  )}
                </Wrapper>
              </div>

              <div className='rounded-2xl border border-[#3b4034] bg-[#171a12]/60 p-5'>
                <p className='text-2xs font-mono tracking-widest text-[#8e9585] uppercase'>
                  honesty by construction
                </p>
                <p className='mt-2 font-sans text-xs leading-relaxed text-[#aeb59f]'>
                  There is no{' '}
                  <code className='font-mono text-[#e6db74]'>isOpen</code> boolean
                  next to <code className='font-mono text-[#e6db74]'>isLocked</code>.
                  The gate is exactly one of locked, unlocked or alarm.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <MachineFooter slug='turnstile' />
    </>
  );
};
