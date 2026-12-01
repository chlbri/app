import type { FC } from '#types';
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
import { MachineFooter, useStartMachine } from '../-components/shared';
import type { OrderService } from './-service';

type Props = { service: OrderService };

const STEPS = [
  { key: 'placed', label: 'Placed', icon: Warehouse },
  { key: 'picking', label: 'Picking', icon: Box },
  { key: 'packed', label: 'Packed', icon: PackageCheck },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: MapPin },
] as const;

export const OrderPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);

  return (
    <>
      <div className='relative overflow-hidden bg-[#15120c] text-[#f8f2e4]'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 opacity-[0.16]'
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, #e6db74 0 2px, transparent 2px 22px)',
          }}
        />
        <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Link
              to='/machines'
              className='inline-flex items-center gap-2 font-mono text-xs text-[#9b9177] transition-colors hover:text-[#e6db74]'
            >
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
            </Link>
            <span className='text-2xs rounded-full border border-[#403a28] bg-[#1d1911] px-3 py-1 font-mono tracking-widest text-[#c9bf9f] uppercase'>
              tracking · ORD-2048
            </span>
          </div>

          <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
            <div>
              <p className='font-mono text-xs tracking-[0.3em] text-[#e6db74] uppercase'>
                // fulfilment line
              </p>
              <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
                Every stop
                <br />
                is a <span className='text-[#e6db74]'>state</span>.
              </h1>
              <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#c9bf9f]'>
                The parcel cannot skip the packing table. Delays push it forward on
                their own, and the manual buttons send the same transitions.
              </p>
            </div>
            <div className='rounded-2xl border border-[#403a28] bg-[#1d1911] px-5 py-4 text-right'>
              <p className='text-2xs font-mono tracking-widest text-[#9b9177] uppercase'>
                observed moves
              </p>
              <Wrapper selector={s => s.context.moves}>
                {moves => (
                  <p className='font-mono text-4xl font-bold text-[#a6e22e]'>
                    {moves}
                  </p>
                )}
              </Wrapper>
            </div>
          </header>

          <div className='mt-10 rounded-3xl border border-[#403a28] bg-[#1b1710]/90 p-5 sm:p-8'>
            <div className='relative mb-10 pt-14'>
              <div className='absolute top-24 right-0 left-0 h-1 rounded-full bg-[#332d1e]' />
              <Wrapper
                selector={s => {
                  const index = STEPS.findIndex(
                    step => step.key === String(s.value),
                  );
                  return index < 0 ? 0 : (index / (STEPS.length - 1)) * 100;
                }}
              >
                {progress => (
                  <div
                    className='absolute top-24 left-0 h-1 rounded-full bg-gradient-to-r from-[#a6e22e] via-[#e6db74] to-[#fd971f] transition-all duration-700'
                    style={{ width: `${progress}%` }}
                  />
                )}
              </Wrapper>
              <Wrapper
                selector={s => {
                  const index = STEPS.findIndex(
                    step => step.key === String(s.value),
                  );
                  return index < 0 ? 0 : (index / (STEPS.length - 1)) * 100;
                }}
              >
                {progress => (
                  <div
                    className='absolute top-[3.6rem] flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-lg border border-[#e6db74]/50 bg-[#2b2416] shadow-lg shadow-[#e6db74]/10 transition-[left] duration-700'
                    style={{ left: `${progress}%` }}
                  >
                    <Box className='h-5 w-5 text-[#e6db74]' />
                  </div>
                )}
              </Wrapper>

              <Wrapper
                selector={s => STEPS.findIndex(step => step.key === String(s.value))}
              >
                {index => (
                  <div className='grid grid-cols-5 gap-2'>
                    {STEPS.map((step, stepIndex) => {
                      const done = index > stepIndex;
                      const active = index === stepIndex;
                      const Icon = step.icon;
                      return (
                        <div
                          key={step.key}
                          className='flex flex-col items-center text-center'
                        >
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                              done
                                ? 'border-[#a6e22e] bg-[#a6e22e] text-[#15120c]'
                                : active
                                  ? 'border-[#e6db74] bg-[#e6db74]/10 text-[#e6db74]'
                                  : 'border-[#403a28] bg-[#15120c] text-[#6d6450]'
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
                                ? 'text-[#e6db74]'
                                : done
                                  ? 'text-[#a6e22e]'
                                  : 'text-[#6d6450]'
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Wrapper>
            </div>

            <div className='grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_0.9fr]'>
              <div className='rounded-2xl border border-[#403a28] bg-[#15120c] p-5'>
                <p className='text-2xs font-mono tracking-widest text-[#9b9177] uppercase'>
                  parcel log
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
                        className='inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#e6db74] px-4 py-2.5 font-mono text-xs font-bold text-[#15120c] transition hover:bg-[#f2e894] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        ADVANCE <ArrowRight className='h-4 w-4' />
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper
                    selector={s =>
                      !['picking', 'packed', 'shipped'].includes(String(s.value))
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
                        className='inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#5a4830] px-4 py-2.5 font-mono text-xs text-[#fd971f] transition hover:bg-[#241a0f] disabled:cursor-not-allowed disabled:opacity-30'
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
                    current state
                  </span>
                  <Wrapper selector={s => String(s.value)}>
                    {state => (
                      <span className='text-2xs rounded border border-[#403a28] px-2 py-0.5 font-mono text-[#e6db74]'>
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
                        'after PICK',
                        'after PACK',
                        'after SHIP',
                        'after DELIVER',
                      ].map((label, stepIndex) => (
                        <div
                          key={label}
                          className='flex items-center justify-between border-b border-[#2b2619] pb-1.5 last:border-0'
                        >
                          <span
                            className={
                              stepIndex <= index
                                ? 'text-[#a6e22e]'
                                : 'text-[#6d6450]'
                            }
                          >
                            {label}
                          </span>
                          <span
                            className={
                              stepIndex <= index
                                ? 'text-[#a6e22e]'
                                : 'text-[#6d6450]'
                            }
                          >
                            {stepIndex < index
                              ? 'fired'
                              : stepIndex === index
                                ? 'armed'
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

      <MachineFooter slug='order' />
    </>
  );
};
