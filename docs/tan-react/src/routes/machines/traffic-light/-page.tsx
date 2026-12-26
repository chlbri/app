import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import { AlertTriangle, ArrowLeft, RotateCcw } from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-traffic-light.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { TrafficLightService } from './-service';

/**
 * Props for the {@linkcode TrafficLightPage} component.
 *
 * @property service - Interpreter of type {@linkcode TrafficLightService} that drives the lights.
 */
type Props = { service: TrafficLightService };

/**
 * Renders the traffic-light example page: the three-bulb signal, the current
 * instruction, switch/emergency counters and controls to advance the phase,
 * trigger an emergency or recover.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode TrafficLightService} provided by the route.
 *
 * @returns The interactive traffic-light page.
 */
export const TrafficLightPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const labels: Record<string, string> = {
          red: translate('instructions.stop').to(locale),
          redAmber: translate('instructions.prepare').to(locale),
          green: translate('instructions.go').to(locale),
          amber: translate('instructions.clear').to(locale),
          flashingOn: translate('instructions.emergency').to(locale),
          flashingOff: translate('instructions.emergency').to(locale),
        };

        return (
          <>
            <div className='text-mono-fg relative flex flex-1 flex-col justify-center overflow-hidden bg-[#141510]'>
              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-0 bg-[#20211b]'
                style={{
                  backgroundImage:
                    'linear-gradient(90deg, transparent 0 48%, rgba(230,219,116,0.55) 48% 52%, transparent 52% 100%)',
                  backgroundSize: '120px 100%',
                }}
              />

              <div className='relative z-5 mx-auto max-w-7xl flex-1 bg-yellow-900/10 px-4 py-10 backdrop-blur-md sm:px-8 sm:py-14'>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                  <Link
                    to='/machines'
                    className='text-mono-comment hover:text-mono-yellow inline-flex items-center gap-2 font-mono text-xs transition-colors'
                  >
                    <ArrowLeft className='h-3.5 w-3.5' />{' '}
                    {translate('common.allMachines').to(locale)}
                  </Link>
                  <span className='border-mono-yellow/30 bg-mono-yellow/10 text-mono-yellow text-2xs rounded-full border px-3 py-1 font-mono tracking-widest uppercase'>
                    {translate('hero.badge').to(locale)}
                  </span>
                </div>

                <header className='mt-10 max-w-3xl'>
                  <p className='text-mono-red font-mono text-xs tracking-[0.3em] uppercase'>
                    {translate('hero.kicker').to(locale)}
                  </p>
                  <h1 className='mt-3 font-sans text-5xl leading-none font-extrabold tracking-tight sm:text-7xl'>
                    {translate('hero.titleLead').to(locale)}
                    <br />
                    {translate('hero.titleTail').to(locale)}
                  </h1>
                  <p className='text-mono-dim mt-4 max-w-xl font-sans text-sm leading-relaxed sm:text-base'>
                    {translate('hero.description').to(locale)}
                  </p>
                </header>

                <div className='mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[0.9fr_1.1fr]'>
                  <div className='flex justify-center'>
                    <div className='relative flex w-full max-w-sm flex-col items-center rounded-4xl border border-[#33342b] bg-linear-to-b from-[#171914] to-[#0e100c] p-5 shadow-2xl shadow-black/60'>
                      <Wrapper
                        selector={({ value }) => {
                          const state = String(value);
                          return {
                            red:
                              state === 'red' ||
                              state === 'redAmber' ||
                              state === 'flashingOn',
                            amber:
                              state === 'redAmber' ||
                              state === 'amber' ||
                              state === 'flashingOff',
                            green: state === 'green',
                            flashing:
                              state === 'flashingOn' || state === 'flashingOff',
                          };
                        }}
                      >
                        {({ red, amber, green, flashing }) => {
                          const glowColor = red
                            ? '#ff4d6d'
                            : amber
                              ? '#facc15'
                              : green
                                ? '#4ade80'
                                : '#33342b';
                          return (
                            <>
                              <svg
                                viewBox='0 0 260 390'
                                role='img'
                                aria-label={translate(
                                  flashing ? 'sequence.flashing' : 'sequence.normal',
                                ).to(locale)}
                                className='h-auto w-full max-w-[260px]'
                              >
                                <defs>
                                  <pattern
                                    id='fresnel-lens'
                                    width='6'
                                    height='6'
                                    patternUnits='userSpaceOnUse'
                                  >
                                    <circle
                                      cx='3'
                                      cy='3'
                                      r='1.4'
                                      fill='#000000'
                                      fillOpacity='0.22'
                                    />
                                  </pattern>
                                  <linearGradient
                                    id='signal-housing'
                                    x1='0'
                                    y1='0'
                                    x2='1'
                                    y2='0'
                                  >
                                    <stop offset='0%' stopColor='#252721' />
                                    <stop offset='50%' stopColor='#34362e' />
                                    <stop offset='100%' stopColor='#191b16' />
                                  </linearGradient>
                                  <radialGradient id='red-glow'>
                                    <stop offset='0%' stopColor='#ff8fa3' />
                                    <stop offset='45%' stopColor='#ef233c' />
                                    <stop offset='100%' stopColor='#7f1d1d' />
                                  </radialGradient>
                                  <radialGradient id='amber-glow'>
                                    <stop offset='0%' stopColor='#fef08a' />
                                    <stop offset='45%' stopColor='#eab308' />
                                    <stop offset='100%' stopColor='#854d0e' />
                                  </radialGradient>
                                  <radialGradient id='green-glow'>
                                    <stop offset='0%' stopColor='#bbf7d0' />
                                    <stop offset='45%' stopColor='#22c55e' />
                                    <stop offset='100%' stopColor='#14532d' />
                                  </radialGradient>
                                </defs>

                                {/* Horizontal steel mast arm & bolts */}
                                <rect
                                  x='145'
                                  y='42'
                                  width='115'
                                  height='14'
                                  rx='3'
                                  fill='#2e3129'
                                  stroke='#44473b'
                                  strokeWidth='1.5'
                                />
                                <rect
                                  x='156'
                                  y='38'
                                  width='12'
                                  height='22'
                                  rx='2'
                                  fill='#3e4137'
                                />

                                {/* Vertical support pole */}
                                <rect
                                  x='118'
                                  y='298'
                                  width='24'
                                  height='74'
                                  fill='#252821'
                                  stroke='#3b3e33'
                                  strokeWidth='1.5'
                                />
                                {/* Wet asphalt ground & light reflection */}
                                <ellipse
                                  cx='130'
                                  cy='372'
                                  rx='96'
                                  ry='10'
                                  fill={glowColor}
                                  opacity={red || amber || green ? 0.22 : 0.05}
                                  className='transition-all duration-300'
                                />

                                {/* Signal backplate with yellow safety border */}
                                <rect
                                  x='54'
                                  y='14'
                                  width='152'
                                  height='292'
                                  rx='24'
                                  fill='#12130f'
                                  stroke='#e6db74'
                                  strokeOpacity='0.4'
                                  strokeWidth='2.5'
                                />

                                {/* Main riveted cast-aluminum housing */}
                                <rect
                                  x='68'
                                  y='24'
                                  width='124'
                                  height='272'
                                  rx='18'
                                  fill='url(#signal-housing)'
                                  stroke='#46493d'
                                  strokeWidth='2'
                                />

                                {/* Three signal lamps with curved sun visors */}
                                {[
                                  {
                                    cy: 76,
                                    on: red,
                                    fill: 'url(#red-glow)',
                                    off: '#2e1619',
                                    bloom: '#ef233c',
                                  },
                                  {
                                    cy: 160,
                                    on: amber,
                                    fill: 'url(#amber-glow)',
                                    off: '#2d2714',
                                    bloom: '#eab308',
                                  },
                                  {
                                    cy: 244,
                                    on: green,
                                    fill: 'url(#green-glow)',
                                    off: '#142b1c',
                                    bloom: '#22c55e',
                                  },
                                ].map((lamp, idx) => (
                                  <g key={idx}>
                                    {/* Ambient halo bloom when lit */}
                                    <circle
                                      cx='130'
                                      cy={lamp.cy}
                                      r='52'
                                      fill={lamp.bloom}
                                      opacity={lamp.on ? 0.28 : 0}
                                      className='transition-opacity duration-300'
                                    />
                                    {/* Recessed socket */}
                                    <circle
                                      cx='130'
                                      cy={lamp.cy}
                                      r='35'
                                      fill='#0d0e0b'
                                      stroke='#1d1f19'
                                      strokeWidth='3'
                                    />
                                    {/* Lit or dark Fresnel lens */}
                                    <circle
                                      cx='130'
                                      cy={lamp.cy}
                                      r='31'
                                      fill={lamp.on ? lamp.fill : lamp.off}
                                      className='transition-all duration-300'
                                    />
                                    <circle
                                      cx='130'
                                      cy={lamp.cy}
                                      r='31'
                                      fill='url(#fresnel-lens)'
                                    />
                                    {/* Glass highlight */}
                                    <path
                                      d={`M110 ${lamp.cy - 14} A24 24 0 0 1 146 ${lamp.cy - 18}`}
                                      fill='none'
                                      stroke='#ffffff'
                                      strokeWidth='2.5'
                                      strokeLinecap='round'
                                      opacity={lamp.on ? 0.55 : 0.14}
                                    />
                                    {/* Top metal sun visor / hood */}
                                    <path
                                      d={`M94 ${lamp.cy - 8} A36 36 0 0 1 166 ${lamp.cy - 8} L162 ${lamp.cy - 20} A34 26 0 0 0 98 ${lamp.cy - 20} Z`}
                                      fill='#1b1c17'
                                      stroke='#3c3f34'
                                      strokeWidth='1.2'
                                    />
                                  </g>
                                ))}
                              </svg>
                              <div className='mt-2 text-center'>
                                <span className='text-mono-comment text-2xs font-mono tracking-[0.25em] uppercase'>
                                  {translate(
                                    flashing
                                      ? 'sequence.flashing'
                                      : 'sequence.normal',
                                  ).to(locale)}
                                </span>
                              </div>
                            </>
                          );
                        }}
                      </Wrapper>
                    </div>
                  </div>

                  <div className='space-y-5'>
                    <div className='rounded-2xl border border-[#33342b] bg-[#1b1c16]/90 p-6'>
                      <div className='flex items-start justify-between gap-4'>
                        <div>
                          <p className='text-mono-comment text-2xs font-mono tracking-widest uppercase'>
                            {translate('counters.currentInstruction').to(locale)}
                          </p>
                          <Wrapper selector={s => String(s.value)}>
                            {state => (
                              <p className='text-mono-green mt-1 font-mono text-4xl font-bold tracking-tight'>
                                {labels[state] ?? state}
                              </p>
                            )}
                          </Wrapper>
                        </div>
                        <Wrapper selector={s => String(s.value)}>
                          {state => (
                            <span className='text-2xs text-mono-dim rounded border border-[#44453a] px-2.5 py-1 font-mono'>
                              {state}
                            </span>
                          )}
                        </Wrapper>
                      </div>

                      <div className='mt-6 grid grid-cols-2 gap-3'>
                        <div className='rounded-xl border border-[#33342b] bg-[#141510] p-3'>
                          <p className='text-mono-comment text-2xs font-mono uppercase'>
                            {translate('counters.switches').to(locale)}
                          </p>
                          <Wrapper selector={s => s.context.switches}>
                            {switches => (
                              <p className='text-mono-yellow mt-1 font-mono text-2xl font-bold'>
                                {switches}
                              </p>
                            )}
                          </Wrapper>
                        </div>
                        <div className='rounded-xl border border-[#33342b] bg-[#141510] p-3'>
                          <p className='text-mono-comment text-2xs font-mono uppercase'>
                            {translate('counters.emergencies').to(locale)}
                          </p>
                          <Wrapper selector={s => s.context.emergencies}>
                            {emergencies => (
                              <p className='text-mono-red mt-1 font-mono text-2xl font-bold'>
                                {emergencies}
                              </p>
                            )}
                          </Wrapper>
                        </div>
                      </div>

                      <div className='mt-6 flex flex-wrap gap-2'>
                        <button
                          type='button'
                          onClick={() => service.send('NEXT')}
                          className='bg-mono-green/90 hover:bg-mono-green cursor-pointer rounded-xl px-4 py-2.5 font-mono text-sm font-bold text-[#141510] transition-colors'
                        >
                          {translate('controls.nextPhase').to(locale)}
                        </button>
                        <button
                          type='button'
                          onClick={() => service.send('EMERGENCY')}
                          className='border-mono-red/50 bg-mono-red/10 text-mono-red hover:bg-mono-red/20 inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-sm transition-colors'
                        >
                          <AlertTriangle className='h-4 w-4' /> EMERGENCY
                        </button>
                        <button
                          type='button'
                          onClick={() => service.send('RECOVER')}
                          className='border-mono-line text-mono-dim hover:text-mono-fg hover:bg-mono-raise/40 inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-sm transition-colors'
                        >
                          <RotateCcw className='h-4 w-4' /> RECOVER
                        </button>
                      </div>
                    </div>

                    <div className='rounded-2xl border border-[#33342b] bg-[#1b1c16]/70 p-5'>
                      <p className='text-mono-comment text-2xs font-mono tracking-widest uppercase'>
                        {translate('explainer.title').to(locale)}
                      </p>
                      <p className='text-mono-dim mt-2 font-sans text-sm leading-relaxed'>
                        {translate('explainer.bodyLead').to(locale)}
                        <code>isRed</code>
                        {translate('explainer.bodyMiddle').to(locale)}
                        <code>isGreen</code>
                        {translate('explainer.bodyTail').to(locale)}
                      </p>
                      <div className='text-3xs mt-4 flex flex-wrap gap-2 font-mono'>
                        {[
                          'after CYCLE',
                          'tags: stop/go',
                          translate('explainer.guardedBranch').to(locale),
                        ].map(item => (
                          <span
                            key={item}
                            className='text-mono-comment rounded border border-[#44453a] px-2 py-1'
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
        );
      }}
    </LocaleC>
  );
};
