import { interpret } from '@bemedev/app';
import {
  buildView,
  createSession,
  emptyAnswer,
  QuizMachine,
} from '@bemedev/machines/quiz';

import { SESSION_SIZE, TIERS, type Tier } from './constants';

export function currentTier(score: number): Tier {
  return TIERS.find(tier => score >= tier.min) ?? TIERS[TIERS.length - 1];
}

export function scrollPageTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
}

export function createQuizService() {
  const size = SESSION_SIZE;
  const bank: any[] = [];
  const session = createSession(bank, size);
  const score = 0;

  const pContext = { bank, size, session, answers: session.map(emptyAnswer), score };

  const context = buildView({
    pContext,
    context: { index: score, total: session.length, score },
  });

  return interpret(QuizMachine, { pContext, context });
}
