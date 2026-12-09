import { create } from '@bemedev/i18n';

/**
 * Copy of one `/q-a/$docId` page — English, French and Spanish.
 *
 * The article title, summary and body are localized markdown entries. This
 * machine owns the pagination, the metadata line and the not-found state.
 */
export const machine = create(
  'qaDoc',

  dt => ({
    nav: {
      previous: 'Previous',
      next: 'Next',
      back: 'Q&A',
      pagination: 'Q&A pagination',
    },

    meta: { readTime: dt('{count:number} min read') },

    kinds: { qa: 'Q&A', guide: 'guide', example: 'example' },

    notFound: {
      title: 'This document does not exist',
      description:
        'It may have been renamed, or it is not part of the markdown set yet.',
      back: 'Back to Q&A',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    nav: {
      previous: 'Précédent',
      next: 'Suivant',
      back: 'FAQ',
      pagination: 'Pagination des questions-réponses',
    },

    meta: { readTime: dt('{count:number} min de lecture') },

    kinds: { qa: 'FAQ', guide: 'guide', example: 'exemple' },

    notFound: {
      title: 'Ce document n’existe pas',
      description:
        'Il a peut-être été renommé, ou il ne fait pas encore partie de l’ensemble markdown.',
      back: 'Retour à la FAQ',
    },
  }))
  .provideTranslation('es-ES', dt => ({
    nav: {
      previous: 'Anterior',
      next: 'Siguiente',
      back: 'FAQ',
      pagination: 'Paginación de preguntas y respuestas',
    },

    meta: { readTime: dt('{count:number} min de lectura') },

    kinds: { qa: 'FAQ', guide: 'guía', example: 'ejemplo' },

    notFound: {
      title: 'Este documento no existe',
      description:
        'Puede que se haya renombrado o que aún no forme parte del conjunto markdown.',
      back: 'Volver a las preguntas',
    },
  }));

export const { translate } = machine;
