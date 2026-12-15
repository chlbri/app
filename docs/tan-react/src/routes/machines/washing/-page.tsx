import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  DoorClosed,
  DoorOpen,
  Droplets,
  Play,
  RotateCcw,
  Square,
  Waves,
  Wind,
} from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-washing.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { WashingService } from './-service';

/**
 * Props for the {@linkcode WashingPage} component.
 *
 * @property service - Interpreter of type {@linkcode WashingService} that drives the drum.
 */
type Props = { service: WashingService };

/**
 * Ordered cycle phases, each with its icon and accent colour used by the
 * progress dots and phase cards.
 */
const PHASES = [
  { key: 'washing', icon: Droplets, color: 'text-mono-cyan' },
  { key: 'rinsing', icon: Waves, color: 'text-mono-purple' },
  { key: 'spinning', icon: Wind, color: 'text-mono-green' },
] as const;

/**
 * Renders the washing example page: a spinning drum that answers to the active
 * phase, a wash/rinse/spin indicator, and controls for start, stop, door and
 * reset.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode WashingService} provided by the route.
 *
 * @returns The interactive washing machine page.
 */
export const WashingPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const phaseLabels = {
          washing: translate('phases.wash').to(locale),
          rinsing: translate('phases.rinse').to(locale),
          spinning: translate('phases.spin').to(locale),
        };

        return (
          <>
            <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#0b1315] text-[#e5f7f8]'>
              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,rgba(102,217,239,0.12),transparent_55%)]'
              />
              <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
                <div className='flex flex-wrap items-center justify-between gap-3'>
                  <Link
                    to='/machines'
                    className='hover:text-mono-cyan inline-flex items-center gap-2 font-mono text-xs text-[#78989c] transition-colors'
                  >
                    <ArrowLeft className='h-3.5 w-3.5' />{' '}
                    {translate('common.allMachines').to(locale)}
                  </Link>
                  <span className='text-2xs rounded-full border border-[#274247] bg-[#0f1d20] px-3 py-1 font-mono tracking-widest text-[#a6c9ce] uppercase'>
                    {translate('hero.badge').to(locale)}
                  </span>
                </div>

                <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
                  <div>
                    <p className='text-mono-cyan font-mono text-xs tracking-[0.3em] uppercase'>
                      {translate('hero.kicker').to(locale)}
                    </p>
                    <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
                      {translate('hero.titleFirst').to(locale)}
                      <br />
                      <span className='text-mono-cyan'>
                        {translate('hero.titleLast').to(locale)}
                      </span>
                    </h1>
                    <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#a6c9ce]'>
                      {translate('hero.description').to(locale)}
                    </p>
                  </div>
                  <div className='rounded-2xl border border-[#274247] bg-[#0f1d20] px-5 py-4 text-right'>
                    <p className='text-2xs font-mono tracking-widest text-[#78989c] uppercase'>
                      {translate('stats.completedCycles').to(locale)}
                    </p>
                    <Wrapper selector={s => s.context.cycles}>
                      {cycles => (
                        <p className='text-mono-green font-mono text-4xl font-bold'>
                          {cycles}
                        </p>
                      )}
                    </Wrapper>
                  </div>
                </header>

                <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_0.95fr]'>
                  <div className='rounded-4xl border border-[#2c4b51] bg-linear-to-b from-[#16282c] to-[#0c171a] p-6 shadow-2xl shadow-black/50'>
                    <div className='flex items-center justify-between'>
                      <span className='font-mono text-xs tracking-[0.25em] text-[#a6c9ce] uppercase'>
                        {translate('machineName').to(locale)}
                      </span>
                      <Wrapper
                        selector={({ value }) => {
                          const state = String(value);
                          return {
                            activePhase:
                              state === 'washing'
                                ? 'washing'
                                : state === 'rinsing'
                                  ? 'rinsing'
                                  : state === 'spinning'
                                    ? 'spinning'
                                    : null,
                            done: state === 'done',
                          };
                        }}
                      >
                        {({ activePhase, done }) => (
                          <div className='flex gap-1.5'>
                            {PHASES.map(phase => {
                              const active =
                                activePhase === phase.key ||
                                (done && phase.key === 'spinning');
                              return (
                                <span
                                  key={phase.key}
                                  title={phaseLabels[phase.key]}
                                  className={`h-2.5 w-2.5 rounded-full transition-colors ${
                                    active
                                      ? 'bg-mono-cyan shadow-[0_0_10px_#66d9ef]'
                                      : 'bg-[#274247]'
                                  }`}
                                />
                              );
                            })}
                          </div>
                        )}
                      </Wrapper>
                    </div>

                    <div className='relative mx-auto mt-7 flex aspect-square w-full max-w-sm items-center justify-center rounded-full border-10 border-[#395d63] bg-[#081114] shadow-inner'>
                      <div className='absolute inset-5 overflow-hidden rounded-full border border-[#274247] bg-[radial-gradient(circle_at_50%_45%,#14383f,#071013_70%)]'>
                        <Wrapper
                          selector={({ value }) => {
                            const state = String(value);
                            return (
                              state === 'washing' ||
                              state === 'rinsing' ||
                              state === 'spinning'
                            );
                          }}
                        >
                          {busy => (
                            <div
                              className={`absolute inset-4 rounded-full border border-[#2c4b51] ${
                                busy
                                  ? '[animation-duration:2.4s] motion-safe:animate-spin'
                                  : ''
                              }`}
                            >
                              <span className='bg-mono-green/50 absolute top-2 left-1/2 h-8 w-3 -translate-x-1/2 rounded-full' />
                              <span className='bg-mono-cyan/50 absolute bottom-2 left-1/2 h-8 w-3 -translate-x-1/2 rounded-full' />
                              <span className='bg-mono-purple/40 absolute top-1/2 left-2 h-3 w-8 -translate-y-1/2 rounded-full' />
                              <span className='bg-mono-yellow/40 absolute top-1/2 right-2 h-3 w-8 -translate-y-1/2 rounded-full' />
                            </div>
                          )}
                        </Wrapper>
                        <div className='absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-[#0c2830] to-transparent' />
                      </div>
                      <div className='relative text-center'>
                        <Wrapper
                          selector={({ value }) => {
                            const state = String(value);
                            return state === 'done'
                              ? 'done'
                              : state === 'washing'
                                ? 'washing'
                                : state === 'rinsing'
                                  ? 'rinsing'
                                  : state === 'spinning'
                                    ? 'spinning'
                                    : 'idle';
                          }}
                        >
                          {label => (
                            <p className='font-mono text-4xl font-bold text-[#e5f7f8]'>
                              {label}
                            </p>
                          )}
                        </Wrapper>
                        <Wrapper selector={s => s.context.program}>
                          {program => (
                            <p className='text-2xs mt-1 font-mono tracking-widest text-[#78989c] uppercase'>
                              {program}
                            </p>
                          )}
                        </Wrapper>
                      </div>
                      <span className='absolute top-5 right-5 h-3 w-3 rounded-full border border-[#395d63] bg-[#16282c]' />
                    </div>

                    <Wrapper
                      selector={({ value }) => {
                        const state = String(value);
                        return state === 'washing'
                          ? 'washing'
                          : state === 'rinsing'
                            ? 'rinsing'
                            : state === 'spinning'
                              ? 'spinning'
                              : null;
                      }}
                    >
                      {activePhase => (
                        <div className='mt-6 grid grid-cols-3 gap-2'>
                          {PHASES.map(phase => {
                            const Icon = phase.icon;
                            const active = activePhase === phase.key;
                            return (
                              <div
                                key={phase.key}
                                className={`rounded-xl border px-3 py-2 text-center transition-colors ${
                                  active
                                    ? 'border-mono-cyan/50 bg-[#0f2c31]'
                                    : 'border-[#274247] bg-[#0c171a]'
                                }`}
                              >
                                <Icon
                                  className={`mx-auto h-4 w-4 ${active ? phase.color : 'text-[#4f7176]'}`}
                                />
                                <p
                                  className={`text-2xs mt-1 font-mono ${active ? 'text-[#e5f7f8]' : 'text-[#78989c]'}`}
                                >
                                  {phaseLabels[phase.key]}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </Wrapper>
                  </div>

                  <aside className='space-y-4'>
                    <div className='rounded-2xl border border-[#274247] bg-[#0f1d20] p-5'>
                      <p className='text-2xs font-mono tracking-widest text-[#78989c] uppercase'>
                        {translate('controls.title').to(locale)}
                      </p>
                      <div className='mt-3 grid grid-cols-2 gap-2'>
                        <Wrapper
                          selector={({ value }) => {
                            const state = String(value);
                            return (
                              state === 'washing' ||
                              state === 'rinsing' ||
                              state === 'spinning'
                            );
                          }}
                        >
                          {busy => (
                            <button
                              type='button'
                              onClick={() => service.send('START')}
                              disabled={busy}
                              className='bg-mono-cyan inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl py-3 font-mono text-xs font-bold text-[#0b1315] transition hover:bg-[#8be4f4] disabled:cursor-not-allowed disabled:opacity-30'
                            >
                              <Play className='h-4 w-4' /> START
                            </button>
                          )}
                        </Wrapper>
                        <Wrapper
                          selector={({ value }) => {
                            const state = String(value);
                            return (
                              state === 'washing' ||
                              state === 'rinsing' ||
                              state === 'spinning'
                            );
                          }}
                        >
                          {busy => (
                            <button
                              type='button'
                              onClick={() => service.send('STOP')}
                              disabled={!busy}
                              className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#274247] py-3 font-mono text-xs text-[#a6c9ce] transition hover:bg-[#13282c] disabled:cursor-not-allowed disabled:opacity-30'
                            >
                              <Square className='h-4 w-4' /> STOP
                            </button>
                          )}
                        </Wrapper>
                        <Wrapper
                          selector={({ value, context }) => {
                            const state = String(value);
                            return {
                              busy:
                                state === 'washing' ||
                                state === 'rinsing' ||
                                state === 'spinning',
                              doorOpen: context.doorOpen,
                            };
                          }}
                        >
                          {({ busy, doorOpen }) => (
                            <button
                              type='button'
                              onClick={() => service.send('TOGGLE_DOOR')}
                              disabled={busy}
                              className='text-mono-yellow inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#274247] py-3 font-mono text-xs transition hover:bg-[#13282c] disabled:cursor-not-allowed disabled:opacity-30'
                            >
                              {doorOpen ? (
                                <DoorOpen className='h-4 w-4' />
                              ) : (
                                <DoorClosed className='h-4 w-4' />
                              )}
                              {doorOpen
                                ? translate('controls.closeDoor').to(locale)
                                : translate('controls.openDoor').to(locale)}
                            </button>
                          )}
                        </Wrapper>
                        <button
                          type='button'
                          onClick={() => service.send('RESET')}
                          className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#274247] py-3 font-mono text-xs text-[#78989c] transition hover:bg-[#13282c]'
                        >
                          <RotateCcw className='h-4 w-4' /> RESET
                        </button>
                      </div>
                    </div>

                    <div className='rounded-2xl border border-[#274247] bg-[#0f1d20] p-5'>
                      <div className='flex items-center justify-between'>
                        <span className='text-2xs font-mono tracking-widest text-[#78989c] uppercase'>
                          {translate('door.label').to(locale)}
                        </span>
                        <Wrapper selector={s => s.context.doorOpen}>
                          {doorOpen => (
                            <span
                              className={`text-2xs font-mono ${doorOpen ? 'text-mono-red' : 'text-mono-green'}`}
                            >
                              {doorOpen
                                ? translate('door.open').to(locale)
                                : translate('door.closed').to(locale)}
                            </span>
                          )}
                        </Wrapper>
                      </div>
                      <Wrapper selector={s => s.context.message}>
                        {message => (
                          <p className='mt-2 min-h-12 font-sans text-sm leading-relaxed text-[#c4e3e7]'>
                            {message}
                          </p>
                        )}
                      </Wrapper>
                    </div>

                    <div className='rounded-2xl border border-[#274247] bg-[#0f1d20]/60 p-5'>
                      <p className='text-2xs font-mono tracking-widest text-[#78989c] uppercase'>
                        {translate('sequence.label').to(locale)}
                      </p>
                      <p className='mt-2 font-mono text-xs leading-6 text-[#a6c9ce]'>
                        idle → washing → rinsing → spinning → done
                      </p>
                      <p className='mt-2 font-sans text-xs leading-relaxed text-[#78989c]'>
                        {translate('sequence.arrowNoteLead').to(locale)}
                        <code className='text-mono-yellow'>after</code>
                        {translate('sequence.arrowNoteTail').to(locale)}
                      </p>
                    </div>
                  </aside>
                </div>
              </div>
            </div>
          </>
        );
      }}
    </LocaleC>
  );
};
