import { create, } from '@bemedev/i18n';

/**
 * Copy of the quiz page — English, French and Spanish.
 *
 * The base config (`en`) defines every key; the other locales mirror the same
 * tree and formatter markers. The question bank (`-questions.ts`), the diagram
 * state and event names (`idle`, `FETCH`, …), package names and URLs stay out
 * of the machine on purpose.
 */
export const machine = create(
  'quiz',

  dt => ({
    meta: {
      title: 'State Machine IQ — the @bemedev/app quiz',
      question: dt('Question {current:number} of {total:number} — State Machine IQ'),
      result: dt('{score:number}/{total:number} — {tier} — State Machine IQ'),
    },

    intro: {
      kicker: 'The 3-minute challenge',
      titleLead: 'State Machine ',
      titleAccent: 'IQ',
      descriptionLead:
        'Fifteen questions, drawn at random from a bank of one hundred, to find out whether you think in ',
      descriptionStates: 'states',
      descriptionTail: ' — or in a pile of booleans.',
      challenge: dt('A friend scored {score:number}/{total:number}. Beat it.'),
      start: 'Start the quiz',
      accept: 'Accept the challenge',
      noTracking: 'No tracking. Everything runs in your browser.',
      builtLead: 'Built with ',
      appName: '@bemedev/app',
      builtMiddle:
        ' — machines as pure data, types derived from the contract. The questions follow the same ideas as the ',
      handbook: 'handbook',
      builtTail: '.',
    },

    diagram: {
      aria: 'A state machine moves from idle to loading when it receives FETCH. Loading then resolves to success or fails to error.',
      captionLead:
        'This idle → loading → success/error shape is the whole quiz in miniature. The ',
      gallery: 'machine gallery',
      captionTail: ' has twenty more, with controls you can actually press.',
    },

    progress: {
      label: dt('Question {current:number} of {total:number}'),
      short: dt('{current:number} of {total:number}'),
      brand: 'State Machine IQ',
    },

    question: {
      legend: 'Choose one answer',
      correct: 'Correct',
      yourAnswer: 'Your answer',
      feedbackCorrect: 'Correct',
      feedbackWrong: 'Not quite',
      back: 'Back',
      next: 'Next question',
      seeScore: 'See my score',
      lock: 'Lock in answer',
    },

    result: {
      kicker: 'Your result',
      srScore: dt('You scored {score:number} out of {total:number}.'),
      nextStep: 'Next step. ',
      share: 'Share my score',
      copy: 'Copy result',
      retry: 'Try again',
    },

    status: {
      copied: 'Result copied — paste it in your channel or chat.',
      copyFailed: 'Copy failed. Long-press the result to select it manually.',
    },

    share: {
      headline: dt(
        '🧠 State Machine IQ: I scored {score:number}/{total:number} — {tier}.',
      ),
      challenge: dt('Can you beat me? {total:number} questions, about 3 minutes:'),
      tagline: '@bemedev/app — type-safe state machines, from contract to app.',
    },

    review: {
      summary: dt('Review all {count:number} answers'),
      yourAnswer: 'Your answer: ',
      correctLabel: 'correct',
      incorrect: 'incorrect',
      correctAnswer: 'Correct: ',
    },

    links: {
      closingLead: 'Now connect the dots: the ',
      qa: 'Q&A',
      closingMiddle: ' covers the edge cases behind these answers, and the ',
      overview: 'overview',
      closingTail: ' shows where the whole contract-to-app pipeline fits.',
      deeper: 'Go deeper',
      docs: 'Read the documentation',
      repo: 'Star the repository',
      install: 'Install @bemedev/app',
    },

    noscript: {
      lead: 'This quiz needs JavaScript. The documentation works without it: ',
      tail: '.',
    },

    errors: { pick: 'Pick an answer before locking it in.' },

    tiers: {
      architect: {
        name: 'Statechart Architect',
        blurb:
          'Impossible states never make it to review. You model behavior instead of tracking flags.',
        tip: 'Read the [interpreter lifecycle](/docs/services), then ship a machine with `after` and `always`.',
      },
      engineer: {
        name: 'Transition Engineer',
        blurb:
          'The model is in your head. A couple of guards still need tightening.',
        tip: 'Skim `after` and `always`: timed and eventless transitions.',
      },
      apprentice: {
        name: 'Guard Apprentice',
        blurb: 'You see the path. The edges are still a little fuzzy.',
        tip: 'Start with the statechart concept, then follow the contract pipeline.',
      },
      refugee: {
        name: 'Boolean Refugee',
        blurb: 'Good news: the documentation starts exactly where you are.',
        tip: 'Start from zero: states, events, guards and context.',
      },
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    meta: {
      title: 'State Machine IQ — le quiz @bemedev/app',
      question: dt(
        'Question {current:number} sur {total:number} — State Machine IQ',
      ),
      result: dt('{score:number}/{total:number} — {tier} — State Machine IQ'),
    },

    intro: {
      kicker: 'Le défi en 3 minutes',
      titleLead: 'State Machine ',
      titleAccent: 'IQ',
      descriptionLead:
        'Quinze questions, tirées au hasard parmi cent, pour savoir si vous pensez en ',
      descriptionStates: 'états',
      descriptionTail: ' — ou en un tas de booléens.',
      challenge: dt('Un ami a marqué {score:number}/{total:number}. Faites mieux.'),
      start: 'Lancer le quiz',
      accept: 'Relever le défi',
      noTracking: 'Aucun suivi. Tout tourne dans votre navigateur.',
      builtLead: 'Construit avec ',
      appName: '@bemedev/app',
      builtMiddle:
        ' — des machines en données pures, des types dérivés du contrat. Les questions suivent les mêmes idées que le ',
      handbook: 'manuel',
      builtTail: '.',
    },

    diagram: {
      aria: 'Une machine à états passe de idle à loading quand elle reçoit FETCH. Loading se résout ensuite en success ou échoue vers error.',
      captionLead:
        'Cette forme idle → loading → success/error, c’est le quiz entier en miniature. La ',
      gallery: 'galerie de machines',
      captionTail:
        ' en compte vingt de plus, avec des commandes que vous pouvez vraiment manipuler.',
    },

    progress: {
      label: dt('Question {current:number} sur {total:number}'),
      short: dt('{current:number} sur {total:number}'),
      brand: 'State Machine IQ',
    },

    question: {
      legend: 'Choisissez une réponse',
      correct: 'Correcte',
      yourAnswer: 'Votre réponse',
      feedbackCorrect: 'Correct',
      feedbackWrong: 'Pas tout à fait',
      back: 'Retour',
      next: 'Question suivante',
      seeScore: 'Voir mon score',
      lock: 'Valider la réponse',
    },

    result: {
      kicker: 'Votre résultat',
      srScore: dt('Vous avez obtenu {score:number} sur {total:number}.'),
      nextStep: 'Prochaine étape. ',
      share: 'Partager mon score',
      copy: 'Copier le résultat',
      retry: 'Recommencer',
    },

    status: {
      copied: 'Résultat copié — collez-le dans votre canal ou votre messagerie.',
      copyFailed:
        'Échec de la copie. Faites un appui long sur le résultat pour le sélectionner manuellement.',
    },

    share: {
      headline: dt(
        '🧠 State Machine IQ : j’ai marqué {score:number}/{total:number} — {tier}.',
      ),
      challenge: dt(
        'Saurez-vous faire mieux ? {total:number} questions, environ 3 minutes :',
      ),
      tagline:
        '@bemedev/app — des machines à états typées, du contrat à l’application.',
    },

    review: {
      summary: dt('Revoir les {count:number} réponses'),
      yourAnswer: 'Votre réponse : ',
      correctLabel: 'correcte',
      incorrect: 'incorrecte',
      correctAnswer: 'Bonne réponse : ',
    },

    links: {
      closingLead: 'Faites le lien : la ',
      qa: 'FAQ',
      closingMiddle: ' couvre les cas limites derrière ces réponses, et la ',
      overview: 'vue d’ensemble',
      closingTail:
        ' montre où s’insère tout le pipeline, du contrat à l’application.',
      deeper: 'Aller plus loin',
      docs: 'Lire la documentation',
      repo: 'Mettre une étoile au dépôt',
      install: 'Installer @bemedev/app',
    },

    noscript: {
      lead: 'Ce quiz nécessite JavaScript. La documentation fonctionne sans : ',
      tail: '.',
    },

    errors: { pick: 'Choisissez une réponse avant de la valider.' },

    tiers: {
      architect: {
        name: 'Architecte de statecharts',
        blurb:
          'Les états impossibles n’arrivent jamais en revue. Vous modélisez le comportement au lieu de traquer des drapeaux.',
        tip: 'Lisez le [cycle de vie de l’interpréteur](/docs/services), puis livrez une machine avec `after` et `always`.',
      },
      engineer: {
        name: 'Ingénieur des transitions',
        blurb: 'Le modèle est dans votre tête. Quelques gardes restent à resserrer.',
        tip: 'Survolez `after` et `always` : les transitions temporisées et sans événement.',
      },
      apprentice: {
        name: 'Apprenti des gardes',
        blurb: 'Vous voyez le chemin. Les contours restent un peu flous.',
        tip: 'Commencez par le concept de statechart, puis suivez le pipeline du contrat.',
      },
      refugee: {
        name: 'Réfugié du booléen',
        blurb:
          'Bonne nouvelle : la documentation commence exactement là où vous êtes.',
        tip: 'Repartez de zéro : états, événements, gardes et contexte.',
      },
    },
  }))
  .provideTranslation('es-ES', dt => ({
    meta: {
      title: 'State Machine IQ — el quiz de @bemedev/app',
      question: dt('Pregunta {current:number} de {total:number} — State Machine IQ'),
      result: dt('{score:number}/{total:number} — {tier} — State Machine IQ'),
    },

    intro: {
      kicker: 'El reto de 3 minutos',
      titleLead: 'State Machine ',
      titleAccent: 'IQ',
      descriptionLead:
        'Quince preguntas, elegidas al azar de un banco de cien, para descubrir si piensas en ',
      descriptionStates: 'estados',
      descriptionTail: ' — o en un montón de booleanos.',
      challenge: dt('Un amigo sacó {score:number}/{total:number}. Supéralo.'),
      start: 'Empezar el quiz',
      accept: 'Aceptar el reto',
      noTracking: 'Sin rastreo. Todo se ejecuta en tu navegador.',
      builtLead: 'Creado con ',
      appName: '@bemedev/app',
      builtMiddle:
        ' — máquinas como datos puros, tipos derivados del contrato. Las preguntas siguen las mismas ideas que el ',
      handbook: 'manual',
      builtTail: '.',
    },

    diagram: {
      aria: 'Una máquina de estados pasa de idle a loading cuando recibe FETCH. Después loading se resuelve en success o falla hacia error.',
      captionLead:
        'Esta forma idle → loading → success/error es todo el quiz en miniatura. La ',
      gallery: 'galería de máquinas',
      captionTail: ' tiene veinte más, con controles que puedes pulsar de verdad.',
    },

    progress: {
      label: dt('Pregunta {current:number} de {total:number}'),
      short: dt('{current:number} de {total:number}'),
      brand: 'State Machine IQ',
    },

    question: {
      legend: 'Elige una respuesta',
      correct: 'Correcta',
      yourAnswer: 'Tu respuesta',
      feedbackCorrect: 'Correcta',
      feedbackWrong: 'No del todo',
      back: 'Atrás',
      next: 'Siguiente pregunta',
      seeScore: 'Ver mi puntuación',
      lock: 'Confirmar respuesta',
    },

    result: {
      kicker: 'Tu resultado',
      srScore: dt('Has obtenido {score:number} de {total:number}.'),
      nextStep: 'Siguiente paso. ',
      share: 'Compartir mi puntuación',
      copy: 'Copiar resultado',
      retry: 'Reintentar',
    },

    status: {
      copied: 'Resultado copiado — pégalo en tu canal o chat.',
      copyFailed:
        'No se pudo copiar. Mantén pulsado el resultado para seleccionarlo a mano.',
    },

    share: {
      headline: dt(
        '🧠 State Machine IQ: he sacado {score:number}/{total:number} — {tier}.',
      ),
      challenge: dt('¿Puedes superarme? {total:number} preguntas, unos 3 minutos:'),
      tagline:
        '@bemedev/app — máquinas de estados con tipado seguro, del contrato a la aplicación.',
    },

    review: {
      summary: dt('Revisar las {count:number} respuestas'),
      yourAnswer: 'Tu respuesta: ',
      correctLabel: 'correcta',
      incorrect: 'incorrecta',
      correctAnswer: 'Respuesta correcta: ',
    },

    links: {
      closingLead: 'Ahora ata los cabos: las ',
      qa: 'preguntas y respuestas',
      closingMiddle:
        ' cubren los casos límite que hay detrás de estas respuestas, y la ',
      overview: 'visión general',
      closingTail:
        ' muestra dónde encaja todo el pipeline del contrato a la aplicación.',
      deeper: 'Profundizar',
      docs: 'Leer la documentación',
      repo: 'Dar una estrella al repositorio',
      install: 'Instalar @bemedev/app',
    },

    noscript: {
      lead: 'Este quiz necesita JavaScript. La documentación funciona sin él: ',
      tail: '.',
    },

    errors: { pick: 'Elige una respuesta antes de confirmarla.' },

    tiers: {
      architect: {
        name: 'Arquitecto de statecharts',
        blurb:
          'Los estados imposibles nunca llegan a la revisión. Modelas el comportamiento en lugar de perseguir banderas.',
        tip: 'Lee el [ciclo de vida del intérprete](/docs/services) y luego entrega una máquina con `after` y `always`.',
      },
      engineer: {
        name: 'Ingeniero de transiciones',
        blurb:
          'El modelo está en tu cabeza. Un par de guardas aún necesitan ajustes.',
        tip: 'Échale un vistazo a `after` y `always`: transiciones temporizadas y sin evento.',
      },
      apprentice: {
        name: 'Aprendiz de guardas',
        blurb: 'Ves el camino. Los bordes todavía están un poco difusos.',
        tip: 'Empieza por el concepto de statechart y sigue después el pipeline del contrato.',
      },
      refugee: {
        name: 'Refugiado del booleano',
        blurb: 'Buenas noticias: la documentación empieza justo donde estás.',
        tip: 'Empieza de cero: estados, eventos, guardas y contexto.',
      },
    },
  }));

export const { translate } = machine;
