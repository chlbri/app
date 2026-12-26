import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Lightbulb, Power, RotateCcw } from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-desk-lamp.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { DeskLampService } from './-service';

/**
 * Props accepted by {@linkcode DeskLampPage}: the shared desk lamp service of
 * type {@linkcode DeskLampService}.
 */
type Props = { service: DeskLampService };

/** Translation key of the brightness label, indexed by level. */
const LEVEL_KEYS = [
  'meter.off',
  'meter.low',
  'meter.medium',
  'meter.high',
  'meter.max',
] as const;

/** Background glow opacity indexed by brightness level. */
const GLOW_OPACITY = [0, 0.2, 0.4, 0.6, 0.85];

/** Bulb colour for each brightness level index. */
const LEVEL_COLOR = ['#3b4034', '#c9c17a', '#e6db74', '#f2e05a', '#f8e71c'];

/** Step markers drawn along the brightness meter. */
const METER_STEPS = [1, 2, 3, 4];

/**
 * Desk lamp page that renders the glow, bulb colour, brightness meter and
 * switch controls driven by the lamp state machine.
 *
 * @param props - Page props; `props.service` is the desk lamp service to bind.
 */
export const DeskLampPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#12140e] text-[#f1f4e9]'>
            <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='hover:text-mono-yellow inline-flex items-center gap-2 font-mono text-xs text-[#8e9585] transition-colors'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('nav.allMachines').to(locale)}
                </Link>
                <Wrapper selector={s => String(s.value)}>
                  {state => (
                    <span className='text-2xs rounded-full border border-[#3b4034] bg-[#171a12] px-3 py-1 font-mono tracking-widest text-[#aeb59f] uppercase'>
                      {translate('header.stateLead').to(locale)}
                      {state}
                    </span>
                  )}
                </Wrapper>
              </div>

              <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
                <div>
                  <p className='text-mono-yellow font-mono text-xs tracking-[0.3em] uppercase'>
                    {translate('hero.kicker').to(locale)}
                  </p>
                  <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
                    {translate('hero.titleLead').to(locale)}
                    <br />
                    <span className='text-[#f8e71c]'>
                      {translate('hero.titleAccent').to(locale)}
                    </span>
                  </h1>
                  <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#aeb59f]'>
                    {translate('hero.description').to(locale)}
                  </p>
                </div>
                <div className='rounded-xl border border-[#3b4034] bg-[#171a12] px-4 py-3 text-center'>
                  <p className='text-2xs font-mono tracking-widest text-[#8e9585] uppercase'>
                    {translate('stats.switches').to(locale)}
                  </p>
                  <Wrapper selector={s => s.context.switches}>
                    {switches => (
                      <p className='text-mono-yellow mt-1 font-mono text-2xl font-bold'>
                        {switches}
                      </p>
                    )}
                  </Wrapper>
                </div>
              </header>

              <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]'>
                <div className='relative flex min-h-104 flex-col items-center justify-center overflow-hidden rounded-3xl border border-[#3b4034] bg-linear-to-b from-[#191c13] to-[#0d0f0a] p-6'>
                  <Wrapper selector={s => s.context.level}>
                    {level => {
                      const glowOpacity = GLOW_OPACITY[level] ?? 0;
                      const bulbColor = LEVEL_COLOR[level] ?? LEVEL_COLOR[0];
                      const lit = level > 0;
                      return (
                        <div className='relative flex w-full max-w-[360px] flex-col items-center'>
                          <svg
                            viewBox='0 0 360 280'
                            role='img'
                            aria-label={translate(
                              LEVEL_KEYS[level] ?? LEVEL_KEYS[0],
                            ).to(locale)}
                            className='h-auto w-full'
                          >
                            <defs>
                              <linearGradient
                                id='lamp-cone'
                                x1='0'
                                y1='0'
                                x2='0'
                                y2='1'
                              >
                                <stop
                                  offset='0%'
                                  stopColor={bulbColor}
                                  stopOpacity={glowOpacity * 0.72}
                                />
                                <stop
                                  offset='100%'
                                  stopColor={bulbColor}
                                  stopOpacity='0'
                                />
                              </linearGradient>
                              <linearGradient
                                id='lamp-shade'
                                x1='0'
                                y1='0'
                                x2='1'
                                y2='1'
                              >
                                <stop offset='0%' stopColor='#4c5440' />
                                <stop offset='55%' stopColor='#2b3024' />
                                <stop offset='100%' stopColor='#181b14' />
                              </linearGradient>
                              <linearGradient
                                id='wood-desk'
                                x1='0'
                                y1='0'
                                x2='0'
                                y2='1'
                              >
                                <stop offset='0%' stopColor='#3b2f24' />
                                <stop offset='100%' stopColor='#201912' />
                              </linearGradient>
                            </defs>

                            {/* Volumetric 2D Light Cone */}
                            <polygon
                              points='168,124 252,124 338,242 92,242'
                              fill='url(#lamp-cone)'
                              className='transition-opacity duration-500 motion-reduce:transition-none'
                            />

                            {/* Desk surface */}
                            <rect
                              x='20'
                              y='242'
                              width='320'
                              height='22'
                              rx='4'
                              fill='url(#wood-desk)'
                              stroke='#4f4032'
                              strokeWidth='1.5'
                            />
                            {/* Warm light pool on desk */}
                            <ellipse
                              cx='210'
                              cy='244'
                              rx='94'
                              ry='8'
                              fill={bulbColor}
                              opacity={glowOpacity * 0.45}
                              className='transition-opacity duration-500'
                            />

                            {/* Weighted architect lamp base */}
                            <path
                              d='M68 242 C72 224, 134 224, 138 242 Z'
                              fill='#2d3326'
                              stroke='#4c5440'
                              strokeWidth='2'
                            />
                            <rect
                              x='95'
                              y='218'
                              width='16'
                              height='12'
                              rx='3'
                              fill='#3d4434'
                            />

                            {/* Lower articulated double arm */}
                            <line
                              x1='99'
                              y1='220'
                              x2='74'
                              y2='138'
                              stroke='#525a46'
                              strokeWidth='4.5'
                              strokeLinecap='round'
                            />
                            <line
                              x1='109'
                              y1='220'
                              x2='84'
                              y2='138'
                              stroke='#3a4031'
                              strokeWidth='4'
                              strokeLinecap='round'
                            />

                            {/* Elbow pivot joint */}
                            <circle
                              cx='79'
                              cy='136'
                              r='8'
                              fill='#262b20'
                              stroke='#6a745b'
                              strokeWidth='2.5'
                            />
                            <circle cx='79' cy='136' r='3' fill='#aeb59f' />

                            {/* Upper boom arm */}
                            <line
                              x1='82'
                              y1='132'
                              x2='196'
                              y2='64'
                              stroke='#5a634d'
                              strokeWidth='5'
                              strokeLinecap='round'
                            />
                            {/* Tension spring */}
                            <line
                              x1='96'
                              y1='126'
                              x2='142'
                              y2='98'
                              stroke='#8e9585'
                              strokeWidth='2'
                              strokeDasharray='3 3'
                            />

                            {/* Head swivel joint */}
                            <circle
                              cx='198'
                              cy='64'
                              r='7'
                              fill='#262b20'
                              stroke='#6a745b'
                              strokeWidth='2'
                            />

                            {/* Spun-metal dome shade */}
                            <path
                              d='M188 70 L214 70 L256 124 L164 124 Z'
                              fill='url(#lamp-shade)'
                              stroke='#5a634d'
                              strokeWidth='2'
                              strokeLinejoin='round'
                            />
                            <ellipse
                              cx='210'
                              cy='124'
                              rx='46'
                              ry='8'
                              fill={lit ? '#3e3a20' : '#181b14'}
                              stroke='#5a634d'
                              strokeWidth='1.5'
                            />

                            {/* Glowing Edison Bulb + Filament */}
                            <circle
                              cx='210'
                              cy='126'
                              r='15'
                              fill={bulbColor}
                              opacity={lit ? 0.95 : 0.45}
                              className='transition-all duration-500'
                            />
                            {lit ? (
                              <>
                                <circle
                                  cx='210'
                                  cy='126'
                                  r='24'
                                  fill={bulbColor}
                                  opacity={glowOpacity * 0.45}
                                />
                                <path
                                  d='M206 122 Q210 132 214 122'
                                  fill='none'
                                  stroke='#ffffff'
                                  strokeWidth='2'
                                  strokeLinecap='round'
                                />
                              </>
                            ) : null}

                            {/* Subtle floating dust motes when lit */}
                            {lit ? (
                              <g
                                fill='#fef9c3'
                                opacity={glowOpacity * 0.7}
                                className='motion-safe:animate-float-gentle'
                              >
                                <circle cx='186' cy='168' r='1.5' />
                                <circle cx='236' cy='184' r='1.2' />
                                <circle cx='204' cy='208' r='1.6' />
                                <circle cx='252' cy='218' r='1.1' />
                              </g>
                            ) : null}
                          </svg>

                          <div className='mt-2 flex items-end gap-1.5'>
                            {METER_STEPS.map(step => (
                              <span
                                key={step}
                                className='w-3 rounded-sm transition-colors duration-500 motion-reduce:transition-none'
                                style={{
                                  height: `${step * 10}px`,
                                  backgroundColor:
                                    level >= step ? '#e6db74' : '#2b3024',
                                }}
                              />
                            ))}
                            <span className='ml-2 font-mono text-xs tracking-widest text-[#8e9585] uppercase'>
                              {translate(LEVEL_KEYS[level] ?? LEVEL_KEYS[0]).to(
                                locale,
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    }}
                  </Wrapper>

                  <Wrapper
                    selector={({ value, context }) => ({
                      lit: context.level > 0,
                      state: String(value),
                    })}
                  >
                    {({ lit, state }) => (
                      <div className='absolute top-5 left-5 flex items-center gap-2'>
                        <span
                          className='h-2.5 w-2.5 rounded-full transition-colors duration-500 motion-reduce:transition-none'
                          style={{ backgroundColor: lit ? '#f8e71c' : '#3b4034' }}
                        />
                        <span className='text-2xs font-mono tracking-widest text-[#aeb59f] uppercase'>
                          {state}
                        </span>
                      </div>
                    )}
                  </Wrapper>
                </div>

                <aside className='space-y-4'>
                  <div className='rounded-2xl border border-[#3b4034] bg-[#171a12] p-5'>
                    <p className='text-2xs font-mono tracking-widest text-[#8e9585] uppercase'>
                      {translate('controls.title').to(locale)}
                    </p>
                    <div className='mt-3 space-y-2'>
                      <Wrapper
                        selector={({ context }) => {
                          const level = context.level;
                          return { off: level === 0, max: level === 4 };
                        }}
                      >
                        {({ off, max }) => (
                          <button
                            type='button'
                            onClick={() => service.send('TOGGLE')}
                            className='bg-mono-yellow inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 font-sans text-sm font-bold text-[#12140e] transition hover:bg-[#f0e78a]'
                          >
                            {off ? (
                              <Lightbulb className='h-4 w-4' />
                            ) : (
                              <Power className='h-4 w-4' />
                            )}
                            {translate(
                              off
                                ? 'controls.turnOn'
                                : max
                                  ? 'controls.turnOff'
                                  : 'controls.brighter',
                            ).to(locale)}
                          </button>
                        )}
                      </Wrapper>
                      <Wrapper selector={s => s.context.level === 0}>
                        {off => (
                          <button
                            type='button'
                            onClick={() => service.send('OFF')}
                            disabled={off}
                            className='inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#3b4034] py-2.5 font-mono text-xs text-[#aeb59f] transition hover:bg-[#20251a] disabled:cursor-not-allowed disabled:opacity-30'
                          >
                            <RotateCcw className='h-4 w-4' />{' '}
                            {translate('controls.turnOff').to(locale)}
                          </button>
                        )}
                      </Wrapper>
                    </div>
                  </div>

                  <div className='rounded-2xl border border-[#3b4034] bg-[#171a12] p-5'>
                    <p className='text-2xs font-mono tracking-widest text-[#8e9585] uppercase'>
                      {translate('message.label').to(locale)}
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
                      {translate('why.title').to(locale)}
                    </p>
                    <p className='mt-2 font-sans text-xs leading-relaxed text-[#aeb59f]'>
                      {translate('why.bodyLead').to(locale)}
                      <code className='text-mono-yellow font-mono'>
                        service.value
                      </code>
                      {translate('why.bodyTail').to(locale)}
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </>
      )}
    </LocaleC>
  );
};
