import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Check,
  MapPin,
  PackageCheck,
  RotateCcw,
  Truck,
  Warehouse,
} from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-order.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { OrderService } from './-service';

/**
 * Props for the {@linkcode OrderPage} component.
 *
 * @property service - Interpreter of type {@linkcode OrderService} that drives the pipeline.
 */
type Props = { service: OrderService };

/**
 * The five fulfilment milestones in order, each pairing a machine state key
 * with its icon for the progress tracker.
 */
const STEPS = [
  { key: 'placed', icon: Warehouse },
  { key: 'picking', icon: Box },
  { key: 'packed', icon: PackageCheck },
  { key: 'shipped', icon: Truck },
  { key: 'delivered', icon: MapPin },
] as const;

/**
 * Horizontal width of a single milestone column, as a percentage of the tracker.
 * Used to place the track, the fill and the cursor on the exact column centres.
 */
const COLUMN_WIDTH = 100 / STEPS.length;

/**
 * Resolves a machine state value to its milestone index, defaulting to the
 * first step when the state is unknown.
 *
 * @param value - Current machine state value.
 */
const stepIndexOf = (value: unknown) => {
  const index = STEPS.findIndex(step => step.key === String(value));
  return index < 0 ? 0 : index;
};

/**
 * Renders the order example page: a milestone progress tracker, the parcel log
 * and controls that advance, rewind, return or reset the pipeline.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode OrderService} provided by the route.
 *
 * @returns The interactive order fulfilment page.
 */
