import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Coffee, Droplets, Power, Sparkles, X } from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-coffee.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { CoffeeService } from './-service';

/**
 * Props accepted by {@linkcode CoffeePage}: the shared coffee machine service
 * of type {@linkcode CoffeeService}.
 */
type Props = { service: CoffeeService };

/**
 * Barista station page that renders the espresso machine, water and bean
 * gauges, recipe controls and the live brewing pipeline.
 *
 * @param props - Page props; `props.service` is the coffee machine service
 * to bind.
 */
export const CoffeePage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#f2e7d5] text-[#2a1d14]'>
            <div
              aria-hidden='true'
              className='pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#c98b58]/25 blur-3xl'
            />
            <div className='relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='inline-flex items-center gap-2 font-mono text-xs text-[#7a6453] transition-colors hover:text-[#2a1d14]'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('nav.allMachines').to(locale)}
                </Link>
                <span className='text-2xs rounded-full border border-[#b99a7c] bg-white/40 px-3 py-1 font-mono tracking-widest text-[#7a6453] uppercase'>
                  {translate('hero.badge').to(locale)}
                </span>
              </div>

              <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
                <div>
                  <p className='font-mono text-xs tracking-[0.3em] text-[#7a3f1c] uppercase'>
                    {translate('hero.kicker').to(locale)}
                  </p>
                  <h1 className='mt-2 font-serif text-5xl font-bold tracking-tight sm:text-7xl'>
                    {translate('hero.titleLead').to(locale)}
                    <br />
                    <span className='text-[#7a3f1c] italic'>
                      {translate('hero.titleAccent').to(locale)}
                    </span>
                    {translate('hero.titleTail').to(locale)}
                  </h1>
                  <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#6b5546]'>
                    {translate('hero.description').to(locale)}
                  </p>
                </div>
                <div className='rounded-2xl border border-[#d6c0a5] bg-white/50 px-5 py-4 text-center'>
                  <p className='text-2xs font-mono tracking-widest text-[#5f4c3c] uppercase'>
                    {translate('stats.cupsPulled').to(locale)}
                  </p>
                  <Wrapper selector={s => s.context.cups}>
                    {cups => (
                      <p className='font-serif text-4xl font-bold text-[#7a3f1c]'>
                        {cups}
                      </p>
                    )}
                  </Wrapper>
                </div>
              </header>

              <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_0.95fr]'>
                <div className='relative rounded-[2.5rem] border border-[#c8ad8e] bg-linear-to-b from-[#e7d5bd] to-[#d8c1a2] p-5 shadow-2xl shadow-[#6b4a2a]/20 sm:p-8'>
                  <Wrapper
                    selector={({ value }) => {
                      const state = String(value);
                      return {
                        brewing: state.startsWith('brewing'),
                        drinking: state === 'drinking',
                        off: state === 'off',
                        cleaning: state === 'cleaning',
                        maintenance: state === 'maintenance',
                      };
                    }}
                  >
                    {({ brewing, drinking, off, cleaning, maintenance }) => (
                      <div className='absolute top-5 right-6 flex items-center gap-2'>
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            brewing
                              ? 'bg-[#b6452c] motion-safe:animate-pulse'
                              : drinking
                                ? 'bg-[#c9a227] motion-safe:animate-pulse'
                                : off
                                  ? 'bg-[#9d8b78]'
                                  : 'bg-[#5c8a4a]'
                          }`}
                        />
                        <span className='text-2xs font-mono tracking-wider text-[#6f5743] uppercase'>
                          {off
                            ? translate('status.off').to(locale)
                            : cleaning
                              ? translate('status.descaling').to(locale)
                              : maintenance
                                ? translate('status.needsStock').to(locale)
                                : drinking
                                  ? translate('status.sipping').to(locale)
                                  : brewing
                                    ? translate('status.brewing').to(locale)
                                    : translate('status.ready').to(locale)}
                        </span>
                      </div>
                    )}
                  </Wrapper>

                  <div className='mx-auto mt-8 flex max-w-md flex-col items-center'>
                    <Wrapper
                      selector={({ value, context }) => {
                        const state = String(value);
                        const fill =
                          state === 'brewing.pouring'
                            ? 78
                            : state === 'brewing.extracting'
                              ? 44
                              : state === 'brewing.grinding'
                                ? 16
                                : context.cup === 'full'
                                  ? 74
                                  : 0;
                        return {
                          state,
                          fill,
                          cup: context.cup,
                          cupTone: context.cupTone,
                          shakes: context.shakes,
                          recipe: context.recipe,
                          water: context.water,
                          beans: context.beans,
                          off: state === 'off',
                          grinding: state === 'brewing.grinding',
                          extracting: state === 'brewing.extracting',
                          pouring: state === 'brewing.pouring',
                          drinking: state === 'drinking',
                          cleaning: state === 'cleaning',
                        };
                      }}
                    >
                      {({
                        fill,
                        cup,
                        cupTone,
                        shakes,
                        recipe,
                        water,
                        beans,
                        off,
                        grinding,
                        extracting,
                        pouring,
                        drinking,
                        cleaning,
                      }) => {
                        const isFlowing = extracting || pouring || cleaning;
                        const isHot =
                          (cup === 'full' || pouring || drinking) && !off;
                        const pressureAngle = extracting
                          ? 62
                          : pouring
                            ? 44
                            : grinding
                              ? 12
                              : off
                                ? -75
                                : -28;
                        const liquidBottom =
                          cupTone === 'light' ? '#b9825a' : '#2c170b';
                        const liquidTop =
                          cupTone === 'light' ? '#ecd2b0' : '#7a4526';
                        const cupLiquidHeight = (fill / 100) * 60;

                        return (
                          <div className='relative w-full max-w-[340px]'>
                            <svg
                              viewBox='0 0 340 310'
                              role='img'
                              aria-label={translate('machine.groupHead').to(locale)}
                              className='h-auto w-full drop-shadow-lg'
                            >
                              <defs>
                                <linearGradient
                                  id='espresso-steel'
                                  x1='0'
                                  y1='0'
                                  x2='1'
                                  y2='0'
                                >
                                  <stop offset='0%' stopColor='#3b2a1f' />
                                  <stop offset='28%' stopColor='#5a4030' />
                                  <stop offset='55%' stopColor='#35241a' />
                                  <stop offset='100%' stopColor='#241811' />
                                </linearGradient>
                                <linearGradient
                                  id='chrome-bezel'
                                  x1='0'
                                  y1='0'
                                  x2='1'
                                  y2='0'
                                >
                                  <stop offset='0%' stopColor='#8a7b6c' />
                                  <stop offset='40%' stopColor='#efe4d6' />
                                  <stop offset='75%' stopColor='#9d8b79' />
                                  <stop offset='100%' stopColor='#6d5c4d' />
                                </linearGradient>
                                <linearGradient
                                  id='cup-liquid-grad'
                                  x1='0'
                                  y1='1'
                                  x2='0'
                                  y2='0'
                                >
                                  <stop offset='0%' stopColor={liquidBottom} />
                                  <stop offset='100%' stopColor={liquidTop} />
                                </linearGradient>
                                <clipPath id='cup-interior-clip'>
                                  <path d='M124 214 L216 214 L210 264 Q208 276 194 276 L146 276 Q132 276 130 264 Z' />
                                </clipPath>
                              </defs>

                              {/* Bean hopper on top */}
                              <path
                                d='M132 10 L208 10 L196 42 L144 42 Z'
                                fill='#f4eadc'
                                fillOpacity='0.45'
                                stroke='#5a4030'
                                strokeWidth='2.5'
                              />
                              <ellipse
                                cx='170'
                                cy='10'
                                rx='38'
                                ry='5'
                                fill='#4b3526'
                              />
                              {/* Coffee beans level */}
                              <g
                                className={
                                  grinding ? 'motion-safe:animate-cup-shake' : ''
                                }
                              >
                                <path
                                  d={`M${142 - beans} ${40 - beans * 4} L${198 + beans} ${40 - beans * 4} L194 42 L146 42 Z`}
                                  fill='#4a2713'
                                />
                                {beans > 0 ? (
                                  <g fill='#2b1408' opacity='0.85'>
                                    <ellipse cx='158' cy='35' rx='5' ry='3' />
                                    <ellipse cx='172' cy='34' rx='5' ry='3' />
                                    <ellipse cx='184' cy='36' rx='5' ry='3' />
                                  </g>
                                ) : null}
                              </g>

                              {/* Main espresso chassis */}
                              <rect
                                x='52'
                                y='42'
                                width='236'
                                height='238'
                                rx='18'
                                fill='url(#espresso-steel)'
                                stroke='#241811'
                                strokeWidth='3'
                              />
                              {/* Upper brushed control deck */}
                              <rect
                                x='64'
                                y='52'
                                width='212'
                                height='68'
                                rx='10'
                                fill='#1e140e'
                                stroke='#6b4a33'
                                strokeWidth='1.5'
                              />

                              {/* Water sight-tube on left side */}
                              <rect
                                x='76'
                                y='62'
                                width='14'
                                height='48'
                                rx='4'
                                fill='#120c08'
                                stroke='#5a4030'
                                strokeWidth='1.5'
                              />
                              <rect
                                x='78'
                                y={108 - (water / 6) * 44}
                                width='10'
                                height={(water / 6) * 44}
                                rx='2.5'
                                fill='#6f97b5'
                                className='transition-all duration-500'
                              />

                              {/* Analog Bar Pressure Gauge */}
                              <circle
                                cx='170'
                                cy='86'
                                r='23'
                                fill='#f7efe2'
                                stroke='url(#chrome-bezel)'
                                strokeWidth='4'
                              />
                              <path
                                d='M154 94 A17 17 0 1 1 186 94'
                                fill='none'
                                stroke='#cbb49a'
                                strokeWidth='2.5'
                              />
                              <path
                                d='M174 69 A17 17 0 0 1 186 88'
                                fill='none'
                                stroke='#b6452c'
                                strokeWidth='3'
                              />
                              <g
                                style={{
                                  transform: `rotate(${pressureAngle}deg)`,
                                  transformOrigin: '170px 86px',
                                  transition:
                                    'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
                                }}
                              >
                                <line
                                  x1='170'
                                  y1='86'
                                  x2='170'
                                  y2='67'
                                  stroke='#b6452c'
                                  strokeWidth='2.2'
                                  strokeLinecap='round'
                                />
                              </g>
                              <circle cx='170' cy='86' r='3' fill='#2d1f17' />

                              {/* Status indicator LEDs */}
                              <circle
                                cx='248'
                                cy='74'
                                r='4.5'
                                fill={off ? '#4b3b30' : '#5c8a4a'}
                              />
                              <circle
                                cx='248'
                                cy='94'
                                r='4.5'
                                fill={
                                  isFlowing
                                    ? '#d8653f'
                                    : drinking
                                      ? '#c9a227'
                                      : '#4b3b30'
                                }
                              />

                              {/* Recessed brewing bay */}
                              <rect
                                x='76'
                                y='124'
                                width='188'
                                height='152'
                                rx='10'
                                fill='#140d09'
                              />
                              {/* Drip tray grate */}
                              <rect
                                x='76'
                                y='268'
                                width='188'
                                height='14'
                                rx='4'
                                fill='url(#chrome-bezel)'
                              />
                              <path
                                d='M90 275 H250'
                                stroke='#3b2a1f'
                                strokeWidth='2'
                                strokeDasharray='8 6'
                              />

                              {/* Chrome group head & portafilter */}
                              <rect
                                x='134'
                                y='124'
                                width='72'
                                height='22'
                                rx='4'
                                fill='url(#chrome-bezel)'
                              />
                              <path
                                d='M146 146 L194 146 L188 164 L152 164 Z'
                                fill='#2b1d15'
                                stroke='#9d8b79'
                                strokeWidth='2'
                              />
                              {/* Portafilter handle */}
                              <rect
                                x='190'
                                y='148'
                                width='56'
                                height='10'
                                rx='5'
                                fill='#241811'
                                stroke='#6b4a33'
                                strokeWidth='1.5'
                              />
                              {/* Twin spouts */}
                              <rect
                                x='158'
                                y='164'
                                width='6'
                                height='12'
                                rx='2'
                                fill='#cbb8a3'
                              />
                              <rect
                                x='176'
                                y='164'
                                width='6'
                                height='12'
                                rx='2'
                                fill='#cbb8a3'
                              />

                              {/* Animated Espresso / Cleaning Stream */}
                              {isFlowing ? (
                                <g>
                                  <line
                                    x1='161'
                                    y1='176'
                                    x2='161'
                                    y2='244'
                                    stroke={cleaning ? '#8ecae6' : '#8b4513'}
                                    strokeWidth='3.5'
                                    strokeDasharray='10 6'
                                    strokeLinecap='round'
                                    className='motion-safe:animate-pour-stream'
                                  />
                                  <line
                                    x1='179'
                                    y1='176'
                                    x2='179'
                                    y2='244'
                                    stroke={cleaning ? '#8ecae6' : '#c68642'}
                                    strokeWidth='3.5'
                                    strokeDasharray='10 6'
                                    strokeLinecap='round'
                                    className='motion-safe:animate-pour-stream'
                                  />
                                </g>
                              ) : null}

                              {/* Rising Steam Wisps when hot */}
                              {isHot ? (
                                <g
                                  fill='none'
                                  stroke='#f4eadc'
                                  strokeWidth='2.5'
                                  strokeLinecap='round'
                                  opacity='0.65'
                                >
                                  <path
                                    d='M148 206 Q142 192 150 180'
                                    className='motion-safe:animate-steam-rise'
                                  />
                                  <path
                                    d='M170 202 Q178 188 168 174'
                                    className='motion-safe:animate-steam-rise'
                                    style={{ animationDelay: '0.55s' }}
                                  />
                                  <path
                                    d='M192 206 Q186 192 194 180'
                                    className='motion-safe:animate-steam-rise'
                                    style={{ animationDelay: '1.1s' }}
                                  />
                                </g>
                              ) : null}

                              {/* Ceramic Cup & Saucer */}
                              <g
                                key={shakes}
                                data-cup={cup}
                                className={`transition-[transform,opacity] duration-500 ease-out ${
                                  cup === 'none'
                                    ? 'translate-y-4 opacity-0'
                                    : 'translate-y-0 opacity-100'
                                } ${shakes > 0 ? 'motion-safe:animate-cup-shake' : ''}`}
                              >
                                {/* Cup handle */}
                                <path
                                  d='M212 224 C234 224, 234 256, 210 256'
                                  fill='none'
                                  stroke='#f4eadc'
                                  strokeWidth='7'
                                  strokeLinecap='round'
                                />
                                <path
                                  d='M212 224 C234 224, 234 256, 210 256'
                                  fill='none'
                                  stroke='#4b3526'
                                  strokeWidth='2'
                                  strokeLinecap='round'
                                />
                                {/* Cup ceramic body */}
                                <path
                                  d='M122 212 L218 212 L211 264 Q209 278 194 278 L146 278 Q131 278 129 264 Z'
                                  fill='#f4eadc'
                                  stroke='#4b3526'
                                  strokeWidth='3'
                                />
                                {/* Rising coffee liquid + crema */}
                                <g clipPath='url(#cup-interior-clip)'>
                                  <rect
                                    x='120'
                                    y={276 - cupLiquidHeight}
                                    width='100'
                                    height={cupLiquidHeight + 6}
                                    fill='url(#cup-liquid-grad)'
                                    className='transition-all duration-700'
                                  />
                                  {fill > 10 ? (
                                    <rect
                                      x='120'
                                      y={276 - cupLiquidHeight}
                                      width='100'
                                      height='5'
                                      fill='#d9a066'
                                      className='transition-all duration-700'
                                    />
                                  ) : null}
                                </g>
                                {/* Ceramic specular highlight */}
                                <path
                                  d='M134 222 L137 262'
                                  stroke='#ffffff'
                                  strokeWidth='3'
                                  strokeLinecap='round'
                                  opacity='0.55'
                                />
                                {/* Recipe stamp */}
                                <text
                                  x='170'
                                  y='246'
                                  textAnchor='middle'
                                  fill={fill > 45 ? '#f8ecdc' : '#6b5546'}
                                  fontSize='9'
                                  fontFamily='monospace'
                                  fontWeight='700'
                                  letterSpacing='2'
                                >
                                  {(recipe === 'none'
                                    ? translate('recipe.empty').to(locale)
                                    : recipe
                                  ).toUpperCase()}
                                </text>
                                {/* Saucer */}
                                <ellipse
                                  cx='170'
                                  cy='280'
                                  rx='64'
                                  ry='5.5'
                                  fill='#e9dac6'
                                  stroke='#8c7258'
                                  strokeWidth='2'
                                />
                              </g>
                            </svg>
                          </div>
                        );
                      }}
                    </Wrapper>

                    <Wrapper
                      selector={({ value, context }) => {
                        const state = String(value);
                        return {
                          brewing: state.startsWith('brewing'),
                          grinding: state === 'brewing.grinding',
                          extracting: state === 'brewing.extracting',
                          pouring: state === 'brewing.pouring',
                          message: context.message,
                        };
                      }}
                    >
                      {({ brewing, grinding, extracting, pouring, message }) =>
                        brewing ? (
                          <div className='text-2xs mt-4 flex gap-2 font-mono text-[#7a3f1c]'>
                            <span
                              className={grinding ? 'font-bold' : 'text-[#5f4c3c]'}
                            >
                              {translate('pipeline.grind').to(locale)}
                            </span>
                            <span aria-hidden='true'>→</span>
                            <span
                              className={extracting ? 'font-bold' : 'text-[#5f4c3c]'}
                            >
                              {translate('pipeline.extract').to(locale)}
                            </span>
                            <span aria-hidden='true'>→</span>
                            <span
                              className={pouring ? 'font-bold' : 'text-[#5f4c3c]'}
                            >
                              {translate('pipeline.pour').to(locale)}
                            </span>
                          </div>
                        ) : (
                          <div className='text-2xs mt-4 font-mono text-[#5f4c3c]'>
                            {message}
                          </div>
                        )
                      }
                    </Wrapper>
                  </div>
                </div>

                <div className='space-y-4'>
                  <div className='rounded-2xl border border-[#d6c0a5] bg-white/50 p-5'>
                    <div className='flex items-center gap-2 text-[#7a3f1c]'>
                      <Sparkles className='h-4 w-4' />
                      <span className='text-2xs font-mono tracking-widest uppercase'>
                        {translate('recipe.label').to(locale)}
                      </span>
                    </div>
                    <Wrapper
                      selector={({ value }) =>
                        ['off', 'cleaning'].includes(String(value))
                      }
                    >
                      {disabled => (
                        <div className='mt-3 grid grid-cols-2 gap-2'>
                          <button
                            type='button'
                            disabled={disabled}
                            onClick={() => service.send('ESPRESSO')}
                            className='cursor-pointer rounded-xl bg-[#3b2a1f] px-4 py-3 font-sans text-sm font-semibold text-[#f4eadc] transition hover:bg-[#5b402d] disabled:opacity-40'
                          >
                            {translate('recipe.espresso').to(locale)}
                          </button>
                          <button
                            type='button'
                            disabled={disabled}
                            onClick={() => service.send('LATTE')}
                            className='cursor-pointer rounded-xl border border-[#b99a7c] bg-[#eadbc6] px-4 py-3 font-sans text-sm font-semibold text-[#3b2a1f] transition hover:bg-[#f4eadc] disabled:opacity-40'
                          >
                            {translate('recipe.latte').to(locale)}
                          </button>
                        </div>
                      )}
                    </Wrapper>

                    <div className='mt-4 flex gap-2'>
                      <button
                        type='button'
                        onClick={() => service.send('CANCEL')}
                        className='inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#cbb49a] px-3 py-2 font-mono text-xs text-[#6b5546] transition hover:bg-white/60'
                      >
                        <X className='h-3.5 w-3.5' />{' '}
                        {translate('controls.cancelBrew').to(locale)}
                      </button>
                      <button
                        type='button'
                        onClick={() => service.send('CLEAN')}
                        className='cursor-pointer rounded-xl border border-[#cbb49a] px-3 py-2 font-mono text-xs text-[#6b5546] transition hover:bg-white/60'
                      >
                        {translate('controls.clean').to(locale)}
                      </button>
                    </div>

                    <Wrapper
                      selector={({ value, context }) => ({
                        full: context.cup === 'full',
                        drinking: String(value) === 'drinking',
                      })}
                    >
                      {({ full, drinking }) => (
                        <button
                          type='button'
                          disabled={!full}
                          onClick={() => service.send('DRINK')}
                          className='mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#6f4e37] px-4 py-2.5 font-mono text-xs font-bold text-[#f8ecdc] transition hover:bg-[#835c42] disabled:cursor-not-allowed disabled:opacity-40'
                        >
                          <Coffee className='h-3.5 w-3.5' />
                          {drinking
                            ? translate('controls.sipping').to(locale)
                            : full
                              ? translate('controls.drink').to(locale)
                              : translate('controls.drinkDisabled').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                  </div>

                  <div className='rounded-2xl border border-[#d6c0a5] bg-white/50 p-5'>
                    <Wrapper selector={s => s.context.water}>
                      {water => (
                        <>
                          <div className='flex items-center justify-between'>
                            <span className='text-2xs inline-flex items-center gap-2 font-mono tracking-widest text-[#5f4c3c] uppercase'>
                              <Droplets className='h-4 w-4' />{' '}
                              {translate('tanks.water').to(locale)}
                            </span>
                            <span className='font-mono text-sm font-bold text-[#3b2a1f]'>
                              {water}/6
                            </span>
                          </div>
                          <div className='mt-2 h-2 overflow-hidden rounded-full bg-[#d8c1a2]'>
                            <div
                              className='h-full rounded-full bg-[#6f97b5] transition-[width]'
                              style={{ width: `${(water / 6) * 100}%` }}
                            />
                          </div>
                        </>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => s.context.beans}>
                      {beans => (
                        <>
                          <div className='mt-4 flex items-center justify-between'>
                            <span className='text-2xs font-mono tracking-widest text-[#5f4c3c] uppercase'>
                              {translate('tanks.beans').to(locale)}
                            </span>
                            <span className='font-mono text-sm font-bold text-[#3b2a1f]'>
                              {beans}/6
                            </span>
                          </div>
                          <div className='mt-2 h-2 overflow-hidden rounded-full bg-[#d8c1a2]'>
                            <div
                              className='h-full rounded-full bg-[#8a4b2a] transition-[width]'
                              style={{ width: `${(beans / 6) * 100}%` }}
                            />
                          </div>
                        </>
                      )}
                    </Wrapper>
                    <button
                      type='button'
                      onClick={() => service.send('RESTOCK')}
                      className='mt-4 w-full cursor-pointer rounded-xl bg-[#7a3f1c] px-4 py-2.5 font-mono text-xs font-bold text-[#f8ecdc] transition hover:bg-[#8a4a23]'
                    >
                      {translate('tanks.restock').to(locale)}
                    </button>
                  </div>

                  <div className='flex items-center justify-between rounded-2xl border border-[#d6c0a5] bg-white/30 p-4'>
                    <Wrapper selector={s => s.context.message}>
                      {message => (
                        <p className='max-w-xs font-sans text-xs leading-relaxed text-[#6b5546]'>
                          {message}
                        </p>
                      )}
                    </Wrapper>
                    <button
                      type='button'
                      onClick={() => service.send('POWER')}
                      className='inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#cbb49a] p-2.5 text-[#6b5546] transition hover:bg-white/60'
                      aria-label={translate('controls.togglePowerAria').to(locale)}
                    >
                      <Power className='h-4 w-4' />
                    </button>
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
