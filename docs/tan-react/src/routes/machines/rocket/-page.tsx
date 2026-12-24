import { useService } from '@bemedev/app-reactjs';
import { CONSO } from '@bemedev/machines/rocket';
import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import {
  ArrowLeft,
  Flame,
  Orbit,
  Rocket,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-rocket.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { RocketService } from './-service';

/**
 * Props for the {@linkcode RocketPage} component.
 *
 * @property service - Interpreter of type {@linkcode RocketService} that drives the sequence.
 */
type Props = { service: RocketService };

/**
 * Returns `true` when the machine is in its countdown phase.
 *
 * @param state - Current machine state value.
 */
const isCounting = (state: string) => state === 'countdown';

/**
 * Returns `true` when the vehicle is airborne (`launched` or `orbit`).
 *
 * @param state - Current machine state value.
 */
const isFlying = (state: string) => state === 'launched' || state === 'orbit';

/**
 * Returns `true` when the launch was aborted.
 *
 * @param state - Current machine state value.
 */
const isAborted = (state: string) => state === 'aborted';

/**
 * Renders the rocket example page: a live countdown, fuel gauge and controls
 * to run preflight, launch, abort, separate stages and reset the sequence.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode RocketService} provided by the route.
 *
 * @returns The interactive launch-sequence page.
 */
export const RocketPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#080b14] text-[#eef2ff]'>
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0 opacity-60'
              style={{
                backgroundImage:
                  'radial-gradient(1px 1px at 12% 18%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 34% 8%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 68% 22%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 88% 12%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 52% 42%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 22% 62%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 78% 66%, #fff 50%, transparent 51%)',
              }}
            />
            <div
              aria-hidden='true'
              className='bg-mono-orange/10 pointer-events-none absolute -bottom-28 left-1/2 h-72 w-176 -translate-x-1/2 rounded-full blur-3xl'
            />

            <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='hover:text-mono-orange inline-flex items-center gap-2 font-mono text-xs text-[#7c86a3] transition-colors'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('header.allMachines').to(locale)}
                </Link>
                <Wrapper selector={s => String(s.value)}>
                  {value => (
                    <span className='text-2xs rounded-full border border-[#2d354a] bg-[#0e1422] px-3 py-1 font-mono tracking-widest text-[#9aa6c4] uppercase'>
                      {translate('header.sequence').to(locale)} · {value}
                    </span>
                  )}
                </Wrapper>
              </div>

              <div className='mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.05fr]'>
                <div>
                  <p className='text-mono-orange font-mono text-xs tracking-[0.3em] uppercase'>
                    {translate('hero.kicker').to(locale)}
                  </p>
                  <h1 className='mt-2 font-sans text-5xl leading-[0.95] font-extrabold tracking-tight sm:text-7xl'>
                    {translate('hero.titleLead').to(locale)}
                    <br />
                    <span className='text-mono-orange'>
                      {translate('hero.titleState').to(locale)}
                    </span>
                  </h1>
                  <p className='mt-4 max-w-lg font-sans text-sm leading-relaxed text-[#9aa6c4]'>
                    {translate('hero.descriptionLead').to(locale)}
                    <code className='text-mono-yellow font-mono'>always</code>
                    {translate('hero.descriptionTail').to(locale)}
                  </p>

                  <div className='mt-8 flex items-end gap-4'>
                    <Wrapper selector={s => s.context.countdown}>
                      {countdown => (
                        <p className='font-mono text-[7rem] leading-none font-bold text-[#eef2ff] tabular-nums sm:text-[9rem]'>
                          {String(Math.max(countdown, 0)).padStart(2, '0')}
                        </p>
                      )}
                    </Wrapper>
                    <div className='pb-4'>
                      <p className='text-2xs font-mono tracking-[0.3em] text-[#7c86a3] uppercase'>
                        {translate('hero.seconds').to(locale)}
                      </p>
                      <Wrapper selector={s => s.context.message}>
                        {message => (
                          <p className='mt-1 max-w-48 font-sans text-xs leading-relaxed text-[#9aa6c4]'>
                            {message}
                          </p>
                        )}
                      </Wrapper>
                    </div>
                  </div>

                  <div className='mt-7 space-y-3'>
                    <Wrapper
                      selector={s => {
                        const fuel = s.context.fuel;
                        const isNotEnough = fuel < CONSO;
                        return { fuel, isNotEnough };
                      }}
                    >
                      {({ fuel, isNotEnough }) => (
                        <div>
                          <div className='text-2xs flex justify-between font-mono text-[#7c86a3]'>
                            <span>{translate('fuel.label').to(locale)}</span>
                            <span>{fuel}%</span>
                          </div>
                          <div className='mt-1 h-2 overflow-hidden rounded-full bg-[#1a2133]'>
                            <div
                              className={cn(
                                'h-full rounded-full bg-linear-to-r transition-[width]',
                                isNotEnough
                                  ? 'bg-red-500'
                                  : 'from-mono-orange to-mono-yellow',
                              )}
                              style={{ width: `${fuel}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </Wrapper>

                    <div className='flex flex-wrap gap-2'>
                      <Wrapper
                        selector={({ value, context }) => {
                          const disabled = !['grounded', 'aborted'].includes(
                            String(value),
                          );
                          const isNotEnough = context.fuel < CONSO;
                          return { disabled, isNotEnough };
                        }}
                      >
                        {({ disabled, isNotEnough }) => (
                          <button
                            type='button'
                            onClick={() => service.send('PREFLIGHT')}
                            disabled={disabled}
                            className={cn(
                              'cursor-pointer rounded-xl px-4 py-2.5 font-mono text-xs font-bold text-[#080b14] transition disabled:cursor-not-allowed disabled:opacity-30',
                              isNotEnough
                                ? 'bg-red-300 hover:bg-red-400'
                                : 'bg-mono-orange hover:bg-[#ffad4d]',
                            )}
                          >
                            {translate('controls.preflight').to(locale)}
                          </button>
                        )}
                      </Wrapper>
                      <Wrapper selector={s => s.value !== 'preflight'}>
                        {disabled => (
                          <button
                            type='button'
                            onClick={() => service.send('LAUNCH')}
                            disabled={disabled}
                            className='text-mono-orange hover:bg-mono-orange/20 border-mono-orange/40 bg-mono-orange/10 inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-xs transition disabled:cursor-not-allowed disabled:opacity-30'
                          >
                            <Flame className='h-4 w-4' /> LAUNCH
                          </button>
                        )}
                      </Wrapper>
                      <Wrapper
                        selector={s =>
                          !['preflight', 'countdown'].includes(s.value as string)
                        }
                      >
                        {disabled => (
                          <button
                            type='button'
                            onClick={() => service.send('ABORT')}
                            disabled={disabled}
                            className='text-mono-red inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#5a2d3a] bg-[#1c0f17] px-4 py-2.5 font-mono text-xs transition hover:bg-[#2a1620] disabled:cursor-not-allowed disabled:opacity-30'
                          >
                            <ShieldAlert className='h-4 w-4' /> ABORT
                          </button>
                        )}
                      </Wrapper>
                      <Wrapper selector={s => s.value !== 'launched'}>
                        {disabled => (
                          <button
                            type='button'
                            onClick={() => service.send('SEPARATE')}
                            disabled={disabled}
                            className='border-mono-cyan/40 bg-mono-cyan/10 text-mono-cyan hover:bg-mono-cyan/20 inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-xs transition disabled:cursor-not-allowed disabled:opacity-30'
                          >
                            <Orbit className='h-4 w-4' /> SEPARATE
                          </button>
                        )}
                      </Wrapper>
                      <button
                        type='button'
                        onClick={() => service.send('RESET')}
                        className='inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#2d354a] px-4 py-2.5 font-mono text-xs text-[#9aa6c4] transition hover:bg-[#131a29]'
                      >
                        <RotateCcw className='h-4 w-4' /> RESET
                      </button>
                    </div>
                  </div>
                </div>

                <div className='relative flex min-h-120 items-end justify-center overflow-hidden rounded-3xl border border-[#2d354a] bg-linear-to-b from-[#0b1120] via-[#0a0f1c] to-[#151017] p-6'>
                  <div className='absolute bottom-0 h-12 w-full border-t border-[#2d354a] bg-[#0e1422]' />
                  <div
                    aria-hidden='true'
                    className='bg-mono-orange/10 absolute bottom-10 h-40 w-40 rounded-full blur-2xl'
                  />
                  <Wrapper selector={s => s.value as string}>
                    {state => {
                      const counting = isCounting(state);
                      const flying = isFlying(state);
                      const aborted = isAborted(state);

                      return (
                        <div
                          className={`relative transition-[transform,opacity] duration-1000 ${
                            flying
                              ? '-translate-y-24'
                              : aborted
                                ? 'translate-y-2 opacity-60'
                                : 'translate-y-0'
                          }`}
                        >
                          <div className='relative mx-auto h-56 w-20'>
                            <div className='absolute top-0 left-1/2 h-20 w-10 -translate-x-1/2 rounded-t-full border border-[#4a5570] bg-linear-to-b from-[#d9e2f5] to-[#8b97b3]' />
                            <div className='absolute top-16 left-1/2 h-28 w-16 -translate-x-1/2 rounded-t-lg border border-[#4a5570] bg-linear-to-b from-[#eef2ff] to-[#9aa6c4]' />
                            <div className='border-mono-cyan absolute top-24 left-1/2 h-6 w-6 -translate-x-1/2 rounded-full border-2 bg-[#0a0f1c]' />
                            <div className='border-mono-orange/60 absolute top-24 left-0 h-16 w-7 rounded-bl-2xl border bg-[#b55f17]' />
                            <div className='border-mono-orange/60 absolute top-24 right-0 h-16 w-7 rounded-br-2xl border bg-[#b55f17]' />
                            <div className='absolute top-40 left-1/2 h-10 w-10 -translate-x-1/2 rounded-b-full bg-[#3a4258]' />
                            {counting || flying ? (
                              <div className='from-mono-orange via-mono-yellow absolute top-48 left-1/2 h-16 w-8 -translate-x-1/2 rounded-b-full bg-linear-to-b to-transparent blur-[1px] motion-safe:animate-pulse' />
                            ) : null}
                          </div>
                          <p className='text-2xs mt-6 text-center font-mono tracking-[0.3em] text-[#7c86a3] uppercase'>
                            {state === 'orbit'
                              ? translate('vehicle.orbitAchieved').to(locale)
                              : flying
                                ? translate('vehicle.ascent').to(locale)
                                : translate('vehicle.standingBy').to(locale)}
                          </p>
                        </div>
                      );
                    }}
                  </Wrapper>

                  <Wrapper selector={s => s.value as string}>
                    {state => {
                      const counting = isCounting(state);
                      const flying = isFlying(state);

                      return (
                        <div className='text-2xs absolute top-5 left-5 space-y-1 font-mono text-[#7c86a3]'>
                          <p>PAD 07 · 28.6°N</p>
                          <p className={counting ? 'text-mono-yellow' : ''}>
                            {translate('telemetry.countdown').to(locale)}{' '}
                            {translate(
                              counting ? 'telemetry.active' : 'telemetry.idle',
                            ).to(locale)}
                          </p>
                          <p className={flying ? 'text-mono-cyan' : ''}>
                            {translate('telemetry.channel').to(locale)}{' '}
                            {translate(
                              flying ? 'telemetry.live' : 'telemetry.standby',
                            ).to(locale)}
                          </p>
                        </div>
                      );
                    }}
                  </Wrapper>

                  <div className='text-2xs absolute top-5 right-5 flex items-center gap-2 font-mono text-[#7c86a3]'>
                    <Rocket className='text-mono-orange h-4 w-4' /> A-07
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
