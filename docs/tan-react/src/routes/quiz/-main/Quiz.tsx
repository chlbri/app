import { Link } from '@tanstack/react-router';
import type { SubmitEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import { cn } from '#/ui/cn';

import { translate } from '../-i18n/quiz.i18n';
import { Doc, Progress, Stage } from './components';
import {
  BUTTON_GHOST,
  BUTTON_ICON,
  BUTTON_PRIMARY,
  BUTTON_SECONDARY,
  BUTTON_WIDE,
  FOCUS_RING,
  INLINE_LINK,
  SESSION_SIZE,
} from './constants';
import { currentTier, scrollPageTop } from './helpers';
import { useQuiz } from './hooks';
import { Inline } from './Inline';

export function Quiz() {
  const {
    challenge,
    Locale,
    service,
    hooks,
    questionTitleRef,
    feedbackRef,
    resultTitleRef,
    optionsRef,
    focusQuestion,
    startQuiz,
  } = useQuiz();

  return (
    <>
      <Doc />
      <Locale>
        {locale => {
          const tiers = translate('tiers').to(locale);

          return (
            <div className='text-mono-fg px-4 py-8 sm:px-8'>
              <div className='mx-auto max-w-4xl'>
                <>
                  <h1 className='sr-only'>{translate('meta.title').to(locale)}</h1>

                  <noscript>
                    <p className='border-mono-red/45 bg-mono-red/8 text-mono-red mb-6 rounded-[0.8rem] border px-4 py-[0.85rem]'>
                      {translate('noscript.lead').to(locale)}
                      <a href='https://bemedev-app-docs.vercel.app'>
                        bemedev-app-docs.vercel.app
                      </a>
                      {translate('noscript.tail').to(locale)}
                    </p>
                  </noscript>
                </>

                <Stage>
                  {stage =>
                    stage === 'idle' ? (
                      <section
                        className='animate-quiz-rise motion-reduce:animate-none'
                        aria-labelledby='intro-title'
                      >
                        <p className='text-mono-orange-light mb-[0.65rem] font-mono text-[0.72rem] font-semibold tracking-[0.18em] uppercase'>
                          {translate('intro.kicker').to(locale)}
                        </p>
                        <h2
                          id='intro-title'
                          className='mb-4 text-[clamp(2.6rem,10vw,4.75rem)] leading-[0.95] font-extrabold tracking-tighter text-balance'
                        >
                          {translate('intro.titleLead').to(locale)}
                          <span className='text-mono-orange-light [text-shadow:0_0_42px_rgb(255_184_108/0.28)]'>
                            {translate('intro.titleAccent').to(locale)}
                          </span>
                        </h2>
                        <p className='text-mono-dim max-w-152 text-[clamp(1.05rem,2.6vw,1.2rem)] text-pretty'>
                          {translate('intro.descriptionLead').to(locale)}
                          <strong>
                            {translate('intro.descriptionStates').to(locale)}
                          </strong>
                          {translate('intro.descriptionTail').to(locale)}
                        </p>
                        {challenge !== undefined ? (
                          <p className='border-mono-cyan/35 bg-mono-cyan/8 text-mono-cyan mt-5 flex items-center gap-2.5 rounded-[0.9rem] border px-4 py-[0.8rem] font-semibold text-pretty'>
                            {translate('intro.challenge', {
                              score: challenge,
                              total: SESSION_SIZE,
                            }).to(locale)}
                          </p>
                        ) : null}
                        <div className='border-mono-line my-[clamp(1.5rem,4vw,2.25rem)] overflow-hidden rounded-[1.25rem] border bg-[linear-gradient(180deg,rgb(62_61_50/0.55),rgb(46_47_40/0.6))] p-3'>
                          <svg
                            className='block h-auto w-full'
                            viewBox='0 0 640 200'
                            role='img'
                            aria-labelledby='quiz-flow-title'
                          >
                            <title id='quiz-flow-title'>
                              {translate('diagram.aria').to(locale)}
                            </title>
                            <defs>
                              <marker
                                id='quiz-arrow'
                                viewBox='0 0 10 10'
                                refX='9'
                                refY='5'
                                markerWidth='6'
                                markerHeight='6'
                                orient='auto-start-reverse'
                              >
                                <path d='M 0 0 L 10 5 L 0 10 z' fill='#a09c88' />
                              </marker>
                            </defs>

                            <path
                              className='animate-quiz-dash stroke-mono-comment fill-none stroke-[1.6] [stroke-dasharray:4_6] motion-reduce:animate-none'
                              d='M130 102 H206'
                              markerEnd='url(#quiz-arrow)'
                            />
                            <path
                              className='animate-quiz-dash stroke-mono-comment fill-none stroke-[1.6] [stroke-dasharray:4_6] motion-reduce:animate-none'
                              d='M340 94 C378 94 390 52 426 52'
                              markerEnd='url(#quiz-arrow)'
                            />
                            <path
                              className='animate-quiz-dash stroke-mono-comment fill-none stroke-[1.6] [stroke-dasharray:4_6] motion-reduce:animate-none'
                              d='M340 110 C378 110 390 152 426 152'
                              markerEnd='url(#quiz-arrow)'
                            />

                            <text
                              className='fill-mono-comment font-mono text-[10px] font-semibold tracking-[0.12em]'
                              x='168'
                              y='93'
                              textAnchor='middle'
                            >
                              FETCH
                            </text>
                            <text
                              className='fill-mono-comment font-mono text-[10px] font-semibold tracking-[0.12em]'
                              x='392'
                              y='44'
                              textAnchor='middle'
                            >
                              RESOLVE
                            </text>
                            <text
                              className='fill-mono-comment font-mono text-[10px] font-semibold tracking-[0.12em]'
                              x='392'
                              y='182'
                              textAnchor='middle'
                            >
                              FAIL
                            </text>

                            <g>
                              <rect
                                className='fill-mono-panel stroke-mono-line stroke-[1.5]'
                                x='20'
                                y='80'
                                width='110'
                                height='44'
                                rx='12'
                              />
                              <text
                                className='fill-mono-fg font-mono text-[13px] font-semibold'
                                x='75'
                                y='107'
                                textAnchor='middle'
                              >
                                idle
                              </text>
                            </g>
                            <g>
                              <rect
                                className='fill-[rgb(253_151_31/0.12)] stroke-[rgb(253_151_31/0.6)] stroke-[1.5]'
                                x='210'
                                y='80'
                                width='130'
                                height='44'
                                rx='12'
                              />
                              <text
                                className='fill-mono-fg font-mono text-[13px] font-semibold'
                                x='275'
                                y='107'
                                textAnchor='middle'
                              >
                                loading
                              </text>
                            </g>
                            <g>
                              <rect
                                className='fill-[rgb(166_226_46/0.1)] stroke-[rgb(166_226_46/0.55)] stroke-[1.5]'
                                x='430'
                                y='30'
                                width='130'
                                height='44'
                                rx='12'
                              />
                              <text
                                className='fill-mono-fg font-mono text-[13px] font-semibold'
                                x='495'
                                y='57'
                                textAnchor='middle'
                              >
                                success
                              </text>
                            </g>
                            <g>
                              <rect
                                className='fill-[rgb(255_123_156/0.1)] stroke-[rgb(255_123_156/0.55)] stroke-[1.5]'
                                x='430'
                                y='130'
                                width='130'
                                height='44'
                                rx='12'
                              />
                              <text
                                className='fill-mono-fg font-mono text-[13px] font-semibold'
                                x='495'
                                y='157'
                                textAnchor='middle'
                              >
                                error
                              </text>
                            </g>
                          </svg>

                          <p className='text-mono-comment mt-3 px-2 text-[0.82rem] text-pretty'>
                            {translate('diagram.captionLead').to(locale)}
                            <Link to='/machines' className={INLINE_LINK}>
                              {translate('diagram.gallery').to(locale)}
                            </Link>
                            {translate('diagram.captionTail').to(locale)}
                          </p>
                        </div>
                        <button
                          type='button'
                          className={BUTTON_WIDE}
                          onClick={() => startQuiz(locale)}
                        >
                          <span>
                            {challenge !== undefined
                              ? translate('intro.accept').to(locale)
                              : translate('intro.start').to(locale)}
                          </span>

                          <svg
                            className={BUTTON_ICON}
                            viewBox='0 0 24 24'
                            fill='none'
                            stroke='currentColor'
                            strokeWidth='2'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            aria-hidden='true'
                          >
                            <path d='M5 12h14' />
                            <path d='m13 6 6 6-6 6' />
                          </svg>
                        </button>

                        <p className='text-mono-comment mt-[0.9rem] text-[0.8rem]'>
                          {translate('intro.noTracking').to(locale)}
                        </p>

                        <p className='text-mono-comment mt-[1.6rem] text-[0.86rem] text-pretty'>
                          {translate('intro.builtLead').to(locale)}
                          <a
                            className={FOCUS_RING}
                            href='https://github.com/chlbri/app'
                          >
                            {translate('intro.appName').to(locale)}
                          </a>

                          {translate('intro.builtMiddle').to(locale)}

                          <Link to='/docs' className={INLINE_LINK}>
                            {translate('intro.handbook').to(locale)}
                          </Link>

                          {translate('intro.builtTail').to(locale)}
                        </p>
                      </section>
                    ) : (
                      <>
                        {stage !== 'done' ? (
                          <hooks.Wrapper
                            selector={state => ({
                              currentSession: state.context.currentSession,
                              index: state.context.index,
                              total: state.context.total,
                            })}
                            hook={() => useState('')}
                          >
                            {(
                              { currentSession, index, total },
                              [formError, setFormError],
                            ) => {
                              if (!currentSession) return null;

                              const locked = currentSession.revealed;
                              const choice = currentSession.choice;

                              function choose(optionIndex: number) {
                                if (locked) return;

                                service.send({
                                  type: 'SELECT',
                                  payload: optionIndex,
                                });
                                setFormError('');
                              }

                              function lockAnswer() {
                                if (locked) return;

                                if (choice < 0) {
                                  setFormError(translate('errors.pick').to(locale));

                                  return optionsRef.current
                                    ?.querySelector<HTMLInputElement>('input')
                                    ?.focus();
                                }

                                setFormError('');
                                service.send('REVEAL');

                                requestAnimationFrame(() =>
                                  feedbackRef.current?.focus({
                                    preventScroll: true,
                                  }),
                                );
                              }

                              function next() {
                                if (!locked) return lockAnswer();
                                service.send('NEXT');
                                if (index < total - 1)
                                  requestAnimationFrame(focusQuestion);
                              }

                              function previous() {
                                if (index === 0) return;
                                service.send('PREVIOUS');
                                requestAnimationFrame(focusQuestion);
                              }

                              function handleSubmit(
                                event: SubmitEvent<HTMLFormElement>,
                              ) {
                                event.preventDefault();
                                if (locked) next();
                                else lockAnswer();
                              }

                              return (
                                <section
                                  className='animate-quiz-rise motion-reduce:animate-none'
                                  aria-labelledby='question-title'
                                >
                                  <Progress />

                                  <form
                                    className='border-mono-line mt-[clamp(1.25rem,4vw,2rem)] rounded-[1.25rem] border bg-[linear-gradient(180deg,rgb(46_47_40/0.92),rgb(39_40_34/0.92))] p-[clamp(1.1rem,4vw,1.75rem)] shadow-[0_20px_50px_rgb(0_0_0/0.25)]'
                                    noValidate
                                    onSubmit={handleSubmit}
                                  >
                                    <fieldset
                                      className='m-0 min-w-0 border-0 p-0'
                                      disabled={locked}
                                    >
                                      <legend className='sr-only'>
                                        {translate('question.legend').to(locale)}
                                      </legend>

                                      <h2
                                        id='question-title'
                                        className='mt-[0.15rem] mb-[1.35rem] text-[clamp(1.25rem,4.5vw,1.6rem)] leading-[1.35] font-bold tracking-[-0.02em] text-pretty'
                                        ref={questionTitleRef}
                                        tabIndex={-1}
                                      >
                                        <Inline text={currentSession.prompt} />
                                      </h2>

                                      <div className='grid gap-2.5' ref={optionsRef}>
                                        {currentSession.options.map(
                                          (option, optionIndex) => {
                                            const selected = choice === optionIndex;
                                            const correct =
                                              locked &&
                                              optionIndex === currentSession.correct;
                                            const wrong =
                                              locked &&
                                              selected &&
                                              optionIndex !== currentSession.correct;

                                            return (
                                              <label
                                                key={`${currentSession.id}-${optionIndex}`}
                                                className={cn(
                                                  'relative flex min-h-13 items-start gap-[0.8rem] rounded-[0.9rem] border bg-[rgb(39_40_34/0.45)] px-4 py-[0.85rem] transition-[border-color,background-color] duration-150 has-focus-visible:outline-[3px] has-focus-visible:outline-offset-[3px] has-focus-visible:outline-mono-cyan motion-reduce:transition-none',
                                                  'border-mono-line',
                                                  !locked &&
                                                    'cursor-pointer hover:border-[#6a695b] hover:bg-[rgb(62_61_50/0.45)]',
                                                  locked && 'cursor-default',
                                                  !locked &&
                                                    selected &&
                                                    'border-mono-orange-light bg-mono-orange-light/8',
                                                  correct &&
                                                    'border-mono-green bg-mono-green/10',
                                                  wrong &&
                                                    'border-mono-red bg-mono-red/10',
                                                )}
                                              >
                                                <input
                                                  type='radio'
                                                  name='answer'
                                                  value={optionIndex}
                                                  checked={selected}
                                                  onChange={() =>
                                                    choose(optionIndex)
                                                  }
                                                  disabled={locked}
                                                  required={optionIndex === 0}
                                                  className='sr-only'
                                                />
                                                <span
                                                  className={cn(
                                                    'grid h-[1.35rem] w-[1.35rem] shrink-0 place-items-center self-start rounded-full border-2 border-[#7d7b6c] transition-[border-color,background-color] motion-reduce:transition-none',
                                                    selected &&
                                                      'border-mono-orange-light',
                                                    correct &&
                                                      'border-mono-green bg-mono-green',
                                                    wrong &&
                                                      'border-mono-red bg-mono-red',
                                                  )}
                                                  aria-hidden='true'
                                                >
                                                  <span
                                                    className={cn(
                                                      'h-[0.55rem] w-[0.55rem] rounded-full transition-[transform,background-color] motion-reduce:transition-none',
                                                      selected || correct || wrong
                                                        ? 'scale-100'
                                                        : 'scale-[0.4]',
                                                      selected &&
                                                        'bg-mono-orange-light',
                                                      (correct || wrong) &&
                                                        'bg-mono-bg',
                                                    )}
                                                  />
                                                </span>

                                                <span className='min-w-0 flex-1 wrap-anywhere'>
                                                  <Inline text={option} />
                                                </span>

                                                {correct ? (
                                                  <span className='text-mono-green ml-auto shrink-0 self-start rounded-[0.35rem] border border-current px-[0.45rem] py-[0.22rem] font-mono text-[0.62rem] font-bold tracking-[0.08em] whitespace-nowrap uppercase'>
                                                    {translate(
                                                      'question.correct',
                                                    ).to(locale)}
                                                  </span>
                                                ) : null}
                                                {wrong ? (
                                                  <span className='text-mono-red ml-auto shrink-0 self-start rounded-[0.35rem] border border-current px-[0.45rem] py-[0.22rem] font-mono text-[0.62rem] font-bold tracking-[0.08em] whitespace-nowrap uppercase'>
                                                    {translate(
                                                      'question.yourAnswer',
                                                    ).to(locale)}
                                                  </span>
                                                ) : null}
                                              </label>
                                            );
                                          },
                                        )}
                                      </div>
                                    </fieldset>

                                    {formError ? (
                                      <p
                                        className='text-mono-red mt-[0.8rem] text-[0.9rem] font-semibold'
                                        role='alert'
                                      >
                                        {formError}
                                      </p>
                                    ) : null}

                                    {locked ? (
                                      <div
                                        className={cn(
                                          'mt-[1.1rem] rounded-[0.9rem] border p-4 focus:outline-none',
                                          choice === currentSession.correct
                                            ? 'border-mono-green/45 bg-mono-green/[0.07]'
                                            : 'border-mono-red/45 bg-mono-red/[0.07]',
                                        )}
                                        ref={feedbackRef}
                                        tabIndex={-1}
                                        aria-live='polite'
                                      >
                                        <p
                                          className={cn(
                                            'mb-1.5 font-mono text-[0.76rem] font-bold tracking-[0.12em] uppercase',
                                            choice === currentSession.correct
                                              ? 'text-mono-green'
                                              : 'text-mono-red',
                                          )}
                                        >
                                          {choice === currentSession.correct
                                            ? translate(
                                                'question.feedbackCorrect',
                                              ).to(locale)
                                            : translate('question.feedbackWrong').to(
                                                locale,
                                              )}
                                        </p>

                                        <p className='text-mono-dim m-0 text-[0.95rem] text-pretty'>
                                          <Inline text={currentSession.whyAnswer} />
                                        </p>
                                      </div>
                                    ) : null}

                                    <div className='mt-5 flex items-center gap-3'>
                                      {index > 0 ? (
                                        <button
                                          type='button'
                                          className={BUTTON_GHOST}
                                          onClick={previous}
                                        >
                                          {translate('question.back').to(locale)}
                                        </button>
                                      ) : null}

                                      <button
                                        type='submit'
                                        className={cn(BUTTON_PRIMARY, 'flex-1')}
                                      >
                                        {locked
                                          ? index === total - 1
                                            ? translate('question.seeScore').to(
                                                locale,
                                              )
                                            : translate('question.next').to(locale)
                                          : translate('question.lock').to(locale)}
                                      </button>
                                    </div>
                                  </form>
                                </section>
                              );
                            }}
                          </hooks.Wrapper>
                        ) : null}

                        {stage === 'done' ? (
                          <hooks.Wrapper
                            selector={state => ({
                              score: state.context.score,
                              total: state.context.total,
                            })}
                            hook={() => {
                              const [copyStatus, setCopyStatus] = useState('');
                              const statusTimer = useRef<number | undefined>(
                                undefined,
                              );

                              useEffect(() => {
                                requestAnimationFrame(() => {
                                  resultTitleRef.current?.focus({
                                    preventScroll: true,
                                  });
                                  scrollPageTop();
                                });
                              }, []);

                              useEffect(
                                () => () => window.clearTimeout(statusTimer.current),
                                [],
                              );

                              return { copyStatus, setCopyStatus, statusTimer };
                            }}
                          >
                            {(
                              { score, total },
                              { copyStatus, setCopyStatus, statusTimer },
                            ) => {
                              const tier = currentTier(score);
                              const tierCopy = tiers[tier.id];
                              const tierName = tierCopy.name;

                              function challengeUrl() {
                                if (typeof window === 'undefined') return '';

                                const url = new URL(window.location.href);
                                url.hash = '';
                                url.searchParams.set('challenge', String(score));
                                return url.toString();
                              }

                              function shareText() {
                                return [
                                  translate('share.headline', {
                                    score,
                                    total,
                                    tier: tierName,
                                  }).to(locale),
                                  '',
                                  translate('share.challenge', { total }).to(locale),
                                  challengeUrl(),
                                  '',
                                  translate('share.tagline').to(locale),
                                ].join('\n');
                              }

                              function setStatus(message: string) {
                                setCopyStatus(message);
                                window.clearTimeout(statusTimer.current);
                                statusTimer.current = window.setTimeout(
                                  () => setCopyStatus(''),
                                  3500,
                                );
                              }

                              async function copyResult() {
                                const text = shareText();

                                try {
                                  await navigator.clipboard.writeText(text);
                                  setStatus(translate('status.copied').to(locale));
                                } catch {
                                  setStatus(
                                    translate('status.copyFailed').to(locale),
                                  );
                                }
                              }

                              async function shareResult() {
                                const text = shareText();

                                if (navigator.share) {
                                  try {
                                    await navigator.share({
                                      title: translate('meta.title').to(locale),
                                      text,
                                    });
                                    return;
                                  } catch (error) {
                                    if (
                                      error instanceof Error &&
                                      error.name === 'AbortError'
                                    )
                                      return;
                                  }
                                }

                                window.open(
                                  `https://wa.me/?text=${encodeURIComponent(text)}`,
                                  '_blank',
                                  'noopener',
                                );
                              }

                              function resetQuiz() {
                                setCopyStatus('');
                                service.send('RESET');

                                requestAnimationFrame(focusQuestion);
                              }

                              return (
                                <section
                                  className='animate-quiz-rise motion-reduce:animate-none'
                                  aria-labelledby='result-title'
                                >
                                  <p className='text-mono-orange-light mb-[0.65rem] font-mono text-[0.72rem] font-semibold tracking-[0.18em] uppercase'>
                                    {translate('result.kicker').to(locale)}
                                  </p>

                                  <div className='mt-4 flex flex-wrap items-center gap-[clamp(1rem,4vw,1.75rem)]'>
                                    <div
                                      className='before:bg-mono-bg relative grid aspect-square w-[clamp(7rem,26vw,9rem)] shrink-0 place-items-center rounded-full before:absolute before:inset-[0.55rem] before:rounded-full before:content-[""]'
                                      aria-hidden='true'
                                      style={{
                                        background: `conic-gradient(#ffb86c ${(score / total) * 100}%, #3e3d32 0)`,
                                      }}
                                    >
                                      <span className='text-mono-fg relative font-mono text-[clamp(1.35rem,5vw,2rem)] font-bold tracking-[-0.04em]'>
                                        {score}/{total}
                                      </span>
                                    </div>
                                    <div className='min-w-48 flex-1'>
                                      <h2
                                        id='result-title'
                                        className='mb-2 text-[clamp(1.9rem,6vw,2.6rem)] leading-[1.1] tracking-[-0.03em]'
                                        ref={resultTitleRef}
                                        tabIndex={-1}
                                      >
                                        <span className='sr-only'>
                                          {translate('result.srScore', {
                                            score,
                                            total,
                                          }).to(locale)}{' '}
                                        </span>
                                        {tierName}
                                      </h2>

                                      <p className='text-mono-dim max-w-152 text-[clamp(1.05rem,2.6vw,1.2rem)] text-pretty'>
                                        {tierCopy.blurb}
                                      </p>
                                    </div>
                                  </div>

                                  <p className='border-mono-orange-light bg-mono-panel text-mono-dim mt-[1.4rem] rounded-r-[0.8rem] border-l-[3px] px-[1.1rem] py-4 text-pretty'>
                                    <strong>
                                      {translate('result.nextStep').to(locale)}
                                    </strong>

                                    <span>
                                      <Inline text={tierCopy.tip} />
                                    </span>
                                  </p>

                                  <div className='max-xs:grid-cols-1 mt-6 grid grid-cols-2 gap-2.5'>
                                    <button
                                      type='button'
                                      className={cn(
                                        BUTTON_PRIMARY,
                                        'col-span-2 max-xs:col-span-1',
                                      )}
                                      onClick={shareResult}
                                    >
                                      {translate('result.share').to(locale)}
                                      <svg
                                        className={BUTTON_ICON}
                                        viewBox='0 0 24 24'
                                        fill='none'
                                        stroke='currentColor'
                                        strokeWidth='2'
                                        strokeLinecap='round'
                                        strokeLinejoin='round'
                                        aria-hidden='true'
                                      >
                                        <circle cx='18' cy='5' r='3' />
                                        <circle cx='6' cy='12' r='3' />
                                        <circle cx='18' cy='19' r='3' />
                                        <path d='m8.6 10.5 6.8-4' />
                                        <path d='m8.6 13.5 6.8 4' />
                                      </svg>
                                    </button>

                                    <button
                                      type='button'
                                      className={BUTTON_SECONDARY}
                                      onClick={copyResult}
                                    >
                                      {translate('result.copy').to(locale)}
                                    </button>

                                    <button
                                      type='button'
                                      className={BUTTON_GHOST}
                                      onClick={resetQuiz}
                                    >
                                      {translate('result.retry').to(locale)}
                                    </button>
                                  </div>

                                  <p
                                    className='text-mono-cyan mt-[0.55rem] min-h-[1.6rem] text-[0.85rem] font-semibold'
                                    role='status'
                                    aria-live='polite'
                                  >
                                    {copyStatus}
                                  </p>

                                  <p className='text-mono-dim mt-8 text-[0.95rem] text-pretty'>
                                    {translate('links.closingLead').to(locale)}

                                    <Link to='/q-a' className={INLINE_LINK}>
                                      {translate('links.qa').to(locale)}
                                    </Link>

                                    {translate('links.closingMiddle').to(locale)}

                                    <Link to='/' className={INLINE_LINK}>
                                      {translate('links.overview').to(locale)}
                                    </Link>

                                    {translate('links.closingTail').to(locale)}
                                  </p>

                                  <div className='border-mono-line mt-8 border-t pt-6'>
                                    <h3 className='mb-3 text-[1.05rem] font-bold'>
                                      {translate('links.deeper').to(locale)}
                                    </h3>
                                    
                                    <ul
                                      role='list'
                                      className='m-0 grid list-none gap-2 p-0'
                                    >
                                      <li>
                                        <a
                                          className={cn(
                                            'flex min-h-12 items-center justify-between gap-4 rounded-[0.7rem] border border-mono-line bg-mono-panel/50 px-[0.9rem] py-[0.6rem] no-underline transition-colors hover:border-mono-orange-light hover:bg-mono-raise/60',
                                            FOCUS_RING,
                                          )}
                                          href='https://bemedev-app-docs.vercel.app'
                                          target='_blank'
                                          rel='noreferrer'
                                        >
                                          {translate('links.docs').to(locale)}
                                          <span aria-hidden='true'>↗</span>
                                        </a>
                                      </li>
                                      <li>
                                        <a
                                          className={cn(
                                            'flex min-h-12 items-center justify-between gap-4 rounded-[0.7rem] border border-mono-line bg-mono-panel/50 px-[0.9rem] py-[0.6rem] no-underline transition-colors hover:border-mono-orange-light hover:bg-mono-raise/60',
                                            FOCUS_RING,
                                          )}
                                          href='https://github.com/chlbri/app'
                                          target='_blank'
                                          rel='noreferrer'
                                        >
                                          {translate('links.repo').to(locale)}
                                          <span aria-hidden='true'>↗</span>
                                        </a>
                                      </li>
                                      <li>
                                        <a
                                          className={cn(
                                            'flex min-h-12 items-center justify-between gap-4 rounded-[0.7rem] border border-mono-line bg-mono-panel/50 px-[0.9rem] py-[0.6rem] no-underline transition-colors hover:border-mono-orange-light hover:bg-mono-raise/60',
                                            FOCUS_RING,
                                          )}
                                          href='https://www.npmjs.com/package/@bemedev/app'
                                          target='_blank'
                                          rel='noreferrer'
                                        >
                                          {translate('links.install').to(locale)}
                                          <span aria-hidden='true'>↗</span>
                                        </a>
                                      </li>
                                    </ul>
                                  </div>
                                </section>
                              );
                            }}
                          </hooks.Wrapper>
                        ) : null}
                      </>
                    )
                  }
                </Stage>
              </div>
            </div>
          );
        }}
      </Locale>
    </>
  );
}
