import type { CurrentSession } from '@bemedev/machines/quiz';

import { TIERS, type Tier } from './constants';

type QuestionCopy = {
  prompt: string;
  answer: string;
  distractors: readonly string[];
  why: string;
};

/**
 * Replaces the English copy of a session question with its translated copy.
 *
 * The shuffled option order and the `correct` index come from the base bank,
 * so translated options are mapped back through the English source strings and
 * the answer rank stays valid.
 */
export function localiseQuestion(
  question: CurrentSession,
  bank: Record<string, QuestionCopy>,
): CurrentSession {
  const copy = bank[question.id];
  if (!copy) return question;

  const source = [
    question.answer,
    ...question.distractors.map(distractor =>
      typeof distractor === 'string' ? distractor : distractor.token,
    ),
  ];
  const translated = [copy.answer, ...copy.distractors];

  return {
    ...question,
    prompt: copy.prompt,
    why: copy.why,
    whyAnswer: copy.why,
    options: question.options.map(
      option => translated[source.indexOf(option)] ?? option,
    ),
  };
}

export function currentTier(score: number): Tier {
  return TIERS.find(tier => score >= tier.min) ?? TIERS[TIERS.length - 1];
}

export function scrollPageTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
}
