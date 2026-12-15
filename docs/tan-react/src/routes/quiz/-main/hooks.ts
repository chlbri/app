import { identify } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { useRouteContext, useSearch } from '@tanstack/react-router';
import { useCallback, useRef } from 'react';

import { useStartMachine } from '#/ui/helpers';
import { type Locale, useLocale } from '#locale';

import { translate as translateQuestions } from '../-i18n/quiz-questions.i18n';
import { translate } from '../-i18n/quiz.i18n';
import { currentTier, scrollPageTop } from './helpers';

export function useQuizService() {
  const service = useRouteContext({ from: '/quiz/', select: s => s.quizService });
  const hooks = useService(service);

  return { service, hooks };
}

export function useQuiz() {
  const { challenge } = useSearch({ from: '/quiz/' });
  const { Locale } = useLocale();
  const { service, hooks } = useQuizService();
  useStartMachine(service);

  const questionTitleRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const resultTitleRef = useRef<HTMLHeadingElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);

  const focusQuestion = useCallback(() => {
    questionTitleRef.current?.focus({ preventScroll: true });
    scrollPageTop();
  }, []);

  const startQuiz = useCallback(
    (locale: Locale) => {
      const payload = identify(translateQuestions('questions').to(locale)).map(
        ({ __id: id, ...rest }) => ({ id, ...rest }),
      );

      service.send({ type: 'CHANGE_BANK', payload });
      service.send({ type: 'SET_DELAY', payload: undefined });
      requestAnimationFrame(focusQuestion);
    },
    [focusQuestion, service],
  );

  return {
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
  };
}

export function useDocTitle() {
  const { effect } = useLocale();
  const { service, hooks } = useQuizService();

  const stateRef = useRef(
    (() => {
      const { index, total, score } = service.state.context;
      const value = service.state.value;
      return { index, total, score, value };
    })(),
  );

  const applyTitle = (
    { index, total, score, value }: typeof stateRef.current,
    locale: Locale,
  ) => {
    if (value === 'idle') {
      document.title = translate('meta.title').to(locale);
    } else if (value === 'done') {
      const tiers = translate('tiers').to(locale);
      const tier = currentTier(score);
      const tierName = tiers[tier.id].name;

      document.title = translate('meta.result', { score, total, tier: tierName }).to(
        locale,
      );
    } else {
      document.title = translate('meta.question', { current: index + 1, total }).to(
        locale,
      );
    }
  };

  hooks.effect(
    s => {
      const { index, total, score } = s.context;
      const value = s.value;
      return { index, total, score, value };
    },
    state => {
      stateRef.current = state;
      // applyTitle(state, localeService.state.context);
    },
  );

  effect(locale => {
    return applyTitle(stateRef.current, locale);
  });

  effect(locale => {
    const payload = identify(translateQuestions('questions').to(locale)).map(
      ({ __id: id, ...rest }) => ({ id, ...rest }),
    );

    service.send({ type: 'CHANGE_BANK', payload });
  });
}
