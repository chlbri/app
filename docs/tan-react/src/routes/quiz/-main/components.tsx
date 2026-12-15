import type { ReactNode } from 'react';

import { useLocale } from '#/ui/components/locale';

import { translate } from '../-i18n/quiz.i18n';
import { useDocTitle, useQuizService, type useQuiz } from './hooks';

type QuizContext = ReturnType<typeof useQuiz>;

export function Doc() {
  useDocTitle();
  return null;
}

export function Stage({
  children,
}: {
  children: (value: QuizContext['service']['state']['value']) => ReactNode;
}) {
  const { hooks } = useQuizService();
  const StageWrapper = hooks.wrap(s => s.value);
  return <StageWrapper>{children}</StageWrapper>;
}

export function Progress() {
  const { hooks } = useQuizService();
  const { Locale } = useLocale();
  const Wrapper = hooks.wrap.noParams(
    s => ({ index: s.context.index, total: s.context.total }),
    ({ index, total }) => (
      <Locale>
        {locale => (
          <>
            <div className='text-mono-comment mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 font-mono text-[0.76rem] tracking-[0.08em] uppercase'>
              <span id='quiz-progress-label'>
                {translate('progress.label', { current: index + 1, total }).to(
                  locale,
                )}
              </span>
              <span className='text-mono-line'>
                {translate('progress.brand').to(locale)}
              </span>
            </div>
            <progress
              className='bg-mono-raise [&::-webkit-progress-bar]:bg-mono-raise block h-[0.45rem] w-full appearance-none overflow-hidden rounded-full border-0 [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-[linear-gradient(90deg,#fd971f,#ffb86c)] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[linear-gradient(90deg,#fd971f,#ffb86c)] [&::-webkit-progress-value]:transition-[width] [&::-webkit-progress-value]:duration-300 motion-reduce:[&::-webkit-progress-value]:transition-none'
              max={total}
              value={index + 1}
              aria-labelledby='quiz-progress-label'
            >
              {translate('progress.short', { current: index + 1, total }).to(locale)}
            </progress>
          </>
        )}
      </Locale>
    ),
  );

  return Wrapper();
}
