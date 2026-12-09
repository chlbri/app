import { create } from '@bemedev/i18n';

/**
 * Copy of the `/q-a` index — English, French and Spanish.
 *
 * The document titles and summaries come from the localized markdown entries;
 * this machine only owns the hero, the grid header, the cards and the closing
 * call to action.
 */
export const machine = create(
  'qa',

  dt => ({
    hero: {
      kicker: '// 05 — q&a',
      markdownBacked: 'markdown-backed',
      answers: 'answers, not guesses',
      titleLead: 'Questions ',
      titleTail: ' Answers',
      introLead: 'The written documentation of the ',
      introBody:
        ' family, rendered straight from the markdown source. Every document is a plain ',
      introTail:
        ' file with frontmatter, compiled at build time by content-collections — the same setup as beme.dev, adapted to this documentation site.',
      moreLead: 'If you would rather start at the top, the ',
      overview: 'overview',
      moreMiddle: ' gives the philosophy and the pipeline in one page; the ',
      handbook: 'handbook',
      moreTail: ' turns the same material into a guided course.',
      documents: dt('{count:plural}', {
        plural: { count: { one: '1 document', other: '{?} documents' } },
      }),
      pipeline: '// frontmatter → html → route',
    },

    grid: {
      kicker: '// browse',
      title: 'The documentation set',
      description:
        'The FAQ first, then the concepts, the pipeline and the glossary. Each card opens the compiled markdown.',
    },

    card: {
      readTime: dt('{count:number} min read'),
      open: 'Open',
      kinds: { qa: 'Q&A', guide: 'guide', example: 'example' },
    },

    promo: {
      kicker: '// answers are only half the story',
      title: 'From reading to predicting',
      bodyLead:
        'A good answer explains a rule. A good intuition predicts what happens next. The ',
      gallery: 'machine gallery',
      bodyMiddle:
        ' lets you press the events and watch the rules enforce themselves; when you are ready, the ',
      quiz: 'quiz',
      bodyTail: ' asks you to call the next state before the machine does.',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    hero: {
      kicker: '// 05 — faq',
      markdownBacked: 'en markdown',
      answers: 'des réponses, pas des suppositions',
      titleLead: 'Questions ',
      titleTail: ' Réponses',
      introLead: 'La documentation écrite de la famille ',
      introBody:
        ', rendue directement depuis la source markdown. Chaque document est un fichier ',
      introTail:
        ' brut avec frontmatter, compilé au moment du build par content-collections — la même configuration que beme.dev, adaptée à ce site de documentation.',
      moreLead: 'Si vous préférez commencer par le haut, l’',
      overview: 'aperçu',
      moreMiddle: ' donne la philosophie et le pipeline en une page ; le ',
      handbook: 'manuel',
      moreTail: ' transforme le même contenu en un cours guidé.',
      documents: dt('{count:plural}', {
        plural: { count: { one: '1 document', other: '{?} documents' } },
      }),
      pipeline: '// frontmatter → html → route',
    },

    grid: {
      kicker: '// parcourir',
      title: 'L’ensemble de la documentation',
      description:
        'La FAQ d’abord, puis les concepts, le pipeline et le glossaire. Chaque carte ouvre le markdown compilé.',
    },

    card: {
      readTime: dt('{count:number} min de lecture'),
      open: 'Ouvrir',
      kinds: { qa: 'FAQ', guide: 'guide', example: 'exemple' },
    },

    promo: {
      kicker: '// les réponses ne racontent que la moitié de l’histoire',
      title: 'De la lecture à la prédiction',
      bodyLead:
        'Une bonne réponse explique une règle. Une bonne intuition prédit ce qui va se passer. La ',
      gallery: 'galerie de machines',
      bodyMiddle:
        ' vous permet de déclencher les événements et de voir les règles s’appliquer ; quand vous êtes prêt, le ',
      quiz: 'quiz',
      bodyTail: ' vous demande d’annoncer le prochain état avant la machine.',
    },
  }))
  .provideTranslation('es-ES', dt => ({
    hero: {
      kicker: '// 05 — preguntas',
      markdownBacked: 'en markdown',
      answers: 'respuestas, no suposiciones',
      titleLead: 'Preguntas ',
      titleTail: ' Respuestas',
      introLead: 'La documentación escrita de la familia ',
      introBody:
        ', renderizada directamente desde la fuente markdown. Cada documento es un archivo ',
      introTail:
        ' plano con frontmatter, compilado en tiempo de compilación por content-collections — la misma configuración que beme.dev, adaptada a este sitio de documentación.',
      moreLead: 'Si prefieres empezar por arriba, la ',
      overview: 'vista general',
      moreMiddle: ' ofrece la filosofía y el pipeline en una página; el ',
      handbook: 'manual',
      moreTail: ' convierte el mismo material en un curso guiado.',
      documents: dt('{count:plural}', {
        plural: { count: { one: '1 documento', other: '{?} documentos' } },
      }),
      pipeline: '// frontmatter → html → ruta',
    },

    grid: {
      kicker: '// explorar',
      title: 'El conjunto de la documentación',
      description:
        'Primero la FAQ, luego los conceptos, el pipeline y el glosario. Cada tarjeta abre el markdown compilado.',
    },

    card: {
      readTime: dt('{count:number} min de lectura'),
      open: 'Abrir',
      kinds: { qa: 'FAQ', guide: 'guía', example: 'ejemplo' },
    },

    promo: {
      kicker: '// las respuestas solo son la mitad de la historia',
      title: 'De leer a predecir',
      bodyLead:
        'Una buena respuesta explica una regla. Una buena intuición predice lo que ocurrirá. La ',
      gallery: 'galería de máquinas',
      bodyMiddle:
        ' te permite pulsar los eventos y ver cómo las reglas se aplican; cuando estés listo, el ',
      quiz: 'quiz',
      bodyTail: ' te pide que anuncies el siguiente estado antes que la máquina.',
    },
  }));

export const { translate } = machine;
