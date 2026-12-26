import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LogOut,
  RotateCcw,
  ShieldAlert,
  Terminal,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';

import { translate } from '#/routes/machines/-i18n/machine-auth.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { AuthService } from './-service';

/**
 * Props accepted by {@linkcode AuthPage}.
 */
type Props = { service: AuthService };

/**
 * Interactive authentication demo.
 *
 * Renders the email form, the live session log and outcome controls that
 * stand in for network responses, driven by the route-provided
 * {@linkcode AuthService}.
 *
 * @param props - Component props.
 * @param props.service - Synchronous interpreter supplied by the route.
 */
export const AuthPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Locale: LocaleC } = useLocale();
  const { Wrapper } = useService(service);

  const [input, setInput] = useState('bri@beme.dev');

  return (
    <LocaleC>
      {locale => (
        <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#0b0912] text-[#f0ecfa]'>
          <div
            aria-hidden='true'
            className='bg-mono-purple/15 pointer-events-none absolute top-1/4 -left-24 h-96 w-96 rounded-full blur-3xl'
          />
          <div
            aria-hidden='true'
            className='bg-mono-cyan/10 pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full blur-3xl'
          />

          <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <Link
                to='/machines'
                className='hover:text-mono-purple inline-flex items-center gap-2 font-mono text-xs text-[#8b83a3] transition-colors'
              >
                <ArrowLeft className='h-3.5 w-3.5' />{' '}
                {translate('nav.allMachines').to(locale)}
              </Link>
              <span className='text-2xs rounded-full border border-[#3b2e55] bg-[#171225] px-3 py-1 font-mono tracking-widest text-[#b9a8e6] uppercase'>
                {translate('hero.badge').to(locale)}
              </span>
            </div>

            <div className='mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.05fr]'>
              <div className='flex flex-col justify-center'>
                <p className='text-mono-purple font-mono text-xs tracking-[0.3em] uppercase'>
                  {translate('hero.kicker').to(locale)}
                </p>
                <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-6xl'>
                  {translate('hero.titleLead').to(locale)}
                  <br />
                  {translate('hero.titleArticle').to(locale)}
                  <span className='text-mono-purple'>
                    {translate('hero.titleState').to(locale)}
                  </span>
                  {translate('hero.titleTail').to(locale)}
                </h1>
                <p className='mt-4 max-w-lg font-sans text-sm leading-relaxed text-[#a39ab8]'>
                  {translate('hero.bodyLead').to(locale)}
                  <code className='text-mono-yellow font-mono'>loading</code>
                  {translate('hero.bodyMiddle').to(locale)}
                  <code className='text-mono-yellow font-mono'>signingIn</code>
                  {translate('hero.bodyTail').to(locale)}
                </p>

                <form
                  className='mt-8 max-w-md'
                  onSubmit={event => {
                    event.preventDefault();
                    service.send({ type: 'LOGIN', payload: input });
                  }}
                >
                  <label
                    htmlFor='auth-email'
                    className='text-2xs font-mono tracking-widest text-[#8b83a3] uppercase'
                  >
                    {translate('hero.emailLabel').to(locale)}
                  </label>
                  <Wrapper selector={s => String(s.value) !== 'signedOut'}>
                    {disabled => (
                      <input
                        id='auth-email'
                        name='email'
                        type='email'
                        inputMode='email'
                        autoComplete='email'
                        value={input}
                        onChange={event => setInput(event.target.value)}
                        disabled={disabled}
                        className='focus:border-mono-purple/70 focus-visible:outline-mono-purple mt-2 w-full rounded-xl border border-[#7b6aa6] bg-[#130f1e] px-4 py-3 font-mono text-sm text-[#f0ecfa] transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50'
                        placeholder='you@example.dev'
                      />
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) !== 'signedOut'}>
                    {disabled => (
                      <button
                        type='submit'
                        disabled={disabled || input.trim() === ''}
                        className='bg-mono-purple mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 font-sans text-sm font-bold text-[#0b0912] transition hover:bg-[#c2a0ff] disabled:cursor-not-allowed disabled:opacity-40'
                      >
                        <KeyRound className='h-4 w-4' />{' '}
                        {translate('hero.startLogin').to(locale)}
                      </button>
                    )}
                  </Wrapper>
                </form>
              </div>

              <div className='rounded-3xl border border-[#3b2e55] bg-[#120e1d] p-5 shadow-2xl shadow-black/50 sm:p-7'>
                <div className='flex items-center justify-between border-b border-[#2c2240] pb-3'>
                  <span className='text-2xs inline-flex items-center gap-2 font-mono tracking-widest text-[#8b83a3] uppercase'>
                    <Terminal className='h-4 w-4' /> auth.session
                  </span>
                  <Wrapper selector={s => String(s.value)}>
                    {state => (
                      <span
                        className={`text-2xs rounded-full border px-2.5 py-0.5 font-mono ${
                          state === 'signedIn'
                            ? 'border-mono-green/40 bg-mono-green/10 text-mono-green'
                            : state === 'error'
                              ? 'border-mono-red/40 bg-mono-red/10 text-mono-red'
                              : 'border-[#3b2e55] text-[#b9a8e6]'
                        }`}
                      >
                        {state}
                      </span>
                    )}
                  </Wrapper>
                </div>

                {/* 2D Cryptographic Handshake & Vault Indicator */}
                <Wrapper selector={s => String(s.value)}>
                  {state => {
                    const signingIn = state === 'signingIn';
                    const signedIn = state === 'signedIn';
                    const error = state === 'error';
                    const ringColor = signedIn
                      ? '#a6e22e'
                      : error
                        ? '#ff7b9c'
                        : signingIn
                          ? '#e6db74'
                          : '#ae81ff';
                    return (
                      <div className='mt-4 flex items-center gap-4 rounded-xl border border-[#2c2240] bg-[#0d0a16] px-4 py-3'>
                        <svg
                          aria-hidden='true'
                          viewBox='0 0 64 64'
                          className={`h-14 w-14 shrink-0 ${
                            error ? 'motion-safe:animate-cup-shake' : ''
                          }`}
                        >
                          <circle
                            cx='32'
                            cy='32'
                            r='26'
                            fill='none'
                            stroke={ringColor}
                            strokeOpacity='0.2'
                            strokeWidth='2'
                          />
                          <circle
                            cx='32'
                            cy='32'
                            r='22'
                            fill='none'
                            stroke={ringColor}
                            strokeWidth='2.2'
                            strokeDasharray={signingIn ? '16 10' : '140 0'}
                            style={{ transformOrigin: '32px 32px' }}
                            className={
                              signingIn ? 'motion-safe:animate-drum-spin-slow' : ''
                            }
                          />
                          {/* Padlock / Shield emblem */}
                          <path
                            d='M32 18 L43 23 V33 C43 40 38 45 32 48 C26 45 21 40 21 33 V23 Z'
                            fill={ringColor}
                            fillOpacity='0.14'
                            stroke={ringColor}
                            strokeWidth='2'
                            strokeLinejoin='round'
                          />
                          {signedIn ? (
                            <path
                              d='M26 33 L30.5 37.5 L38.5 28.5'
                              fill='none'
                              stroke='#a6e22e'
                              strokeWidth='2.5'
                              strokeLinecap='round'
                              strokeLinejoin='round'
                            />
                          ) : error ? (
                            <path
                              d='M27 28 L37 38 M37 28 L27 38'
                              fill='none'
                              stroke='#ff7b9c'
                              strokeWidth='2.5'
                              strokeLinecap='round'
                            />
                          ) : (
                            <circle cx='32' cy='33' r='3.5' fill={ringColor} />
                          )}
                        </svg>
                        <div className='min-w-0 flex-1 font-mono text-xs'>
                          <p className='text-2xs tracking-widest text-[#8b83a3] uppercase'>
                            TLS 1.3 · TOKEN VAULT
                          </p>
                          <div className='mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#241b36]'>
                            <div
                              className='h-full rounded-full transition-all duration-500'
                              style={{
                                width: signedIn
                                  ? '100%'
                                  : signingIn
                                    ? '62%'
                                    : error
                                      ? '35%'
                                      : '12%',
                                backgroundColor: ringColor,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  }}
                </Wrapper>

                <div className='mt-3 min-h-36 rounded-xl border border-[#2c2240] bg-[#0b0912] p-4 font-mono text-xs leading-relaxed'>
                  <Wrapper selector={s => s.context.email}>
                    {email => (
                      <p className='text-[#a39ab8]'>
                        $ session --email {email || '∅'}
                      </p>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => s.context.message}>
                    {message => <p className='mt-3 text-[#c9c0e0]'>{message}</p>}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) === 'signedIn'}>
                    {signedIn =>
                      signedIn ? (
                        <p className='text-mono-green mt-3'>
                          {translate('session.tokenExpiry').to(locale)}
                        </p>
                      ) : null
                    }
                  </Wrapper>
                  <Wrapper
                    selector={({ value, context }) => ({
                      error: String(value) === 'error',
                      attempts: context.attempts,
                    })}
                  >
                    {({ error, attempts }) =>
                      error ? (
                        <p className='text-mono-red mt-3'>
                          {translate('session.attempt', { count: attempts }).to(
                            locale,
                          )}
                        </p>
                      ) : null
                    }
                  </Wrapper>
                </div>

                <div className='mt-4 grid grid-cols-2 gap-2'>
                  <Wrapper selector={s => String(s.value) !== 'signingIn'}>
                    {disabled => (
                      <button
                        type='button'
                        disabled={disabled}
                        onClick={() => service.send('SUCCESS')}
                        className='border-mono-green/40 bg-mono-green/10 text-mono-green hover:bg-mono-green/20 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 font-mono text-xs transition disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <CheckCircle2 className='h-4 w-4' />{' '}
                        {translate('actions.success').to(locale)}
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) !== 'signingIn'}>
                    {disabled => (
                      <button
                        type='button'
                        disabled={disabled}
                        onClick={() => service.send('FAILURE')}
                        className='border-mono-red/40 bg-mono-red/10 text-mono-red hover:bg-mono-red/20 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 font-mono text-xs transition disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <XCircle className='h-4 w-4' />{' '}
                        {translate('actions.failure').to(locale)}
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper
                    selector={({ value, context }) =>
                      !(
                        String(value) === 'error' &&
                        context.attempts > 0 &&
                        context.attempts < 3
                      )
                    }
                  >
                    {disabled => (
                      <button
                        type='button'
                        disabled={disabled}
                        onClick={() => service.send('RETRY')}
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#7b6aa6] py-2.5 font-mono text-xs text-[#b9a8e6] transition hover:bg-[#1a1428] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <RotateCcw className='h-4 w-4' />{' '}
                        {translate('actions.retry').to(locale)}
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) === 'signedIn'}>
                    {signedIn => (
                      <button
                        type='button'
                        onClick={() => service.send(signedIn ? 'LOGOUT' : 'CANCEL')}
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#7b6aa6] py-2.5 font-mono text-xs text-[#b9a8e6] transition hover:bg-[#1a1428]'
                      >
                        <LogOut className='h-4 w-4' />
                        {signedIn
                          ? translate('actions.logout').to(locale)
                          : translate('actions.cancel').to(locale)}
                      </button>
                    )}
                  </Wrapper>
                </div>

                <div className='mt-4 flex items-start gap-2 rounded-xl border border-[#3b2e55] bg-[#171225] p-3'>
                  <ShieldAlert className='text-mono-yellow mt-0.5 h-4 w-4 shrink-0' />
                  <p className='font-sans text-xs leading-relaxed text-[#a39ab8]'>
                    {translate('note.lead').to(locale)}
                    <code className='text-mono-yellow font-mono'>SUCCESS</code>
                    {translate('note.middle').to(locale)}
                    <code className='text-mono-yellow font-mono'>FAILURE</code>
                    {translate('note.tail').to(locale)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </LocaleC>
  );
};
