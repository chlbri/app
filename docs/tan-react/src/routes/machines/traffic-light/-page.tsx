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
 * Visual descriptor for each traffic-light bulb: its active and idle Tailwind
 * classes plus the glow color used when the bulb is on.
 */
const LIGHTS = [
  { key: 'red', on: 'bg-mono-red', idle: 'bg-mono-red/10', shadow: '#ff7b9c' },
  {
    key: 'amber',
    on: 'bg-mono-yellow',
    idle: 'bg-mono-yellow/10',
    shadow: '#e6db74',
  },
  { key: 'green', on: 'bg-mono-green', idle: 'bg-mono-green/10', shadow: '#a6e22e' },
] as const;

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
                    <div className='relative rounded-4xl border border-[#33342b] bg-[#1b1c16] p-5 shadow-2xl shadow-black/60'>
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
                          };
                        }}
                      >
                        {active => (
                          <div className='flex flex-col gap-4 rounded-[1.35rem] bg-[#10110d] p-5'>
                            {LIGHTS.map(light => {
                              const on = active[light.key];
                              return (
                                <div
                                  key={light.key}
                                  aria-hidden='true'
                                  className={`h-28 w-28 rounded-full border border-black/50 transition-[opacity,box-shadow] duration-300 sm:h-32 sm:w-32 ${
                                    on ? light.on : light.idle
                                  }`}
                                  style={{
                                    boxShadow: on
                                      ? `0 0 0 6px rgba(0,0,0,0.35), 0 0 45px 8px ${light.shadow}66`
                                      : 'inset 0 3px 18px rgba(0,0,0,0.65)',
                                    opacity: on ? 1 : 0.35,
                                  }}
                                />
                              );
                            })}
                          </div>
                        )}
                      </Wrapper>
                      <div className='mt-4 text-center'>
                        <Wrapper
                          selector={({ value }) => {
                            const state = String(value);
                            return state === 'flashingOn' || state === 'flashingOff';
                          }}
                        >
                          {flashing => (
                            <span className='text-mono-comment text-2xs font-mono tracking-[0.25em] uppercase'>
                              {translate(
                                flashing ? 'sequence.flashing' : 'sequence.normal',
                              ).to(locale)}
                            </span>
                          )}
                        </Wrapper>
                      </div>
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
