import type {
  Answer,
  CurrentSession,
  Question,
  QuizContext,
  QuizPContext,
  ScoreMessage,
  SessionQuestion,
} from './types';

/**
 * Fisher-Yates shuffle on a copy of the input.
 *
 * @template `T` - Type of the items to shuffle.
 *
 * @param items - The array to shuffle. It is never mutated.
 *
 * @returns A new array containing the same items in a random order.
 */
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
 *
 * @returns A new {@linkcode Answer} with `choice: -1` and `revealed: false`.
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
 *
 * @param bank - The question bank to draw from.
 * @param limit - Maximum number of questions to draw.
 *
 * @returns Up to `limit` unique questions of type {@linkcode Question}.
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
 * Canonical option list of a question: answer first, then distractors.
 *
 * @param question - The question whose options are listed.
 *
 * @returns The answer followed by every distractor text.
 */
function canonicalOptions(question: Question): string[] {
  return [
    question.answer,
    ...question.distractors.map(distractor =>
      typeof distractor === 'string' ? distractor : distractor.token,
    ),
  ];
}

/**
 * Replaces the texts of an existing session with the matching questions from a
 * new bank, without changing the session order nor the option order.
 *
 * Each session question is matched to the bank entry with the same `id`. The
 * existing `options` keep their positions: each option is remapped through the
 * old and new canonical option lists (answer + distractors), so the correct
 * answer stays at the same `correct` index.
 *
 * Answers, score and cursor are untouched.
 *
 * @param session - The current session to update of type
 * {@linkcode SessionQuestion}.
 * @param bank - The new question bank of type {@linkcode Question}, usually a
 * translation of the old one.
 *
 * @returns A new array of {@linkcode SessionQuestion} with updated texts.
 */
export function resyncSession(
  session: SessionQuestion[],
  bank: Question[],
): SessionQuestion[] {
  const byId = new Map(bank.map(question => [question.id, question]));

  return session.map(current => {
    const next = byId.get(current.id);
    if (!next) return current;

    const previousOptions = canonicalOptions(current);
    const nextOptions = canonicalOptions(next);
    const options = current.options.map(option => {
      const index = previousOptions.indexOf(option);
      return index >= 0 ? (nextOptions[index] ?? option) : option;
    });

    return { ...current, ...next, options, correct: current.correct };
  });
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
    const options = shuffle(canonicalOptions(question));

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

/**
 * Explanation attached to the selected wrong distractor, when available.
 *
 * @param question - The session question being answered.
 * @param choice - Index of the selected option, or a negative value when
 * nothing is selected.
 *
 * @returns The distractor explanation, or `undefined` when unavailable.
 */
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

/**
 * Merges the current question, its answer and the explanations.
 *
 * @param question - The session question of type {@linkcode SessionQuestion}.
 * @param answer - The recorded answer of type {@linkcode Answer}.
 *
 * @returns The merged {@linkcode CurrentSession} exposed to the UI.
 */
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
 *
 * @param args - Machine context pair.
 * @param args.pContext - The private quiz context of type
 * {@linkcode QuizPContext}.
 * @param args.context - The public quiz context of type {@linkcode QuizContext}.
 *
 * @returns The projected {@linkcode QuizContext}.
 */
export function buildView({
  pContext,
  context,
}: {
  pContext: QuizPContext;
  context: QuizContext;
}): QuizContext {
  const { index } = context;
  const question = pContext.session[index];
  const answer = pContext.answers[index];

  return {
    currentSession: question && answer ? mergeCurrent(question, answer) : undefined,
    index,
    total: pContext.session.length,
    score: pContext.score,
  };
}

/**
 * Reveals the answer at `index`. A timeout never scores.
 *
 * @param pContext - The private quiz context to mutate of type
 * {@linkcode QuizPContext}.
 * @param index - Index of the question to reveal.
 * @param scorable - Whether a correct answer increases the score.
 *
 * @returns Nothing.
 */
export function revealStore(
  pContext: QuizPContext,
  index: number,
  scorable: boolean,
) {
  const question = pContext.session[index];
  const answer = pContext.answers[index];

  if (!question || !answer) return;

  if (scorable && !answer.revealed && answer.choice === question.correct) {
    pContext.score += 1;
  }

  pContext.answers[index] = { ...answer, revealed: true, correct: question.correct };
}

/**
 * Rebuilds the private store from the original bank and size.
 *
 * @param args - Machine context pair.
 * @param args.pContext - The private quiz context to reset of type
 * {@linkcode QuizPContext}.
 *
 * @returns Nothing.
 */
export function resetStore({ pContext }: { pContext: QuizPContext }) {
  const session = createSession(pContext.bank, pContext.size);

  pContext.session = session;
  pContext.answers = session.map(emptyAnswer);
  pContext.score = 0;
}
