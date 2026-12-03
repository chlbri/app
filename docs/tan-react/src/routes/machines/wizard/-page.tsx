import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardCheck,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import { useStartMachine } from '#/ui/helpers';
import type { FC } from '#types';

import type { WizardService } from './-service';

/**
 * Props for the {@linkcode WizardPage} component.
 *
 * @property service - Interpreter of type {@linkcode WizardService} that drives the form.
 */
type Props = { service: WizardService };

/**
 * Steps displayed in the progress rail, in the order the machine walks them.
 */
const STEPS = [
  { key: 'step1', label: 'Identity' },
  { key: 'step2', label: 'Contact' },
  { key: 'step3', label: 'Role' },
  { key: 'review', label: 'Review' },
] as const;

/**
 * Renders the wizard example page: a step progress rail, identity, contact and
 * role inputs, a review summary and back, next, submit and reset controls.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode WizardService} provided by the route.
 *
 * @returns The interactive multi-step form page.
 */
export const WizardPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);

  return (
    <>
      <div className='relative overflow-hidden bg-[#141a1f] text-[#edf3f7]'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 opacity-25'
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(102,217,239,0.35) 1px, transparent 0)',
            backgroundSize: '26px 26px',
          }}
        />
        <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Link
              to='/machines'
              className='hover:text-mono-cyan inline-flex items-center gap-2 font-mono text-xs text-[#8097a3] transition-colors'
            >
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
            </Link>
            <span className='text-2xs rounded-full border border-[#2b3a43] bg-[#182229] px-3 py-1 font-mono tracking-widest text-[#a9c0ca] uppercase'>
              step is a state · NEXT is guarded
            </span>
          </div>

          <header className='mt-10 max-w-3xl'>
            <p className='text-mono-cyan font-mono text-xs tracking-[0.3em] uppercase'>
              // profile onboarding
            </p>
            <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
              A form that
              <br />
              <span className='text-mono-cyan'>cannot skip</span> ahead.
            </h1>
            <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#a9c0ca]'>
              Each step is a state, each validator is a guard. The machine refuses
              NEXT until the active step is valid — the disabled button is only a
              hint.
            </p>
          </header>

          <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr]'>
            <div className='rounded-2xl border border-[#2b3a43] bg-[#182229] p-5'>
              <p className='text-2xs font-mono tracking-widest text-[#8097a3] uppercase'>
                progress
              </p>
              <Wrapper
                selector={({ value }) => {
                  const state = String(value);
                  return {
                    index:
                      state === 'submitted'
                        ? 4
                        : STEPS.findIndex(step => step.key === state),
                    submitted: state === 'submitted',
                  };
                }}
              >
                {({ index, submitted }) => (
                  <div className='mt-4 space-y-2'>
                    {STEPS.map((step, stepIndex) => {
                      const done = index > stepIndex || submitted;
                      const active = index === stepIndex;
                      return (
                        <div
                          key={step.key}
                          className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                            active
                              ? 'border-mono-cyan/50 bg-mono-cyan/10'
                              : 'border-[#2b3a43] bg-[#141a1f]'
                          }`}
                        >
                          <span
                            className={`text-2xs flex h-6 w-6 items-center justify-center rounded-full border font-mono ${
                              done
                                ? 'border-mono-green bg-mono-green text-[#141a1f]'
                                : active
                                  ? 'border-mono-cyan text-mono-cyan'
                                  : 'border-[#55707d] text-[#8097a3]'
                            }`}
                          >
                            {done ? (
                              <Check className='h-3.5 w-3.5' />
                            ) : (
                              stepIndex + 1
                            )}
                          </span>
                          <span
                            className={
                              active
                                ? 'font-sans text-sm font-semibold text-[#edf3f7]'
                                : 'font-sans text-sm text-[#a9c0ca]'
                            }
                          >
                            {step.label}
                          </span>
                          {active ? (
                            <span className='text-3xs text-mono-cyan ml-auto font-mono'>
                              current
                            </span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                )}
              </Wrapper>

              <div className='mt-5 rounded-xl border border-[#2b3a43] bg-[#141a1f] p-4'>
                <div className='text-2xs flex items-center gap-2 font-mono text-[#8097a3] uppercase'>
                  <ShieldCheck className='text-mono-green h-4 w-4' /> guards
                </div>
                <Wrapper
                  selector={({ context }) => ({
                    name: context.name,
                    email: context.email,
                    role: context.role,
                  })}
                >
                  {({ name, email, role }) => (
                    <ul className='text-2xs mt-2 space-y-1.5 font-mono'>
                      {[
                        ['nameValid', name.trim().length >= 2],
                        ['emailValid', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)],
                        ['roleValid', role !== ''],
                      ].map(([label, valid]) => (
                        <li
                          key={label as string}
                          className='flex items-center justify-between'
                        >
                          <span className='text-[#a9c0ca]'>{label as string}</span>
                          <span
                            className={valid ? 'text-mono-green' : 'text-mono-red'}
                          >
                            {valid ? 'pass' : 'block'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Wrapper>
              </div>
            </div>

            <div
              style={{ colorScheme: 'light' }}
              className='rounded-2xl bg-[#fbf8f1] p-6 text-[#1f2a30] shadow-2xl shadow-black/40 sm:p-8'
            >
              <div className='flex items-center justify-between border-b border-[#857e6c] pb-4'>
                <div>
                  <p className='text-2xs font-mono tracking-[0.25em] text-[#6b6f68] uppercase'>
                    onboarding.md
                  </p>
                  <h2 className='mt-1 font-sans text-2xl font-bold tracking-tight'>
                    Tell us about you
                  </h2>
                </div>
                <ClipboardCheck className='h-6 w-6 text-[#3f7a54]' />
              </div>

              <Wrapper selector={s => String(s.value) === 'submitted'}>
                {submitted =>
                  submitted ? (
                    <div className='py-12 text-center'>
                      <Sparkles className='mx-auto h-10 w-10 text-[#c98b58]' />
                      <p className='mt-4 font-sans text-2xl font-bold'>
                        Profile submitted
                      </p>
                      <Wrapper selector={s => s.context.submittedAt}>
                        {submittedAt => (
                          <p className='mt-1 font-mono text-xs text-[#6b6f68]'>
                            {submittedAt}
                          </p>
                        )}
                      </Wrapper>
                      <p className='mx-auto mt-3 max-w-sm font-sans text-sm leading-relaxed text-[#5d675f]'>
                        The machine reached its terminal state. A reset returns to
                        step one and clears every context field through assign.
                      </p>
                      <button
                        type='button'
                        onClick={() => service.send('RESET')}
                        className='mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#1f2a30] px-4 py-2.5 font-mono text-xs text-[#fbf8f1] transition hover:bg-[#34444d]'
                      >
                        <RotateCcw className='h-4 w-4' /> START OVER
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className='mt-5 space-y-4'>
                        <Wrapper
                          selector={({ value, context }) => ({
                            visible: String(value) === 'step1',
                            name: context.name,
                          })}
                        >
                          {({ visible, name }) =>
                            visible ? (
                              <label className='block'>
                                <span className='text-2xs font-mono tracking-widest text-[#6b6f68] uppercase'>
                                  your name
                                </span>
                                <input
                                  name='name'
                                  autoComplete='given-name'
                                  value={name}
                                  onChange={event =>
                                    service.send({
                                      type: 'SET_NAME',
                                      payload: event.target.value,
                                    })
                                  }
                                  autoFocus
                                  className='mt-1 w-full rounded-lg border border-[#857e6c] bg-white px-3 py-2.5 font-sans text-sm focus:border-[#3f7a54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f7a54]'
                                  placeholder='Bri'
                                />
                                <span className='text-3xs mt-1 block font-mono text-[#6f6b60]'>
                                  at least two characters
                                </span>
                              </label>
                            ) : null
                          }
                        </Wrapper>

                        <Wrapper
                          selector={({ value, context }) => ({
                            visible: String(value) === 'step2',
                            email: context.email,
                          })}
                        >
                          {({ visible, email }) =>
                            visible ? (
                              <label className='block'>
                                <span className='text-2xs font-mono tracking-widest text-[#6b6f68] uppercase'>
                                  email
                                </span>
                                <input
                                  name='email'
                                  type='email'
                                  inputMode='email'
                                  autoComplete='email'
                                  value={email}
                                  onChange={event =>
                                    service.send({
                                      type: 'SET_EMAIL',
                                      payload: event.target.value,
                                    })
                                  }
                                  autoFocus
                                  className='mt-1 w-full rounded-lg border border-[#857e6c] bg-white px-3 py-2.5 font-sans text-sm focus:border-[#3f7a54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f7a54]'
                                  placeholder='bri@beme.dev'
                                />
                                <span className='text-3xs mt-1 block font-mono text-[#6f6b60]'>
                                  a valid email address
                                </span>
                              </label>
                            ) : null
                          }
                        </Wrapper>

                        <Wrapper
                          selector={({ value, context }) => ({
                            visible: String(value) === 'step3',
                            role: context.role,
                          })}
                        >
                          {({ visible, role }) =>
                            visible ? (
                              <div>
                                <span className='text-2xs font-mono tracking-widest text-[#6b6f68] uppercase'>
                                  role
                                </span>
                                <div className='mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3'>
                                  {['Architect', 'Developer', 'Curious'].map(
                                    option => (
                                      <button
                                        key={option}
                                        type='button'
                                        onClick={() =>
                                          service.send({
                                            type: 'SET_ROLE',
                                            payload: option,
                                          })
                                        }
                                        className={`cursor-pointer rounded-lg border px-3 py-3 font-sans text-sm transition ${
                                          role === option
                                            ? 'border-[#3f7a54] bg-[#e4efe6] font-semibold text-[#1f2a30]'
                                            : 'border-[#857e6c] bg-white text-[#5d675f] hover:border-[#b9b3a3]'
                                        }`}
                                      >
                                        {option}
                                      </button>
                                    ),
                                  )}
                                </div>
                              </div>
                            ) : null
                          }
                        </Wrapper>

                        <Wrapper
                          selector={({ value, context }) => ({
                            review: String(value) === 'review',
                            name: context.name,
                            email: context.email,
                            role: context.role,
                            message: context.message,
                          })}
                        >
                          {({ review, name, email, role, message }) =>
                            review ? (
                              <dl className='space-y-3 text-sm'>
                                <div className='flex justify-between border-b border-[#e5e0d3] pb-2'>
                                  <dt className='text-2xs font-mono text-[#6b6f68] uppercase'>
                                    name
                                  </dt>
                                  <dd className='font-medium'>{name || '—'}</dd>
                                </div>
                                <div className='flex justify-between border-b border-[#e5e0d3] pb-2'>
                                  <dt className='text-2xs font-mono text-[#6b6f68] uppercase'>
                                    email
                                  </dt>
                                  <dd className='font-medium'>{email || '—'}</dd>
                                </div>
                                <div className='flex justify-between border-b border-[#e5e0d3] pb-2'>
                                  <dt className='text-2xs font-mono text-[#6b6f68] uppercase'>
                                    role
                                  </dt>
                                  <dd className='font-medium'>{role || '—'}</dd>
                                </div>
                                <p className='pt-1 font-sans text-xs leading-relaxed text-[#5d675f]'>
                                  {message}
                                </p>
                              </dl>
                            ) : null
                          }
                        </Wrapper>
                      </div>

                      <div className='mt-6 flex gap-2'>
                        <Wrapper selector={s => String(s.value) === 'step1'}>
                          {isStep1 => (
                            <button
                              type='button'
                              onClick={() => service.send('BACK')}
                              disabled={isStep1}
                              className='cursor-pointer rounded-lg border border-[#857e6c] px-4 py-2.5 font-mono text-xs text-[#5d675f] transition hover:bg-[#eee9dd] disabled:cursor-not-allowed disabled:opacity-30'
                            >
                              BACK
                            </button>
                          )}
                        </Wrapper>
                        <Wrapper selector={s => String(s.value) === 'review'}>
                          {review =>
                            review ? (
                              <button
                                type='button'
                                onClick={() => service.send('SUBMIT')}
                                className='inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#3f7a54] px-4 py-2.5 font-mono text-xs font-bold text-white transition hover:bg-[#4d9165]'
                              >
                                SUBMIT <Check className='h-4 w-4' />
                              </button>
                            ) : (
                              <button
                                type='button'
                                onClick={() => service.send('NEXT')}
                                className='inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1f2a30] px-4 py-2.5 font-mono text-xs font-bold text-[#fbf8f1] transition hover:bg-[#34444d]'
                              >
                                NEXT <ArrowRight className='h-4 w-4' />
                              </button>
                            )
                          }
                        </Wrapper>
                      </div>
                      <button
                        type='button'
                        onClick={() => service.send('RESET')}
                        className='text-2xs mt-2 inline-flex cursor-pointer items-center gap-2 font-mono text-[#6f6b60] hover:text-[#5d675f]'
                      >
                        <RotateCcw className='h-3 w-3' /> reset form
                      </button>
                    </>
                  )
                }
              </Wrapper>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
