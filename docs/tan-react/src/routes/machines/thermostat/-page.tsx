import type { ThermostatService } from './-service';
import type { FC } from '#types';
import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Fan, Flame, Minus, Power, Snowflake, Plus } from 'lucide-react';
import { MachineFooter, useStartMachine } from '../-components/shared';

type Props = { service: ThermostatService };

export const ThermostatPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const hooks = useService(service);
  const current = hooks.state({ selector: s => s.context.current });
  const target = hooks.state({ selector: s => s.context.target });
  const cycles = hooks.state({ selector: s => s.context.cycles });
  const message = hooks.state({ selector: s => s.context.message });

  const heating = hooks.isInside('heating');
  const cooling = hooks.isInside('cooling');
  const fan = hooks.isInside('fan');
  const off = hooks.isInside('off');

  const accent = heating
    ? '#ff7b9c'
    : cooling
      ? '#66d9ef'
      : fan
        ? '#ae81ff'
        : '#a6e22e';
  const percentage = Math.min(100, Math.max(0, ((target - 16) / 12) * 100));
  const mode = off
    ? 'off'
    : heating
      ? 'heating'
      : cooling
        ? 'cooling'
        : fan
          ? 'fan'
          : 'idle';

  return (
    <>
      <div className='relative overflow-hidden bg-[#0c0f12] text-[#f3f6f8]'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute top-24 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full blur-3xl transition-colors duration-700'
          style={{ backgroundColor: `${accent}14` }}
        />
        <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Link
              to='/machines'
              className='inline-flex items-center gap-2 font-mono text-xs text-[#7f8b93] transition-colors hover:text-[#f3f6f8]'
            >
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
            </Link>
            <span
              className='text-2xs rounded-full border px-3 py-1 font-mono tracking-widest uppercase'
              style={{ borderColor: `${accent}44`, color: accent }}
            >
              mode · {mode}
            </span>
          </div>

          <header className='mt-10 text-center'>
            <p className='font-mono text-xs tracking-[0.3em] text-[#7f8b93] uppercase'>
              // climate control
            </p>
            <h1 className='mt-2 font-sans text-4xl font-extrabold tracking-tight sm:text-6xl'>
              The room is a <span style={{ color: accent }}>state</span>.
            </h1>
            <p className='mx-auto mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#9aa6ad]'>
              Target and reality are separate. Heating and cooling live in different
              states, and a delayed transition settles the room when the work is
              done.
            </p>
          </header>

          <div className='mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_0.9fr]'>
            <div className='flex justify-center'>
              <div className='relative flex h-80 w-80 items-center justify-center sm:h-96 sm:w-96'>
                <div
                  className='absolute inset-0 rounded-full'
                  style={{
                    background: `conic-gradient(from 220deg, ${accent} 0deg, ${accent} ${
                      percentage * 2.8
                    }deg, rgba(255,255,255,0.08) ${percentage * 2.8}deg 280deg, transparent 280deg)`,
                    maskImage:
                      'radial-gradient(farthest-side, transparent calc(100% - 22px), black calc(100% - 21px))',
                  }}
                />
                <div className='absolute inset-8 rounded-full border border-white/10 bg-[#11161a] shadow-2xl shadow-black/60' />
                <div className='relative text-center'>
                  <p className='text-2xs font-mono tracking-[0.3em] text-[#7f8b93] uppercase'>
                    target
                  </p>
                  <p className='mt-1 font-sans text-7xl font-extrabold tracking-tighter'>
                    {target.toFixed(1)}
                    <span className='text-3xl text-[#9aa6ad]'>°</span>
                  </p>
                  <p className='mt-1 font-mono text-xs text-[#7f8b93]'>
                    room {current.toFixed(1)} °C
                  </p>
                  <div className='mt-5 flex items-center justify-center gap-3'>
                    <button
                      type='button'
                      aria-label='Lower target'
                      onClick={() => service.send('COOLER')}
                      className='flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] transition hover:bg-white/[0.1]'
                    >
                      <Minus className='h-5 w-5' />
                    </button>
                    <button
                      type='button'
                      aria-label='Raise target'
                      onClick={() => service.send('WARMER')}
                      className='flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] transition hover:bg-white/[0.1]'
                    >
                      <Plus className='h-5 w-5' />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className='space-y-4'>
              <div className='grid grid-cols-2 gap-3'>
                <button
                  type='button'
                  onClick={() => service.send('HEAT')}
                  className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                    heating
                      ? 'border-[#ff7b9c]/60 bg-[#ff7b9c]/10'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                >
                  <Flame className='h-5 w-5 text-[#ff7b9c]' />
                  <p className='mt-8 font-sans text-lg font-semibold'>Heat</p>
                  <p className='text-2xs font-mono text-[#7f8b93]'>to target</p>
                </button>
                <button
                  type='button'
                  onClick={() => service.send('COOL')}
                  className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                    cooling
                      ? 'border-[#66d9ef]/60 bg-[#66d9ef]/10'
                      : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                  }`}
                >
                  <Snowflake className='h-5 w-5 text-[#66d9ef]' />
                  <p className='mt-8 font-sans text-lg font-semibold'>Cool</p>
                  <p className='text-2xs font-mono text-[#7f8b93]'>to target</p>
                </button>
              </div>

              <div className='flex gap-3'>
                <button
                  type='button'
                  onClick={() => service.send('FAN')}
                  className='inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 font-mono text-xs transition hover:bg-white/[0.06]'
                >
                  <Fan className='h-4 w-4 text-[#ae81ff]' /> FAN
                </button>
                <button
                  type='button'
                  onClick={() => service.send('POWER')}
                  className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 font-mono text-xs transition hover:bg-white/[0.06]'
                >
                  <Power className='h-4 w-4 text-[#e6db74]' /> POWER
                </button>
              </div>

              <div className='rounded-2xl border border-white/10 bg-[#11161a] p-5'>
                <div className='flex items-center justify-between'>
                  <span className='text-2xs font-mono tracking-widest text-[#7f8b93] uppercase'>
                    cycles settled
                  </span>
                  <span
                    className='font-mono text-sm font-bold'
                    style={{ color: accent }}
                  >
                    {cycles}
                  </span>
                </div>
                <p className='mt-3 min-h-10 font-sans text-sm leading-relaxed text-[#9aa6ad]'>
                  {message}
                </p>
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

      <MachineFooter slug='thermostat' />
    </>
  );
};
