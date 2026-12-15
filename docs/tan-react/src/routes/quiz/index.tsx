import { createFileRoute } from '@tanstack/react-router';

import { createQuizService, Quiz, SESSION_SIZE } from './-main';

/** Search params for the `/quiz` route. */
type QuizSearch = {
  /** Score shared by a friend, used for the "beat it" banner. */
  challenge?: number;
};

export const Route = createFileRoute('/quiz/')({
  validateSearch: (search: Record<string, unknown>): QuizSearch => {
    const value = Number(search.challenge);

    if (Number.isInteger(value) && value >= 0 && value <= SESSION_SIZE) {
      return { challenge: value };
    }

    return {};
  },

  context: () => {
    const quizService = createQuizService();
    return { quizService };
  },

  head: () => ({
    meta: [
      { title: 'State Machine IQ — the @bemedev/app quiz' },
      {
        name: 'description',
        content:
          'Fifteen questions drawn from a bank of one hundred. Find out whether you think in states — or in a pile of booleans. Built with @bemedev/app.',
      },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: 'State Machine IQ — the @bemedev/app quiz' },
      {
        property: 'og:description',
        content:
          'Fifteen random questions, about three minutes. Can you beat your friends?',
      },
      { name: 'twitter:card', content: 'summary' },
    ],
  }),
  component: Quiz,
});
