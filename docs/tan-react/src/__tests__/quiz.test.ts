import { describe, expect, test } from 'vite-plus/test';

import {
  BANK_SIZE,
  createSession,
  QUESTIONS,
  SESSION_SIZE,
} from '../routes/quiz/-questions';

describe('#01 => quiz question bank', () => {
  test('contains 100 questions with unique ids and prompts', () => {
    expect(QUESTIONS).toHaveLength(BANK_SIZE);
    expect(new Set(QUESTIONS.map(question => question.id)).size).toBe(BANK_SIZE);
    expect(new Set(QUESTIONS.map(question => question.prompt)).size).toBe(BANK_SIZE);
  });

  test('gives every question one answer and three distinct distractors', () => {
    for (const question of QUESTIONS) {
      const options = [question.answer, ...question.distractors];

      expect(options).toHaveLength(4);
      expect(new Set(options).size).toBe(4);
    }
  });
});

describe('#02 => quiz sessions', () => {
  test('ask exactly 15 questions without repeating any of them', () => {
    for (let run = 0; run < 100; run += 1) {
      const session = createSession();

      expect(session).toHaveLength(SESSION_SIZE);
      expect(new Set(session.map(question => question.id)).size).toBe(SESSION_SIZE);
      expect(new Set(session.map(question => question.prompt)).size).toBe(
        SESSION_SIZE,
      );
    }
  });

  test('keep the correct answer among four unique options', () => {
    for (const question of createSession()) {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options).size).toBe(4);
      expect(question.options[question.correct]).toBe(question.answer);
    }
  });

  test('shuffle the correct answer rank across sessions', () => {
    const ranks = new Set<number>();

    for (let run = 0; run < 50; run += 1) {
      for (const question of createSession()) ranks.add(question.correct);
    }

    expect([...ranks].sort()).toEqual([0, 1, 2, 3]);
  });
});