export const OrderPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const steps = translate('steps').to(locale);

        return (
          <>
            <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#15120c] text-[#f8f2e4]'>
              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-0 opacity-[0.16]'
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(-45deg, #e6db74 0 2px, transparent 2px 22px)',
                }}
              />
              <div className='relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                  <Link
                    to='/machines'
                    className='hover:text-mono-yellow inline-flex items-center gap-2 font-mono text-xs text-[#9b9177] transition-colors'
                  >
                    <ArrowLeft className='h-3.5 w-3.5' />{' '}
                    {translate('header.allMachines').to(locale)}
                  </Link>
                  <span className='text-2xs rounded-full border border-[#403a28] bg-[#1d1911] px-3 py-1 font-mono tracking-widest text-[#c9bf9f] uppercase'>
                    {translate('header.tracking').to(locale)} · ORD-2048
                  </span>
                </div>

                <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
                  <div>
                    <p className='text-mono-yellow font-mono text-xs tracking-[0.3em] uppercase'>
                      {translate('header.kicker').to(locale)}
                    </p>
                    <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
                      {translate('hero.titleLine1').to(locale)}
                      <br />
                      {translate('hero.titleLead').to(locale)}
                      <span className='text-mono-yellow'>
                        {translate('hero.titleState').to(locale)}
                      </span>
                      {translate('hero.titleTail').to(locale)}
                    </h1>
                    <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#c9bf9f]'>
                      {translate('hero.description').to(locale)}
                    </p>
                  </div>
                  <div className='rounded-2xl border border-[#403a28] bg-[#1d1911] px-5 py-4 text-right'>
                    <p className='text-2xs font-mono tracking-widest text-[#9b9177] uppercase'>
                      {translate('hero.observedMoves').to(locale)}
                    </p>
                    <Wrapper selector={s => s.context.moves}>
                      {moves => (
                        <p className='text-mono-green font-mono text-4xl font-bold'>
                          {moves}
                        </p>
                      )}
                    </Wrapper>
                  </div>
                </header>

                <div className='mt-10 rounded-3xl border border-[#403a28] bg-[#1b1710]/90 p-5 sm:p-8'>
                  <div className='relative mb-10 pt-16'>
                    <Wrapper selector={s => stepIndexOf(s.value)}>
                      {index => {
                        const isShipped = index === 3;
                        const isDelivered = index === 4;
                        return (
                          <>
                            {/* Highway / conveyor rail track */}
                            <div className='absolute top-21 right-[10%] left-[10%] h-2 -translate-y-1/2 rounded-full bg-[#2a2519] shadow-inner' />
                            <div
                              className='from-mono-green via-mono-yellow to-mono-orange absolute top-21 left-[10%] h-2 -translate-y-1/2 rounded-full bg-linear-to-r transition-[width] duration-700'
                              style={{ width: `${index * COLUMN_WIDTH}%` }}
                            />
                            {/* Animated 2D Delivery Vehicle / Taped Cardboard Parcel */}
                            <div
                              className='absolute top-0 -translate-x-1/2 transition-[left] duration-700 ease-out'
                              style={{ left: `${(index + 0.5) * COLUMN_WIDTH}%` }}
                            >
                              {isShipped ? (
                                <svg
                                  aria-hidden='true'
                                  viewBox='0 0 64 42'
                                  className='motion-safe:animate-truck-bounce h-12 w-16 drop-shadow-md'
                                >
                                  {/* Exhaust puff */}
                                  <circle
                                    cx='6'
                                    cy='30'
                                    r='4'
                                    fill='#c9bf9f'
                                    opacity='0.45'
                                    className='motion-safe:animate-smoke-puff'
                                  />
                                  {/* Cargo box */}
                                  <rect
                                    x='12'
                                    y='8'
                                    width='30'
                                    height='22'
                                    rx='3'
                                    fill='#d9a05b'
                                    stroke='#403a28'
                                    strokeWidth='2'
                                  />
                                  {/* Cab */}
                                  <path
                                    d='M42 14 L54 14 L58 22 L58 30 L42 30 Z'
                                    fill='#e6db74'
                                    stroke='#403a28'
                                    strokeWidth='2'
                                    strokeLinejoin='round'
                                  />
                                  <path
                                    d='M45 17 L52 17 L55 22 L45 22 Z'
                                    fill='#1b1710'
                                  />
                                  {/* Wheels */}
                                  <circle
                                    cx='22'
                                    cy='32'
                                    r='5.5'
                                    fill='#15120c'
                                    stroke='#9b9177'
                                    strokeWidth='2'
                                  />
                                  <circle
                                    cx='49'
                                    cy='32'
                                    r='5.5'
                                    fill='#15120c'
                                    stroke='#9b9177'
                                    strokeWidth='2'
                                  />
                                </svg>
                              ) : (
                                <div
                                  className={`relative flex h-12 w-12 items-center justify-center rounded-lg border-2 shadow-lg ${
                                    isDelivered
                                      ? 'border-mono-green shadow-mono-green/20 bg-[#1f3319]'
                                      : 'border-[#c99b52] bg-linear-to-b from-[#b88642] to-[#8f6329]'
                                  }`}
                                >
                                  {/* Packing tape seam */}
                                  {!isDelivered ? (
                                    <span
                                      aria-hidden='true'
                                      className='absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 bg-[#e6d1a3]/60'
                                    />
                                  ) : null}
                                  {isDelivered ? (
                                    <Check className='text-mono-green h-6 w-6' />
                                  ) : (
                                    <Box className='relative h-5 w-5 text-[#2b1f0e]' />
                                  )}
                                </div>
                              )}
                            </div>
                            <div className='grid grid-cols-5'>
                              {STEPS.map((step, stepIndex) => {
                                const last = stepIndex === STEPS.length - 1;
                                const done =
                                  index > stepIndex || (last && index === stepIndex);
                                const active = index === stepIndex && !done;
                                const Icon = step.icon;
                                return (
                                  <div
                                    key={step.key}
                                    className='z-10 flex flex-col items-center text-center'
                                  >
                                    <span
                                      className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                                        done
                                          ? 'border-mono-green bg-mono-green text-[#15120c]'
                                          : active
                                            ? 'border-mono-yellow bg-mono-yellow/10 text-mono-yellow'
                                            : 'border-[#403a28] bg-[#15120c] text-[#9b9177]'
                                      }`}
                                    >
                                      {done ? (
                                        <Check className='h-4 w-4' />
                                      ) : (
                                        <Icon className='h-4 w-4' />
                                      )}
                                    </span>
                                    <span
                                      className={`text-2xs mt-2 font-mono ${
                                        active
                                          ? 'text-mono-yellow'
                                          : done
                                            ? 'text-mono-green'
                                            : 'text-[#9b9177]'
                                      }`}
                                    >
                                      {steps[step.key]}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </>
                        );
                      }}
                    </Wrapper>
                  </div>

                  <div className='grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_0.9fr]'>
                    <div className='rounded-2xl border border-[#403a28] bg-[#15120c] p-5'>
                      <p className='text-2xs font-mono tracking-widest text-[#9b9177] uppercase'>
                        {translate('log.title').to(locale)}
                      </p>
                      <Wrapper selector={s => s.context.message}>
                        {message => (
                          <p className='mt-2 min-h-14 font-sans text-base leading-relaxed'>
                            {message}
                          </p>
                        )}
                      </Wrapper>
                      <div className='mt-4 flex flex-wrap gap-2'>
                        <Wrapper selector={s => String(s.value) === 'delivered'}>
                          {disabled => (
                            <button
                              type='button'
                              onClick={() => service.send('ADVANCE')}
                              disabled={disabled}
                              className='bg-mono-yellow inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-bold text-[#15120c] transition hover:bg-[#f2e894] disabled:cursor-not-allowed disabled:opacity-30'
                            >
                              ADVANCE <ArrowRight className='h-4 w-4' />
                            </button>
                          )}
                        </Wrapper>
                        <Wrapper
                          selector={s =>
                            !['picking', 'packed', 'shipped'].includes(
                              String(s.value),
                            )
                          }
                        >
                          {disabled => (
                            <button
                              type='button'
                              onClick={() => service.send('BACK')}
                              disabled={disabled}
                              className='inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#403a28] px-4 py-2.5 font-mono text-xs text-[#c9bf9f] transition hover:bg-[#221d13] disabled:cursor-not-allowed disabled:opacity-30'
                            >
                              <ArrowLeft className='h-4 w-4' /> BACK
                            </button>
                          )}
                        </Wrapper>
                        <Wrapper selector={s => String(s.value) !== 'delivered'}>
                          {disabled => (
                            <button
                              type='button'
                              onClick={() => service.send('RETURN')}
                              disabled={disabled}
                              className='text-mono-orange inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#5a4830] px-4 py-2.5 font-mono text-xs transition hover:bg-[#241a0f] disabled:cursor-not-allowed disabled:opacity-30'
                            >
                              <RotateCcw className='h-4 w-4' /> RETURN
                            </button>
                          )}
                        </Wrapper>
                        <button
                          type='button'
                          onClick={() => service.send('RESET')}
                          className='inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#403a28] px-4 py-2.5 font-mono text-xs text-[#9b9177] transition hover:bg-[#221d13]'
                        >
                          RESET
                        </button>
                      </div>
                    </div>

                    <div className='rounded-2xl border border-[#403a28] bg-[#15120c] p-5'>
                      <div className='flex items-center justify-between'>
                        <span className='text-2xs font-mono tracking-widest text-[#9b9177] uppercase'>
                          {translate('log.currentState').to(locale)}
                        </span>
                        <Wrapper selector={s => String(s.value)}>
                          {state => (
                            <span className='text-2xs text-mono-yellow rounded border border-[#403a28] px-2 py-0.5 font-mono'>
                              {state}
                            </span>
                          )}
                        </Wrapper>
                      </div>
                      <Wrapper
                        selector={s =>
                          STEPS.findIndex(step => step.key === String(s.value))
                        }
                      >
                        {index => (
                          <div className='text-2xs mt-4 space-y-2 font-mono'>
                            {[
                              translate('log.afterPick').to(locale),
                              translate('log.afterPack').to(locale),
                              translate('log.afterShip').to(locale),
                              translate('log.afterDeliver').to(locale),
                            ].map((label, stepIndex) => (
                              <div
                                key={stepIndex}
                                className='flex items-center justify-between border-b border-[#2b2619] pb-1.5 last:border-0'
                              >
                                <span
                                  className={
                                    stepIndex <= index
                                      ? 'text-mono-green'
                                      : 'text-[#9b9177]'
                                  }
                                >
                                  {label}
                                </span>
                                <span
                                  className={
                                    stepIndex <= index
                                      ? 'text-mono-green'
                                      : 'text-[#9b9177]'
                                  }
                                >
                                  {stepIndex < index
                                    ? translate('log.fired').to(locale)
                                    : stepIndex === index
                                      ? translate('log.armed').to(locale)
                                      : '—'}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </Wrapper>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      }}
    </LocaleC>
  );
};
