import type { FC } from '#types';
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
import { useRef, useState } from 'react';
import { MachineFooter, useStartMachine } from '../-components/shared';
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
  const { Wrapper: ServiceWrapper } = useService(service);
  // `useService` builds a new `Wrapper` component on each render ; keeping one
  // identity alive lets the email input hold focus while it is being typed in.
  const Wrapper = useRef(ServiceWrapper).current;
  const [input, setInput] = useState('bri@beme.dev');

  return (
    <>
      <div className='relative min-h-[calc(100vh-12rem)] overflow-hidden bg-[#0b0912] text-[#f0ecfa]'>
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
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
            </Link>
            <span className='text-2xs rounded-full border border-[#3b2e55] bg-[#171225] px-3 py-1 font-mono tracking-widest text-[#b9a8e6] uppercase'>
              session · route context
            </span>
          </div>

          <div className='mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.05fr]'>
            <div className='flex flex-col justify-center'>
              <p className='text-mono-purple font-mono text-xs tracking-[0.3em] uppercase'>
                // sign-in protocol
              </p>
              <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-6xl'>
                Waiting is
                <br />a <span className='text-mono-purple'>state</span>.
              </h1>
              <p className='mt-4 max-w-lg font-sans text-sm leading-relaxed text-[#a39ab8]'>
                The page does not own a{' '}
                <code className='text-mono-yellow font-mono'>loading</code> flag. It
                enters <code className='text-mono-yellow font-mono'>signingIn</code>{' '}
                and waits for the network to send exactly one outcome.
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
                  email
                </label>
                <Wrapper selector={s => String(s.value) !== 'signedOut'}>
                  {disabled => (
                    <input
                      id='auth-email'
                      type='email'
                      value={input}
                      onChange={event => setInput(event.target.value)}
                      disabled={disabled}
                      className='focus:border-mono-purple/70 focus:ring-mono-purple/20 mt-2 w-full rounded-xl border border-[#3b2e55] bg-[#130f1e] px-4 py-3 font-mono text-sm text-[#f0ecfa] transition outline-none focus:ring-2 disabled:opacity-50'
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
                      <KeyRound className='h-4 w-4' /> Start login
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

              <div className='mt-4 min-h-40 rounded-xl border border-[#2c2240] bg-[#0b0912] p-4 font-mono text-xs leading-relaxed'>
                <Wrapper selector={s => s.context.email}>
                  {email => (
                    <p className='text-[#6d6385]'>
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
                        token: 4f1c…9a2e · expires in 3600s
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
                      <p className='text-mono-red mt-3'>attempt {attempts}/3</p>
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
                      <CheckCircle2 className='h-4 w-4' /> SUCCESS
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
                      <XCircle className='h-4 w-4' /> FAILURE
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
                      className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#3b2e55] py-2.5 font-mono text-xs text-[#b9a8e6] transition hover:bg-[#1a1428] disabled:cursor-not-allowed disabled:opacity-30'
                    >
                      <RotateCcw className='h-4 w-4' /> RETRY
                    </button>
                  )}
                </Wrapper>
                <Wrapper selector={s => String(s.value) === 'signedIn'}>
                  {signedIn => (
                    <button
                      type='button'
                      onClick={() => service.send(signedIn ? 'LOGOUT' : 'CANCEL')}
                      className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#3b2e55] py-2.5 font-mono text-xs text-[#b9a8e6] transition hover:bg-[#1a1428]'
                    >
                      <LogOut className='h-4 w-4' />
                      {signedIn ? 'LOGOUT' : 'CANCEL'}
                    </button>
                  )}
                </Wrapper>
              </div>

              <div className='mt-4 flex items-start gap-2 rounded-xl border border-[#3b2e55] bg-[#171225] p-3'>
                <ShieldAlert className='text-mono-yellow mt-0.5 h-4 w-4 shrink-0' />
                <p className='font-sans text-xs leading-relaxed text-[#a39ab8]'>
                  Nobody is talking to a server here. The{' '}
                  <code className='text-mono-yellow font-mono'>SUCCESS</code> and{' '}
                  <code className='text-mono-yellow font-mono'>FAILURE</code> buttons
                  stand in for external events; the machine cannot tell the
                  difference.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MachineFooter slug='auth' />
    </>
  );
};
