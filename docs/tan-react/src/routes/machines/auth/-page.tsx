import type { AuthService } from './-service';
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
import { useState } from 'react';
import { MachineFooter, useStartMachine } from '../-components/shared';

type Props = { service: AuthService };

export const AuthPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const hooks = useService(service);
  const state = hooks.state({ selector: s => s.value as string });
  const email = hooks.state({ selector: s => s.context.email });
  const attempts = hooks.state({ selector: s => s.context.attempts });
  const message = hooks.state({ selector: s => s.context.message });
  const [input, setInput] = useState('bri@beme.dev');

  const canLogin = state === 'signedOut';
  const canRetry = state === 'error' && attempts > 0 && attempts < 3;

  return (
    <>
      <div className='relative min-h-[calc(100vh-12rem)] overflow-hidden bg-[#0b0912] text-[#f0ecfa]'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute top-1/4 -left-24 h-96 w-96 rounded-full bg-[#ae81ff]/15 blur-3xl'
        />
        <div
          aria-hidden='true'
          className='pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#66d9ef]/10 blur-3xl'
        />

        <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Link
              to='/machines'
              className='inline-flex items-center gap-2 font-mono text-xs text-[#8b83a3] transition-colors hover:text-[#ae81ff]'
            >
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
            </Link>
            <span className='text-2xs rounded-full border border-[#3b2e55] bg-[#171225] px-3 py-1 font-mono tracking-widest text-[#b9a8e6] uppercase'>
              session · route context
            </span>
          </div>

          <div className='mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[0.95fr_1.05fr]'>
            <div className='flex flex-col justify-center'>
              <p className='font-mono text-xs tracking-[0.3em] text-[#ae81ff] uppercase'>
                // sign-in protocol
              </p>
              <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-6xl'>
                Waiting is
                <br />a <span className='text-[#ae81ff]'>state</span>.
              </h1>
              <p className='mt-4 max-w-lg font-sans text-sm leading-relaxed text-[#a39ab8]'>
                The page does not own a{' '}
                <code className='font-mono text-[#e6db74]'>loading</code> flag. It
                enters <code className='font-mono text-[#e6db74]'>signingIn</code>{' '}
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
                <input
                  id='auth-email'
                  type='email'
                  value={input}
                  onChange={event => setInput(event.target.value)}
                  disabled={!canLogin}
                  className='mt-2 w-full rounded-xl border border-[#3b2e55] bg-[#130f1e] px-4 py-3 font-mono text-sm text-[#f0ecfa] transition outline-none focus:border-[#ae81ff]/70 focus:ring-2 focus:ring-[#ae81ff]/20 disabled:opacity-50'
                  placeholder='you@example.dev'
                />
                <button
                  type='submit'
                  disabled={!canLogin || input.trim() === ''}
                  className='mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#ae81ff] py-3 font-sans text-sm font-bold text-[#0b0912] transition hover:bg-[#c2a0ff] disabled:cursor-not-allowed disabled:opacity-40'
                >
                  <KeyRound className='h-4 w-4' /> Start login
                </button>
              </form>
            </div>

            <div className='rounded-3xl border border-[#3b2e55] bg-[#120e1d] p-5 shadow-2xl shadow-black/50 sm:p-7'>
              <div className='flex items-center justify-between border-b border-[#2c2240] pb-3'>
                <span className='text-2xs inline-flex items-center gap-2 font-mono tracking-widest text-[#8b83a3] uppercase'>
                  <Terminal className='h-4 w-4' /> auth.session
                </span>
                <span
                  className={`text-2xs rounded-full border px-2.5 py-0.5 font-mono ${
                    state === 'signedIn'
                      ? 'border-[#a6e22e]/40 bg-[#a6e22e]/10 text-[#a6e22e]'
                      : state === 'error'
                        ? 'border-[#ff7b9c]/40 bg-[#ff7b9c]/10 text-[#ff7b9c]'
                        : 'border-[#3b2e55] text-[#b9a8e6]'
                  }`}
                >
                  {state}
                </span>
              </div>

              <div className='mt-4 min-h-40 rounded-xl border border-[#2c2240] bg-[#0b0912] p-4 font-mono text-xs leading-relaxed'>
                <p className='text-[#6d6385]'>$ session --email {email || '∅'}</p>
                <p className='mt-3 text-[#c9c0e0]'>{message}</p>
                {state === 'signedIn' ? (
                  <p className='mt-3 text-[#a6e22e]'>
                    token: 4f1c…9a2e · expires in 3600s
                  </p>
                ) : null}
                {state === 'error' ? (
                  <p className='mt-3 text-[#ff7b9c]'>attempt {attempts}/3</p>
                ) : null}
              </div>

              <div className='mt-4 grid grid-cols-2 gap-2'>
                <button
                  type='button'
                  disabled={state !== 'signingIn'}
                  onClick={() => service.send('SUCCESS')}
                  className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#a6e22e]/40 bg-[#a6e22e]/10 py-2.5 font-mono text-xs text-[#a6e22e] transition hover:bg-[#a6e22e]/20 disabled:cursor-not-allowed disabled:opacity-30'
                >
                  <CheckCircle2 className='h-4 w-4' /> SUCCESS
                </button>
                <button
                  type='button'
                  disabled={state !== 'signingIn'}
                  onClick={() => service.send('FAILURE')}
                  className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#ff7b9c]/40 bg-[#ff7b9c]/10 py-2.5 font-mono text-xs text-[#ff7b9c] transition hover:bg-[#ff7b9c]/20 disabled:cursor-not-allowed disabled:opacity-30'
                >
                  <XCircle className='h-4 w-4' /> FAILURE
                </button>
                <button
                  type='button'
                  disabled={!canRetry}
                  onClick={() => service.send('RETRY')}
                  className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#3b2e55] py-2.5 font-mono text-xs text-[#b9a8e6] transition hover:bg-[#1a1428] disabled:cursor-not-allowed disabled:opacity-30'
                >
                  <RotateCcw className='h-4 w-4' /> RETRY
                </button>
                <button
                  type='button'
                  onClick={() =>
                    service.send(state === 'signedIn' ? 'LOGOUT' : 'CANCEL')
                  }
                  className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#3b2e55] py-2.5 font-mono text-xs text-[#b9a8e6] transition hover:bg-[#1a1428]'
                >
                  <LogOut className='h-4 w-4' />
                  {state === 'signedIn' ? 'LOGOUT' : 'CANCEL'}
                </button>
              </div>

              <div className='mt-4 flex items-start gap-2 rounded-xl border border-[#3b2e55] bg-[#171225] p-3'>
                <ShieldAlert className='mt-0.5 h-4 w-4 shrink-0 text-[#e6db74]' />
                <p className='font-sans text-xs leading-relaxed text-[#a39ab8]'>
                  Nobody is talking to a server here. The{' '}
                  <code className='font-mono text-[#e6db74]'>SUCCESS</code> and{' '}
                  <code className='font-mono text-[#e6db74]'>FAILURE</code> buttons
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
