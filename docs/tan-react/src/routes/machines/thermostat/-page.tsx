import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Fan, Flame, Minus, Plus, Power, Snowflake } from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-thermostat.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { ThermostatService } from './-service';

/**
 * Props for the {@linkcode ThermostatPage} component.
 *
 * @property service - Interpreter of type {@linkcode ThermostatService} that drives the thermostat.
 */
type Props = { service: ThermostatService };

/**
 * Renders the thermostat example page: a target-temperature dial, current room
 * readout and controls to heat, cool, raise/lower the target, run the fan or
 * power off.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode ThermostatService} provided by the route.
 *
 * @returns The interactive thermostat page.
 */
export const ThermostatPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#0c0f12] text-[#f3f6f8]'>
            <Wrapper
              selector={({ value }) => {
                const state = String(value);
                return state === 'heating'
                  ? '#ff7b9c'
                  : state === 'cooling'
                    ? '#66d9ef'
                    : state === 'fan'
                      ? '#ae81ff'
                      : '#a6e22e';
              }}
            >
              {accent => (
                <div
                  aria-hidden='true'
                  className='pointer-events-none absolute top-24 left-1/2 h-120 w-120 -translate-x-1/2 rounded-full blur-3xl transition-colors duration-700'
                  style={{ backgroundColor: `${accent}14` }}
                />
              )}
            </Wrapper>
            <div className='relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='inline-flex items-center gap-2 font-mono text-xs text-[#7f8b93] transition-colors hover:text-[#f3f6f8]'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('header.allMachines').to(locale)}
                </Link>
                <Wrapper
                  selector={({ value }) => {
                    const state = String(value);
                    const heating = state === 'heating';
                    const cooling = state === 'cooling';
                    const fan = state === 'fan';
                    const off = state === 'off';
                    const accent = heating
                      ? '#ff7b9c'
                      : cooling
                        ? '#66d9ef'
                        : fan
                          ? '#ae81ff'
                          : '#a6e22e';
                    const mode = off
                      ? 'off'
                      : heating
                        ? 'heating'
                        : cooling
                          ? 'cooling'
                          : fan
                            ? 'fan'
                            : 'idle';
                    return { accent, mode };
                  }}
                >
                  {({ accent, mode }) => (
                    <span
                      className='text-2xs rounded-full border px-3 py-1 font-mono tracking-widest uppercase'
                      style={{ borderColor: `${accent}44`, color: accent }}
                    >
                      {translate('header.mode').to(locale)} · {mode}
                    </span>
                  )}
                </Wrapper>
              </div>

              <header className='mt-10 text-center'>
                <p className='font-mono text-xs tracking-[0.3em] text-[#7f8b93] uppercase'>
                  {translate('hero.kicker').to(locale)}
                </p>
                <h1 className='mt-2 font-sans text-4xl font-extrabold tracking-tight sm:text-6xl'>
                  {translate('hero.titleLead').to(locale)}
                  <Wrapper
                    selector={({ value }) => {
                      const state = String(value);
                      return state === 'heating'
                        ? '#ff7b9c'
                        : state === 'cooling'
                          ? '#66d9ef'
                          : state === 'fan'
                            ? '#ae81ff'
                            : '#a6e22e';
                    }}
                  >
                    {accent => (
                      <span style={{ color: accent }}>
                        {translate('hero.titleState').to(locale)}
                      </span>
                    )}
                  </Wrapper>
                  {translate('hero.titleTail').to(locale)}
                </h1>
                <p className='mx-auto mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#9aa6ad]'>
                  {translate('hero.description').to(locale)}
                </p>
              </header>

              <div className='mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_0.9fr]'>
                <div className='flex justify-center'>
                  <div className='relative flex h-84 w-84 items-center justify-center rounded-full bg-linear-to-b from-[#3a424a] via-[#1c2228] to-[#0f1317] p-3 shadow-[0_24px_60px_rgba(0,0,0,0.75),inset_0_2px_3px_rgba(255,255,255,0.2)] sm:h-96 sm:w-96'>
                    <Wrapper
                      selector={({ value, context }) => {
                        const state = String(value);
                        const accent =
                          state === 'heating'
                            ? '#ff7b9c'
                            : state === 'cooling'
                              ? '#66d9ef'
                              : state === 'fan'
                                ? '#ae81ff'
                                : '#a6e22e';
                        const percentage = Math.min(
                          100,
                          Math.max(0, ((context.target - 16) / 12) * 100),
                        );
                        return { state, accent, percentage };
                      }}
                    >
                      {({ state, accent, percentage }) => (
                        <>
                          {/* Precision radial dial ticks + active arc */}
                          <div
                            className='absolute inset-3 rounded-full'
                            style={{
                              background: `conic-gradient(from 220deg, ${accent} 0deg, ${accent} ${
                                percentage * 2.8
                              }deg, rgba(255,255,255,0.08) ${percentage * 2.8}deg 280deg, transparent 280deg)`,
                              maskImage:
                                'radial-gradient(farthest-side, transparent calc(100% - 20px), black calc(100% - 19px))',
                            }}
                          />
                          <div className='absolute inset-9 overflow-hidden rounded-full border border-white/15 bg-linear-to-b from-[#161c22] to-[#0b0e12] shadow-[inset_0_8px_24px_rgba(0,0,0,0.85)]'>
                            {/* Subtle glass lens glare */}
                            <div
                              aria-hidden='true'
                              className='pointer-events-none absolute -top-12 -left-10 h-36 w-64 -rotate-12 rounded-full bg-white/[0.045] blur-md'
                            />
                            {/* State-driven 2D thermal / airflow visualization */}
                            {state === 'heating' ? (
                              <svg
                                aria-hidden='true'
                                viewBox='0 0 120 40'
                                className='pointer-events-none absolute inset-x-0 bottom-3 mx-auto h-10 w-36 opacity-70'
                              >
                                <path
                                  d='M18 32 Q28 18 18 6 M46 32 Q56 18 46 6 M74 32 Q84 18 74 6 M102 32 Q112 18 102 6'
                                  fill='none'
                                  stroke='#ff7b9c'
                                  strokeWidth='2.5'
                                  strokeLinecap='round'
                                  className='motion-safe:animate-heat-wave'
                                />
                              </svg>
                            ) : state === 'cooling' ? (
                              <svg
                                aria-hidden='true'
                                viewBox='0 0 120 40'
                                className='pointer-events-none absolute inset-x-0 top-3 mx-auto h-10 w-36 opacity-70'
                              >
                                <g
                                  stroke='#66d9ef'
                                  strokeWidth='2'
                                  strokeLinecap='round'
                                  className='motion-safe:animate-float-gentle'
                                >
                                  <line x1='30' y1='10' x2='30' y2='24' />
                                  <line x1='23' y1='17' x2='37' y2='17' />
                                  <line x1='60' y1='8' x2='60' y2='26' />
                                  <line x1='51' y1='17' x2='69' y2='17' />
                                  <line x1='90' y1='10' x2='90' y2='24' />
                                  <line x1='83' y1='17' x2='97' y2='17' />
                                </g>
                              </svg>
                            ) : state === 'fan' ? (
                              <svg
                                aria-hidden='true'
                                viewBox='0 0 60 60'
                                className='motion-safe:animate-fan-spin pointer-events-none absolute top-4 left-1/2 h-9 w-9 -translate-x-1/2 opacity-55'
                              >
                                <path
                                  d='M30 30 C30 14, 42 12, 38 26 C52 24, 52 38, 36 34 C38 48, 24 48, 26 34 C12 36, 12 22, 26 26 Z'
                                  fill='#ae81ff'
                                />
                              </svg>
                            ) : null}
                          </div>
                        </>
                      )}
                    </Wrapper>
                    <div className='relative text-center'>
                      <p className='text-2xs font-mono tracking-[0.3em] text-[#7f8b93] uppercase'>
                        {translate('dial.target').to(locale)}
                      </p>
                      <Wrapper selector={s => s.context.target}>
                        {target => (
                          <p className='mt-1 font-sans text-7xl font-extrabold tracking-tighter'>
                            {target.toFixed(1)}
                            <span className='text-3xl text-[#9aa6ad]'>°</span>
                          </p>
                        )}
                      </Wrapper>
                      <Wrapper selector={s => s.context.current}>
                        {current => (
                          <p className='mt-1 font-mono text-xs text-[#7f8b93]'>
                            {translate('dial.room').to(locale)} {current.toFixed(1)}{' '}
                            °C
                          </p>
                        )}
                      </Wrapper>
                      <div className='mt-5 flex items-center justify-center gap-3'>
                        <button
                          type='button'
                          aria-label={translate('dial.lowerTarget').to(locale)}
                          onClick={() => service.send('COOLER')}
                          className='flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/6 shadow transition hover:bg-white/15'
                        >
                          <Minus className='h-5 w-5' />
                        </button>
                        <button
                          type='button'
                          aria-label={translate('dial.raiseTarget').to(locale)}
                          onClick={() => service.send('WARMER')}
                          className='flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/6 shadow transition hover:bg-white/15'
                        >
                          <Plus className='h-5 w-5' />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className='space-y-4'>
                  <div className='grid grid-cols-2 gap-3'>
                    <Wrapper selector={s => String(s.value) === 'heating'}>
                      {heating => (
                        <button
                          type='button'
                          onClick={() => service.send('HEAT')}
                          className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                            heating
                              ? 'border-mono-red/60 bg-mono-red/10'
                              : 'border-white/10 bg-white/3 hover:bg-white/6'
                          }`}
                        >
                          <Flame className='text-mono-red h-5 w-5' />
                          <p className='mt-8 font-sans text-lg font-semibold'>
                            {translate('modes.heat').to(locale)}
                          </p>
                          <p className='text-2xs font-mono text-[#7f8b93]'>
                            {translate('modes.toTarget').to(locale)}
                          </p>
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => String(s.value) === 'cooling'}>
                      {cooling => (
                        <button
                          type='button'
                          onClick={() => service.send('COOL')}
                          className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                            cooling
                              ? 'border-mono-cyan/60 bg-mono-cyan/10'
                              : 'border-white/10 bg-white/3 hover:bg-white/6'
                          }`}
                        >
                          <Snowflake className='text-mono-cyan h-5 w-5' />
                          <p className='mt-8 font-sans text-lg font-semibold'>
                            {translate('modes.cool').to(locale)}
                          </p>
                          <p className='text-2xs font-mono text-[#7f8b93]'>
                            {translate('modes.toTarget').to(locale)}
                          </p>
                        </button>
                      )}
                    </Wrapper>
                  </div>

                  <div className='flex gap-3'>
                    <button
                      type='button'
                      onClick={() => service.send('FAN')}
                      className='inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/3 px-4 py-3 font-mono text-xs transition hover:bg-white/6'
                    >
                      <Fan className='text-mono-purple h-4 w-4' /> FAN
                    </button>
                    <button
                      type='button'
                      onClick={() => service.send('POWER')}
                      className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/3 px-4 py-3 font-mono text-xs transition hover:bg-white/6'
                    >
                      <Power className='text-mono-yellow h-4 w-4' /> POWER
                    </button>
                  </div>

                  <div className='rounded-2xl border border-white/10 bg-[#11161a] p-5'>
                    <div className='flex items-center justify-between'>
                      <span className='text-2xs font-mono tracking-widest text-[#7f8b93] uppercase'>
                        {translate('stats.cyclesSettled').to(locale)}
                      </span>
                      <Wrapper
                        selector={({ value, context }) => {
                          const state = String(value);
                          const accent =
                            state === 'heating'
                              ? '#ff7b9c'
                              : state === 'cooling'
                                ? '#66d9ef'
                                : state === 'fan'
                                  ? '#ae81ff'
                                  : '#a6e22e';
                          return { cycles: context.cycles, accent };
                        }}
                      >
                        {({ cycles, accent }) => (
                          <span
                            className='font-mono text-sm font-bold'
                            style={{ color: accent }}
                          >
                            {cycles}
                          </span>
                        )}
                      </Wrapper>
                    </div>
                    <Wrapper selector={s => s.context.message}>
                      {message => (
                        <p className='mt-3 min-h-10 font-sans text-sm leading-relaxed text-[#9aa6ad]'>
                          {message}
                        </p>
                      )}
                    </Wrapper>
                    <div className='text-3xs mt-3 flex flex-wrap gap-1.5 font-mono'>
                      {['needsHeat', 'needsCool', 'after REACHED'].map(item => (
                        <span
                          key={item}
                          className='rounded border border-white/10 px-2 py-1 text-[#7f8b93]'
                        >
                          {item}
                        </span>
                      ))}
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
