import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Recorded answer for a single question: the selected choice, the correct
 * choice once known, and whether it has been revealed.
 */
export const answer = type(({ optional }) => ({
  choice: 'number',
  correct: optional('number'),
  revealed: 'boolean',
}));

/**
 * Quiz question with its prompt, correct answer, optional explanation and
 * distractors.
 */
export const question = type(({ array, optional, union }) => ({
  id: 'string',
  prompt: 'string',
  answer: 'string',
  why: optional('string'),
  distractors: array(union('string', { token: 'string', why: 'string' })),
}));

/**
 * Session question: a quiz question combined with its shuffled options and
 * the index of the correct option.
 */
export const quizSession = type(({ intersection, use, array }) =>
  intersection(use(question), { options: array('string'), correct: 'number' }),
);

/**
 * One question merged with its recorded answer and the explanations to show.
 *
 * `whyAnswer` is the explanation of the correct answer; `whyWrong` is the
 * explanation of the selected distractor when one was provided.
 */
export const currentSession = type(({ intersection, optional, use }) =>
  intersection(use(quizSession), use(answer), {
    whyAnswer: 'string',
    whyWrong: optional('string'),
  }),
);

/**
 * Public context: only the current question is exposed, one at a time. The
 * `index` is the current question position (cursor) and lives here so the UI
 * can follow progress.
 */
export const context = type(({ optional, use }) => ({
  currentSession: optional(use(currentSession)),
  index: 'number',
  total: 'number',
  score: 'number',
}));

/**
 * Private context: the full session and every recorded answer.
 */
export const pContext = type(({ array, use, optional }) => ({
  bank: array(use(question)),
  size: 'number',
  session: array(use(quizSession)),
  answers: array(use(answer)),
  score: 'number',
  delay: optional('number'),
}));

/** Inferred type of {@linkcode answer}. */
export type Answer = inferT<typeof answer>;
/** Inferred type of {@linkcode question}. */
export type Question = inferT<typeof question>;
/** Inferred type of {@linkcode quizSession}. */
export type SessionQuestion = inferT<typeof quizSession>;

/**
 * Public machine context.
 *
 * Only the current question is exposed, one at a time, together with the
 * cursor (`index`), `total` and `score`; the full session and every recorded
 * answer live in the private context ({@linkcode QuizPContext}).
 */
export type QuizContext = inferT<typeof context>;

/** Private machine context: full session and answers. */
export type QuizPContext = inferT<typeof pContext>;

/**
 * The one question currently shown, merged with its answer.
 *
 * Derived from the machine `currentSession` schema: a session question, the
 * recorded answer, `whyAnswer` (the explanation of the correct answer) and
 * `whyWrong` (the explanation of the selected distractor, when one exists).
 */
export type CurrentSession = inferT<typeof currentSession>;

/**
 * A score threshold and the message to show once it is reached.
 *
 * Thresholds are compared with the inclusive `>=` operator, so several entries
 * may match a given score; the highest matching {@linkcode min} wins.
 */
export type ScoreMessage = {
  /** Minimum number of correct answers (inclusive) for this message. */
  min: number;

  /** Text associated with the threshold. */
  message: string;
};
