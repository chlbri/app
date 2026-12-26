import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  Banknote,
  CreditCard,
  Delete,
  Lock,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';

import { translate } from '#/routes/machines/-i18n/machine-atm.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { AtmService } from './-service';

/**
 * Props accepted by {@linkcode AtmPage}.
 */
type Props = { service: AtmService };

/**
 * Keypad layout: digits in reading order plus the `clear` and `enter`
 * control keys.
 */
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'enter'];

/**
 * Interactive ATM terminal demo.
 *
 * Renders the PIN pad, cash controls and a live guard map, all driven by the
 * route-provided {@linkcode AtmService}.
 *
 * @param props - Component props.
 * @param props.service - Synchronous interpreter supplied by the route.
 */
export const AtmPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Locale: LocaleC } = useLocale();
  const { Wrapper } = useService(service);
  // `useService` builds a new `Wrapper` component on each render ; keeping one
  // identity alive prevents a PIN key press from remounting every subscription.

  const [pin, setPin] = useState('');

  const submitPin = () => {
    if (pin.length !== 4) return;
    service.send({ type: 'PIN', payload: Number(pin) });
    setPin('');
  };

  const press = (key: string) => {
    if (key === 'clear') return setPin('');
    if (key === 'enter') return submitPin();
    if (pin.length < 4) setPin(value => value + key);
  };

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#07120d] text-[#d9f7e6]'>
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0 opacity-20'
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(166,226,46,0.18) 0 1px, transparent 1px 4px)',
              }}
            />
            <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='hover:text-mono-green inline-flex items-center gap-2 font-mono text-xs text-[#6f9a80] transition-colors'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('nav.allMachines').to(locale)}
                </Link>
                <span className='text-2xs border-[#2f4d3a] bg-[#0c1d14] px-3 py-1 font-mono tracking-widest text-[#7bbf8d] uppercase'>
                  {translate('hero.badge').to(locale)}
                </span>
              </div>

              <header className='mt-10'>
                <p className='font-mono text-xs tracking-[0.3em] text-[#7bbf8d] uppercase'>
                  {translate('hero.kicker').to(locale)}
                </p>
                <h1 className='mt-2 font-mono text-4xl font-bold tracking-tight sm:text-6xl'>
                  {translate('hero.titleLead').to(locale)}
                  <span className='text-mono-green'>→</span>
                  {translate('hero.titleTail').to(locale)}
                </h1>
                <p className='mt-3 max-w-2xl font-sans text-sm leading-relaxed text-[#8bb79b]'>
                  {translate('hero.bodyLead').to(locale)}
                  <span className='text-mono-red'>
                    {translate('hero.bodyLocked').to(locale)}
                  </span>
                  {translate('hero.bodyTail').to(locale)}
                </p>
              </header>

              <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]'>
                <div className='rounded-4xl border border-[#2f4d3a] bg-[#0a1810] p-4 shadow-2xl shadow-black/60 sm:p-6'>
                  <div className='rounded-2xl border border-[#244330] bg-[#04100a] p-4'>
                    <div className='text-2xs flex items-center justify-between border-b border-[#1d3626] pb-3 font-mono tracking-widest text-[#5f8e70] uppercase'>
                      <span>monokai national bank</span>
                      <Wrapper
                        selector={({ value }) => {
                          const state = String(value);
                          return {
                            state,
                            locked: state === 'locked',
                            menu: state === 'menu',
                          };
                        }}
                      >
                        {({ state, locked, menu }) => (
                          <span className='flex items-center gap-1.5'>
                            <span
                              className={`h-2 w-2 rounded-full ${
                                locked
                                  ? 'bg-mono-red'
                                  : menu
                                    ? 'bg-mono-green'
                                    : 'bg-mono-yellow'
                              }`}
                            />
                            {state}
                          </span>
                        )}
                      </Wrapper>
                    </div>

                    <div className='mt-5 min-h-40'>
                      <Wrapper
                        selector={({ value, context }) => {
                          const state = String(value);
                          return {
                            locked: state === 'locked',
                            menu: state === 'menu',
                            balance: context.balance,
                          };
                        }}
                      >
                        {({ locked, menu, balance }) => (
                          <p className='text-mono-green font-mono text-3xl font-bold'>
                            {locked
                              ? translate('terminal.cardRetained').to(locale)
                              : menu
                                ? `€ ${balance.toFixed(2)}`
                                : translate('terminal.welcome').to(locale)}
                          </p>
                        )}
                      </Wrapper>
                      <Wrapper selector={s => s.context.message}>
                        {message => (
                          <p className='mt-2 font-mono text-xs leading-relaxed text-[#7bbf8d]'>
                            {message}
                          </p>
                        )}
                      </Wrapper>

                      <div className='text-2xs mt-5 grid grid-cols-3 gap-2 font-mono'>
                        <div className='border border-[#244330] p-2'>
                          <p className='text-[#5f8e70]'>
                            {translate('terminal.attempts').to(locale)}
                          </p>
                          <Wrapper selector={s => s.context.attempts}>
                            {attempts => (
                              <p className='text-mono-yellow text-lg'>
                                {attempts}/3
                              </p>
                            )}
                          </Wrapper>
                        </div>
                        <div className='border border-[#244330] p-2'>
                          <p className='text-[#5f8e70]'>
                            {translate('terminal.staged').to(locale)}
                          </p>
                          <Wrapper selector={s => s.context.amount}>
                            {amount => (
                              <p className='text-mono-cyan text-lg'>€{amount}</p>
                            )}
                          </Wrapper>
                        </div>
                        <div className='border border-[#244330] p-2'>
                          <p className='text-[#5f8e70]'>
                            {translate('terminal.session').to(locale)}
                          </p>
                          <Wrapper
                            selector={s =>
                              String(s.value) === 'idle'
                                ? '—'
                                : translate('terminal.sessionOpen').to(locale)
                            }
                          >
                            {session => (
                              <p className='text-mono-purple text-lg'>{session}</p>
                            )}
                          </Wrapper>
                        </div>
                      </div>
                    </div>

                    <div className='mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#1d3626] pt-3'>
                      <span className='text-2xs font-mono text-[#5f8e70]'>
                        {pin
                          ? `PIN ${'•'.repeat(pin.length)}`
                          : translate('terminal.pinPlaceholder').to(locale)}
                      </span>
                      <div className='flex items-center gap-3'>
                        {/* Realistic 2D Card Reader Slot with sliding bank card */}
                        <Wrapper selector={s => String(s.value)}>
                          {state => {
                            const hasCard = state !== 'idle';
                            const locked = state === 'locked';
                            return (
                              <div
                                aria-hidden='true'
                                className='relative flex items-center gap-2 rounded-md border border-[#2f4d3a] bg-[#07150d] px-2.5 py-1.5'
                              >
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    locked
                                      ? 'bg-mono-red motion-safe:animate-pulse'
                                      : hasCard
                                        ? 'bg-mono-green shadow-[0_0_8px_#a6e22e]'
                                        : 'bg-[#355a42]'
                                  }`}
                                />
                                <div className='relative h-2 w-12 overflow-hidden rounded-full bg-[#020805] shadow-inner'>
                                  <div
                                    className={`from--mono-yellow to-mono-cyan h-full w-9 rounded-full bg-linear-to-r transition-transform duration-500 ${
                                      hasCard ? 'translate-x-1' : 'translate-x-12'
                                    }`}
                                  />
                                </div>
                              </div>
                            );
                          }}
                        </Wrapper>
                        <button
                          type='button'
                          onClick={() => service.send('INSERT_CARD')}
                          className='text-2xs text-mono-green inline-flex cursor-pointer items-center gap-2 rounded border border-[#3d6b4e] px-3 py-1.5 font-mono transition hover:bg-[#102a1b]'
                        >
                          <CreditCard className='h-3.5 w-3.5' />{' '}
                          {translate('terminal.insertCard').to(locale)}
                        </button>
                      </div>
                    </div>

                    {/* Animated Cash Dispenser Slot */}
                    <Wrapper
                      selector={({ value, context }) => ({
                        dispensing: String(value) === 'dispensing',
                        amount: context.amount,
                      })}
                    >
                      {({ dispensing, amount }) => (
                        <div className='mt-3 overflow-hidden rounded-lg border border-[#244330] bg-[#030b07] px-3 py-2'>
                          <div className='flex items-center justify-between'>
                            <span className='text-3xs font-mono tracking-[0.25em] text-[#4c755b] uppercase'>
                              CASH DISPENSER
                            </span>
                            <span
                              className={`h-1.5 w-8 rounded-full ${
                                dispensing
                                  ? 'bg-mono-green shadow-[0_0_10px_#a6e22e] motion-safe:animate-pulse'
                                  : 'bg-[#1a3323]'
                              }`}
                            />
                          </div>
                          <div className='relative mt-1.5 flex h-9 items-center justify-center overflow-hidden rounded bg-[#020705] shadow-inner'>
                            <div className='h-1 w-4/5 rounded-full bg-[#13261a]' />
                            {dispensing ? (
                              <div className='border-mono-green/60 text-mono-green motion-safe:animate-cash-dispense absolute inset-x-8 flex items-center justify-between rounded-sm border bg-linear-to-r from-[#1a472a] via-[#26633c] to-[#1a472a] px-3 py-1 font-mono text-xs font-bold shadow-md'>
                                <span>€ {amount}</span>
                                <Banknote className='h-4 w-4' />
                              </div>
                            ) : null}
                          </div>
                        </div>
                      )}
                    </Wrapper>
                  </div>

                  <div className='mt-4 grid grid-cols-2 gap-4'>
                    <div>
                      <p className='text-2xs mb-2 font-mono tracking-widest text-[#5f8e70] uppercase'>
                        {translate('terminal.keypad').to(locale)}
                      </p>
                      <Wrapper selector={s => String(s.value) !== 'authenticating'}>
                        {disabled => (
                          <div className='grid grid-cols-3 gap-2'>
                            {KEYS.map(key => (
                              <button
                                key={key}
                                type='button'
                                disabled={disabled}
                                onClick={() => press(key)}
                                className='hover:border-mono-green/60 flex min-h-11 cursor-pointer items-center justify-center rounded border border-[#2f4d3a] bg-[#0d2016] font-mono text-sm text-[#c8f0d6] transition hover:bg-[#143020] disabled:cursor-not-allowed disabled:opacity-30'
                              >
                                {key === 'clear' ? (
                                  <Delete className='mx-auto h-4 w-4' />
                                ) : key === 'enter' ? (
                                  '↵'
                                ) : (
                                  key
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </Wrapper>
                    </div>

                    <div>
                      <p className='text-2xs mb-2 font-mono tracking-widest text-[#5f8e70] uppercase'>
                        {translate('terminal.cash').to(locale)}
                      </p>
                      <Wrapper selector={s => String(s.value) !== 'menu'}>
                        {disabled => (
                          <div className='grid grid-cols-2 gap-2'>
                            {[20, 40, 100].map(value => (
                              <button
                                key={value}
                                type='button'
                                disabled={disabled}
                                onClick={() =>
                                  service.send({ type: 'WITHDRAW', payload: value })
                                }
                                className='text-mono-yellow cursor-pointer rounded border border-[#3d6b4e] bg-[#0d2016] py-2 font-mono text-xs transition hover:bg-[#143020] disabled:cursor-not-allowed disabled:opacity-30'
                              >
                                €{value}
                              </button>
                            ))}
                            <button
                              type='button'
                              disabled={disabled}
                              onClick={() =>
                                service.send({ type: 'DEPOSIT', payload: 50 })
                              }
                              className='text-mono-cyan cursor-pointer rounded border border-[#3d6b4e] bg-[#0d2016] py-2 font-mono text-xs transition hover:bg-[#143020] disabled:cursor-not-allowed disabled:opacity-30'
                            >
                              +€50
                            </button>
                          </div>
                        )}
                      </Wrapper>
                      <button
                        type='button'
                        onClick={() => service.send('EJECT')}
                        className='text-mono-red mt-2 w-full cursor-pointer rounded border border-[#5a3340] bg-[#1c0d14] py-2 font-mono text-xs transition hover:bg-[#2a1420]'
                      >
                        {translate('terminal.ejectCard').to(locale)}
                      </button>
                    </div>
                  </div>
                </div>

                <aside className='space-y-4'>
                  <div className='border border-[#2f4d3a] bg-[#0a1810] p-5'>
                    <div className='text-mono-green flex items-center gap-2'>
                      <ShieldCheck className='h-4 w-4' />
                      <span className='text-2xs font-mono tracking-widest uppercase'>
                        {translate('guards.title').to(locale)}
                      </span>
                    </div>
                    <ul className='text-2xs mt-3 space-y-2 font-mono text-[#7bbf8d]'>
                      <li className='flex justify-between border-b border-[#1d3626] pb-2'>
                        <span>pinOk</span>
                        <span className='text-mono-yellow'>payload === 1984</span>
                      </li>
                      <li className='flex justify-between border-b border-[#1d3626] pb-2'>
                        <span>willLock</span>
                        <span className='text-mono-red'>attempts ≥ 2</span>
                      </li>
                      <li className='flex justify-between pb-2'>
                        <span>canWithdraw</span>
                        <span className='text-mono-cyan'>amount ≤ balance</span>
                      </li>
                    </ul>
                    <p className='mt-3 font-sans text-xs leading-relaxed text-[#8bb79b]'>
                      {translate('guards.demoLead').to(locale)}
                      <span className='text-mono-yellow font-mono'>1984</span>
                      {translate('guards.demoTail').to(locale)}
                    </p>
                  </div>

                  <div className='border border-[#2f4d3a] bg-[#0a1810] p-5'>
                    <div className='text-mono-yellow flex items-center gap-2'>
                      <Banknote className='h-4 w-4' />
                      <span className='text-2xs font-mono tracking-widest uppercase'>
                        {translate('delay.title').to(locale)}
                      </span>
                    </div>
                    <p className='mt-2 font-sans text-xs leading-relaxed text-[#8bb79d]'>
                      {translate('delay.bodyLead').to(locale)}
                      <span className='text-mono-cyan font-mono'>
                        {translate('delay.bodyState').to(locale)}
                      </span>
                      {translate('delay.bodyTail').to(locale)}
                    </p>
                    <button
                      type='button'
                      onClick={() => service.send('CANCEL')}
                      className='text-2xs hover:text-mono-green mt-4 inline-flex cursor-pointer items-center gap-2 font-mono text-[#5f8e70]'
                    >
                      <Lock className='h-3.5 w-3.5' />{' '}
                      {translate('delay.cancel').to(locale)}
                    </button>
                  </div>

                  <Wrapper selector={s => String(s.value) === 'locked'}>
                    {locked =>
                      locked ? (
                        <div className='border border-[#5a3340] bg-[#1c0d14] p-5'>
                          <div className='text-mono-red flex items-center gap-2'>
                            <Lock className='h-4 w-4' />
                            <span className='text-2xs font-mono tracking-widest uppercase'>
                              {translate('locked.title').to(locale)}
                            </span>
                          </div>
                          <p className='mt-2 font-sans text-xs leading-relaxed text-[#c99aa4]'>
                            {translate('locked.body').to(locale)}
                          </p>
                          <button
                            type='button'
                            onClick={() => service.send('RESET')}
                            className='text-mono-red mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded border border-[#7a3a4a] bg-[#2a1420] py-2.5 font-mono text-xs font-bold transition hover:bg-[#3a1b2a]'
                          >
                            <RotateCcw className='h-4 w-4' />{' '}
                            {translate('locked.reset').to(locale)}
                          </button>
                        </div>
                      ) : null
                    }
                  </Wrapper>
                </aside>
              </div>
            </div>
          </div>
        </>
      )}
    </LocaleC>
  );
};
