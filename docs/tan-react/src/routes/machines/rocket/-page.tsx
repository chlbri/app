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

                <div className='relative flex min-h-120 items-end justify-center overflow-hidden rounded-3xl border border-[#2d354a] bg-linear-to-b from-[#070b16] via-[#0b1326] to-[#1a141c] p-6'>
                  <Wrapper selector={s => s.value as string}>
                    {state => {
                      const counting = isCounting(state);
                      const flying = isFlying(state);
                      const orbit = state === 'orbit';
                      const aborted = isAborted(state);
                      const preflight = state === 'preflight';

                      return (
                        <div className='relative flex w-full flex-col items-center'>
                          <svg
                            viewBox='0 0 360 360'
                            role='img'
                            aria-label={state}
                            className='h-auto w-full max-w-[360px]'
                          >
                            <defs>
                              <linearGradient
                                id='rocket-body'
                                x1='0'
                                y1='0'
                                x2='1'
                                y2='0'
                              >
                                <stop offset='0%' stopColor='#9aa8c7' />
                                <stop offset='38%' stopColor='#f1f5ff' />
                                <stop offset='72%' stopColor='#cbd5e1' />
                                <stop offset='100%' stopColor='#64748b' />
                              </linearGradient>
                              <linearGradient
                                id='rocket-flame'
                                x1='0'
                                y1='0'
                                x2='0'
                                y2='1'
                              >
                                <stop offset='0%' stopColor='#ffffff' />
                                <stop offset='30%' stopColor='#fde047' />
                                <stop offset='70%' stopColor='#f97316' />
                                <stop
                                  offset='100%'
                                  stopColor='#ef4444'
                                  stopOpacity='0'
                                />
                              </linearGradient>
                              <linearGradient
                                id='earth-curve'
                                x1='0'
                                y1='0'
                                x2='0'
                                y2='1'
                              >
                                <stop offset='0%' stopColor='#38bdf8' />
                                <stop offset='100%' stopColor='#1e3a8a' />
                              </linearGradient>
                            </defs>

                            {/* Twinkling starfield */}
                            <g fill='#ffffff' opacity='0.7'>
                              <circle cx='42' cy='46' r='1.4' />
                              <circle cx='116' cy='28' r='1.1' />
                              <circle cx='248' cy='36' r='1.6' />
                              <circle cx='312' cy='72' r='1.2' />
                              <circle cx='78' cy='108' r='1' />
                              <circle cx='286' cy='132' r='1.3' />
                              <circle cx='34' cy='168' r='1.2' />
                              <circle cx='324' cy='196' r='1.1' />
                            </g>

                            {/* Earth horizon curve when in orbit */}
                            <path
                              d='M-20 350 Q180 265 380 350 L380 370 L-20 370 Z'
                              fill='url(#earth-curve)'
                              opacity={orbit ? 0.55 : 0}
                              className='transition-opacity duration-1000'
                            />

                            {/* Launch pad & gantry tower (fades out in orbit) */}
                            <g
                              opacity={orbit ? 0.12 : 1}
                              className='transition-opacity duration-700'
                            >
                              {/* Concrete pad & flame trench */}
                              <rect
                                x='24'
                                y='316'
                                width='312'
                                height='30'
                                rx='4'
                                fill='#1b2234'
                                stroke='#334155'
                                strokeWidth='2'
                              />
                              <path
                                d='M134 316 L146 336 L214 336 L226 316 Z'
                                fill='#090d16'
                              />
                              {/* Umbilical truss tower */}
                              <g stroke='#475569' strokeWidth='2.2' fill='none'>
                                <rect x='76' y='130' width='26' height='186' />
                                <line x1='76' y1='160' x2='102' y2='184' />
                                <line x1='102' y1='160' x2='76' y2='184' />
                                <line x1='76' y1='208' x2='102' y2='232' />
                                <line x1='102' y1='208' x2='76' y2='232' />
                                <line x1='76' y1='256' x2='102' y2='280' />
                                <line x1='102' y1='256' x2='76' y2='280' />
                              </g>
                              {/* Retracting swing arms */}
                              <line
                                x1='102'
                                y1='174'
                                x2={flying ? '118' : '154'}
                                y2={flying ? '156' : '174'}
                                stroke='#fd971f'
                                strokeWidth='4'
                                strokeLinecap='round'
                                className='transition-all duration-700'
                              />
                              <line
                                x1='102'
                                y1='232'
                                x2={flying ? '118' : '152'}
                                y2={flying ? '214' : '232'}
                                stroke='#fd971f'
                                strokeWidth='4'
                                strokeLinecap='round'
                                className='transition-all duration-700'
                              />
                            </g>

                            {/* Billowing ignition smoke clouds */}
                            {counting || (flying && !orbit) ? (
                              <g fill='#cbd5e1' opacity='0.65'>
                                <circle
                                  cx='144'
                                  cy='314'
                                  r='18'
                                  className='motion-safe:animate-smoke-puff'
                                />
                                <circle
                                  cx='180'
                                  cy='318'
                                  r='22'
                                  className='motion-safe:animate-smoke-puff'
                                  style={{ animationDelay: '0.25s' }}
                                />
                                <circle
                                  cx='216'
                                  cy='314'
                                  r='18'
                                  className='motion-safe:animate-smoke-puff'
                                  style={{ animationDelay: '0.5s' }}
                                />
                              </g>
                            ) : null}

                            {/* Rocket Vehicle */}
                            <g
                              className={`transition-transform duration-1000 ease-out ${
                                orbit
                                  ? 'motion-safe:animate-orbit -translate-y-22'
                                  : flying
                                    ? '-translate-y-20'
                                    : aborted
                                      ? 'translate-y-1 opacity-60'
                                      : 'translate-y-0'
                              }`}
                            >
                              {/* Exhaust Flame Plume */}
                              {counting || flying ? (
                                <g
                                  style={{ transformOrigin: '180px 286px' }}
                                  className='motion-safe:animate-flame-flicker'
                                >
                                  <path
                                    d={
                                      flying
                                        ? 'M162 284 Q180 374 198 284 Z'
                                        : 'M166 284 Q180 338 194 284 Z'
                                    }
                                    fill='url(#rocket-flame)'
                                  />
                                  <path
                                    d='M171 284 Q180 326 189 284 Z'
                                    fill='#fef9c3'
                                  />
                                </g>
                              ) : null}

                              {/* Spent lower booster drifting away in orbit */}
                              <g
                                className={
                                  orbit ? 'motion-safe:animate-stage-drift' : ''
                                }
                              >
                                {/* Side boosters */}
                                <path
                                  d='M140 202 L152 190 L156 202 L156 280 L140 280 Z'
                                  fill='#c26218'
                                  stroke='#7c2d12'
                                  strokeWidth='1.5'
                                />
                                <path
                                  d='M204 202 L208 190 L220 202 L220 280 L204 280 Z'
                                  fill='#c26218'
                                  stroke='#7c2d12'
                                  strokeWidth='1.5'
                                />
                                {/* Engine bells */}
                                <path
                                  d='M162 276 L198 276 L202 290 L158 290 Z'
                                  fill='#334155'
                                  stroke='#64748b'
                                  strokeWidth='1.5'
                                />
                              </g>

                              {/* Main fuselage & nose fairing */}
                              <path
                                d='M180 112 C196 136, 202 158, 202 182 L202 278 L158 278 L158 182 C158 158, 164 136, 180 112 Z'
                                fill='url(#rocket-body)'
                                stroke='#475569'
                                strokeWidth='2'
                              />
                              {/* Nose tip & stage band */}
                              <path
                                d='M180 112 C187 124, 191 134, 193 142 L167 142 C169 134, 173 124, 180 112 Z'
                                fill='#fd971f'
                              />
                              <rect
                                x='158'
                                y='228'
                                width='44'
                                height='7'
                                fill='#1e293b'
                              />
                              {/* Cabin porthole */}
                              <circle
                                cx='180'
                                cy='178'
                                r='10'
                                fill='#082f49'
                                stroke='#66d9ef'
                                strokeWidth='2.5'
                              />
                              <circle
                                cx='177'
                                cy='175'
                                r='2.5'
                                fill='#bae6fd'
                                opacity='0.8'
                              />
                              {/* Preflight vent frost */}
                              {preflight ? (
                                <path
                                  d='M156 208 Q140 204 132 212'
                                  fill='none'
                                  stroke='#e2e8f0'
                                  strokeWidth='2'
                                  strokeDasharray='4 4'
                                  className='motion-safe:animate-pulse'
                                />
                              ) : null}
                            </g>
                          </svg>
                          <p className='text-2xs mt-2 text-center font-mono tracking-[0.3em] text-[#7c86a3] uppercase'>
                            {orbit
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
