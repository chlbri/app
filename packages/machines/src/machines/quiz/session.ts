import type {
  Answer,
  CurrentSession,
  Question,
  QuizContext,
  QuizPContext,
  ScoreMessage,
  SessionQuestion,
} from './types';

/** Fisher-Yates shuffle on a copy of the input. */
export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    const current = copy[index];
    copy[index] = copy[swap];
    copy[swap] = current;
  }

  return copy;
}

/**
 * Clamps a requested session size to the number of available questions.
 *
 * @param size - Requested number of questions, possibly `undefined`.
 * @param available - Number of questions in the bank.
 *
 * @returns An integer between `0` and `available`.
 */
export function normalizeSize(size: number | undefined, available: number): number {
  const max = Math.max(0, available);

  if (size === undefined || !Number.isFinite(size)) return max;

  return Math.min(Math.max(Math.floor(size), 0), max);
}

/**
 * A fresh, unanswered slot for one question.
 *
 * `choice` uses `-1` as the "nothing selected" sentinel because the machine
 * schema types it as a number.
 */
export function emptyAnswer(): Answer {
  return { choice: -1, revealed: false };
}

/**
 * Draws a unique sample of questions from the bank.
 *
 * The draw is without replacement and deduplicates by both `id` and `prompt`,
 * so a session can never contain the same question twice even if the bank is
 * edited carelessly and gains a duplicate entry.
 */
export function drawQuestions(bank: Question[], limit: number): Question[] {
  if (limit <= 0) return [];

  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();
  const picked: Question[] = [];

  for (const question of shuffle(bank)) {
    if (question.id !== undefined && seenIds.has(question.id)) continue;
    if (seenPrompts.has(question.prompt)) continue;

    if (question.id !== undefined) seenIds.add(question.id);
    seenPrompts.add(question.prompt);
    picked.push(question);

    if (picked.length >= limit) break;
  }

  return picked;
}

/**
 * Builds one quiz session: a random sample of questions, each with its options
 * shuffled. The answer rank therefore changes on every session, independently
 * of the order in the bank.
 *
 * Distractors expressed as `{ token }` contribute their token to the options.
 *
 * @param bank - The question bank to draw from.
 * @param size - Number of questions to draw. Defaults to the bank size.
 *
 * @returns The session questions with shuffled options and a valid `correct`
 * index.
 */
export function createSession(bank: Question[], size?: number): SessionQuestion[] {
  const limit = normalizeSize(size, bank.length);

  return drawQuestions(bank, limit).map(question => {
    const options = shuffle([
      question.answer,
      ...question.distractors.map(distractor =>
        typeof distractor === 'string' ? distractor : distractor.token,
      ),
    ]);

    return { ...question, options, correct: options.indexOf(question.answer) };
  });
}

/**
 * Resolves the message matching a score.
 *
 * @param messages - Score thresholds. The highest matching `min` wins.
 * @param score - Number of correct answers.
 *
 * @returns The matching message, or `undefined` when no threshold matches.
 */
export function resolveScoreMessage(
  messages: readonly ScoreMessage[],
  score: number,
): string | undefined {
  let best = -1;
  let message: string | undefined;

  for (const candidate of messages) {
    if (score >= candidate.min && candidate.min >= best) {
      best = candidate.min;
      message = candidate.message;
    }
  }

  return message;
}

/** Explanation attached to the selected wrong distractor, when available. */
function whyWrong(question: SessionQuestion, choice: number) {
  if (choice < 0) return undefined;

  const picked = question.options[choice];
  if (picked === undefined || picked === question.answer) return undefined;

  for (const distractor of question.distractors) {
    if (typeof distractor !== 'string' && distractor.token === picked) {
      return distractor.why;
    }
  }

  return undefined;
}

/** Merges the current question, its answer and the explanations. */
export function mergeCurrent(
  question: SessionQuestion,
  answer: Answer,
): CurrentSession {
  return {
    ...question,
    ...answer,
    correct: question.correct,
    whyAnswer: question.why ?? '',
    whyWrong: whyWrong(question, answer.choice),
  };
}

/**
 * Projects the private context onto the public one.
 *
 * Only the current question is exposed, merged with its recorded answer.
 */
export function buildView({ pContext }: { pContext: QuizPContext }): QuizContext {
  const question = pContext.session[pContext.index];
  const answer = pContext.answers[pContext.index];

  return {
    currentSession: question && answer ? mergeCurrent(question, answer) : undefined,
    index: pContext.index,
    total: pContext.session.length,
    score: pContext.score,
  };
}

/** Reveals the current answer. A timeout never scores. */
export function revealStore(pContext: QuizPContext, scorable: boolean) {
  const question = pContext.session[pContext.index];
  const answer = pContext.answers[pContext.index];

  if (!question || !answer) return;

  if (scorable && !answer.revealed && answer.choice === question.correct) {
    pContext.score += 1;
  }

  pContext.answers[pContext.index] = {
    ...answer,
    revealed: true,
    correct: question.correct,
  };
}

/** Rebuilds the private store from the original bank and size. */
export function resetStore({ pContext }: { pContext: QuizPContext }) {
  const session = createSession(pContext.bank, pContext.size);

  pContext.session = session;
  pContext.answers = session.map(emptyAnswer);
  pContext.index = 0;
  pContext.score = 0;
}
