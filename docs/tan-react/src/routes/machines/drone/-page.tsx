import type { DroneService } from './-service';
import type { FC } from '#types';
import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  ArrowDownToLine,
  ArrowLeft,
  BatteryCharging,
  Crosshair,
  Home,
  PlaneTakeoff,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { MachineFooter, useStartMachine } from '../-components/shared';

type Props = { service: DroneService };

export const DronePage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const hooks = useService(service);
  const battery = hooks.state({ selector: s => s.context.battery });
  const altitude = hooks.state({ selector: s => s.context.altitude });
  const missions = hooks.state({ selector: s => s.context.missions });
  const message = hooks.state({ selector: s => s.context.message });

  const grounded = hooks.isInside('grounded');
  const takingOff = hooks.isInside('takingOff');
  const hovering = hooks.isInside('hovering');
  const returning = hooks.isInside('returning');
  const landing = hooks.isInside('landing');
  const charging = hooks.isInside('charging');

  const state = grounded
    ? 'grounded'
    : takingOff
      ? 'takingOff'
      : hovering
        ? 'hovering'
        : returning
          ? 'returning'
          : landing
            ? 'landing'
            : charging
              ? 'charging'
              : 'unknown';

  const altitudePercent = Math.min(100, (altitude / 40) * 100);
  const batteryColor =
    battery > 40 ? '#a6e22e' : battery > 15 ? '#e6db74' : '#ff7b9c';

  return (
    <>
      <div className='relative overflow-hidden bg-[#071820] text-[#e8f6fb]'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0d3645] via-[#0a202b] to-[#071014]'
        />
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-[#0b161a]'
          style={{
            backgroundImage:
              'linear-gradient(90deg, rgba(102,217,239,0.1) 1px, transparent 1px), linear-gradient(rgba(102,217,239,0.08) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            transform: 'perspective(300px) rotateX(55deg)',
            transformOrigin: 'bottom',
          }}
        />
        <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Link
              to='/machines'
              className='inline-flex items-center gap-2 font-mono text-xs text-[#7fa5b5] transition-colors hover:text-[#66d9ef]'
            >
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
            </Link>
            <span className='text-2xs rounded-full border border-[#274650] bg-[#0c1f27] px-3 py-1 font-mono tracking-widest text-[#a2c8d5] uppercase'>
              flight · {state}
            </span>
          </div>

          <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
            <div>
              <p className='font-mono text-xs tracking-[0.3em] text-[#66d9ef] uppercase'>
                // delivery unit 12
              </p>
              <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
                Battery is a
                <br />
                <span className='text-[#66d9ef]'>precondition.</span>
              </h1>
              <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#a2c8d5]'>
                TAKEOFF is guarded by charge. Altitude is an effect of flight phases,
                not a slider the UI can move on its own.
              </p>
            </div>
            <div className='grid grid-cols-2 gap-2 text-center font-mono'>
              <div className='rounded-xl border border-[#274650] bg-[#0c1f27] px-4 py-2'>
                <p className='text-2xs text-[#7fa5b5] uppercase'>missions</p>
                <p className='mt-1 text-2xl font-bold text-[#a6e22e]'>{missions}</p>
              </div>
              <div className='rounded-xl border border-[#274650] bg-[#0c1f27] px-4 py-2'>
                <p className='text-2xs text-[#7fa5b5] uppercase'>altitude</p>
                <p className='mt-1 text-2xl font-bold text-[#66d9ef]'>{altitude}m</p>
              </div>
            </div>
          </header>

          <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]'>
            <div className='relative min-h-[30rem] overflow-hidden rounded-3xl border border-[#274650] bg-gradient-to-b from-[#0f3d4e] via-[#0a2530] to-[#08181f]'>
              <div className='text-3xs absolute inset-x-0 top-10 flex justify-between px-8 font-mono text-[#5f8797]'>
                <span>ALT 40m</span>
                <span>ALT 20m</span>
                <span>ALT 0m</span>
              </div>
              <div className='absolute inset-y-10 right-8 flex w-px flex-col justify-between bg-[#274650]'>
                {[0, 1, 2, 3, 4].map(tick => (
                  <span
                    key={tick}
                    className='-ml-1 h-2 w-2 rounded-full bg-[#274650]'
                  />
                ))}
              </div>

              <div
                className='absolute left-1/3 -translate-x-1/2 transition-[bottom] duration-1000'
                style={{ bottom: `calc(2.5rem + ${altitudePercent}% * 0.6)` }}
              >
                <div
                  className={`relative ${hovering ? 'motion-safe:animate-pulse' : ''}`}
                >
                  <div className='mx-auto h-3 w-24 rounded-full bg-[#16333e]' />
                  <div className='mx-auto -mt-1 flex justify-between px-2'>
                    <span className='bg-mono-cyan/60 h-1 w-10 rounded' />
                    <span className='bg-mono-cyan/60 h-1 w-10 rounded' />
                  </div>
                  <div className='mx-auto mt-1 h-10 w-14 rounded-xl border border-[#66d9ef]/50 bg-[#0d2833] shadow-lg shadow-[#66d9ef]/10'>
                    <div className='mx-auto mt-2 h-3 w-3 rounded-full border border-[#e6db74]/70 bg-[#e6db74]/20' />
                  </div>
                  <div className='mx-auto mt-1 flex w-20 justify-between'>
                    <span className='h-5 w-1.5 rounded bg-[#274650]' />
                    <span className='h-5 w-1.5 rounded bg-[#274650]' />
                  </div>
                </div>
              </div>

              <div className='absolute bottom-6 left-1/2 h-16 w-16 -translate-x-1/2 rounded-full border border-dashed border-[#66d9ef]/30'>
                <Crosshair className='absolute top-1/2 left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-[#66d9ef]/60' />
              </div>

              <div className='text-2xs absolute top-5 left-5 rounded-xl border border-[#274650] bg-[#08181f]/80 px-3 py-2 font-mono text-[#a2c8d5]'>
                <p className='flex items-center justify-between gap-6'>
                  <span>ALT</span>
                  <span className='text-[#66d9ef]'>{altitude} m</span>
                </p>
                <p className='mt-1 flex items-center justify-between gap-6'>
                  <span>BAT</span>
                  <span style={{ color: batteryColor }}>{battery} %</span>
                </p>
              </div>

              <div className='text-2xs absolute top-5 right-5 rounded-full border border-[#274650] bg-[#08181f]/80 px-3 py-1 font-mono text-[#a2c8d5]'>
                {takingOff || returning
                  ? 'auto flight'
                  : hovering
                    ? 'pilot hold'
                    : 'on ground'}
              </div>
            </div>

            <aside className='space-y-4'>
              <div className='rounded-2xl border border-[#274650] bg-[#0c1f27] p-5'>
                <div className='flex items-center justify-between'>
                  <span className='text-2xs inline-flex items-center gap-2 font-mono tracking-widest text-[#7fa5b5] uppercase'>
                    <Zap className='h-4 w-4' /> battery
                  </span>
                  <span
                    className='font-mono text-sm font-bold'
                    style={{ color: batteryColor }}
                  >
                    {battery}%
                  </span>
                </div>
                <div className='mt-2 h-2.5 overflow-hidden rounded-full bg-[#16333e]'>
                  <div
                    className='h-full rounded-full transition-all'
                    style={{ width: `${battery}%`, backgroundColor: batteryColor }}
                  />
                </div>
                <p className='text-3xs mt-2 font-mono text-[#5f8797]'>
                  guard batteryOk · minimum 10 %
                </p>
              </div>

              <div className='rounded-2xl border border-[#274650] bg-[#0c1f27] p-5'>
                <p className='text-2xs font-mono tracking-widest text-[#7fa5b5] uppercase'>
                  flight controls
                </p>
                <div className='mt-3 grid grid-cols-2 gap-2'>
                  <button
                    type='button'
                    onClick={() => service.send('TAKEOFF')}
                    disabled={!grounded}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#66d9ef] py-2.5 font-mono text-xs font-bold text-[#071820] transition hover:bg-[#8be4f4] disabled:cursor-not-allowed disabled:opacity-30'
                  >
                    <PlaneTakeoff className='h-4 w-4' /> TAKEOFF
                  </button>
                  <button
                    type='button'
                    onClick={() => service.send('HOVER')}
                    disabled={!hovering}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#274650] py-2.5 font-mono text-xs text-[#a2c8d5] transition hover:bg-[#12313b] disabled:cursor-not-allowed disabled:opacity-30'
                  >
                    HOVER
                  </button>
                  <button
                    type='button'
                    onClick={() => service.send('RETURN')}
                    disabled={!hovering}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#274650] py-2.5 font-mono text-xs text-[#e6db74] transition hover:bg-[#12313b] disabled:cursor-not-allowed disabled:opacity-30'
                  >
                    <Home className='h-4 w-4' /> RETURN
                  </button>
                  <button
                    type='button'
                    onClick={() => service.send('LAND')}
                    disabled={!hovering}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#274650] py-2.5 font-mono text-xs text-[#a2c8d5] transition hover:bg-[#12313b] disabled:cursor-not-allowed disabled:opacity-30'
                  >
                    <ArrowDownToLine className='h-4 w-4' /> LAND
                  </button>
                  <button
                    type='button'
                    onClick={() => service.send('ABORT')}
                    disabled={!takingOff && !returning}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5a3038] bg-[#1c0f13] py-2.5 font-mono text-xs text-[#ff7b9c] transition hover:bg-[#2a161b] disabled:cursor-not-allowed disabled:opacity-30'
                  >
                    ABORT
                  </button>
                  <button
                    type='button'
                    onClick={() => service.send('CHARGE')}
                    disabled={!grounded}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#274650] py-2.5 font-mono text-xs text-[#a6e22e] transition hover:bg-[#12313b] disabled:cursor-not-allowed disabled:opacity-30'
                  >
                    <BatteryCharging className='h-4 w-4' /> CHARGE
                  </button>
                </div>
              </div>

              <div className='rounded-2xl border border-[#274650] bg-[#0c1f27] p-5'>
                <p className='text-2xs font-mono tracking-widest text-[#7fa5b5] uppercase'>
                  telemetry
                </p>
                <p className='mt-2 min-h-12 font-sans text-sm leading-relaxed text-[#c4e3ea]'>
                  {message}
                </p>
                <div className='text-3xs mt-3 flex items-center gap-2 font-mono text-[#5f8797]'>
                  <RotateCcw className='h-3 w-3' />
                  {charging ? 'charging sequence armed' : 'after transitions active'}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <MachineFooter slug='drone' />
    </>
  );
};
