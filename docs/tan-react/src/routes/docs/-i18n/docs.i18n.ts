import { create } from '@bemedev/i18n';

import type { GuideGroup } from '#/content/guide';

/**
 * Narrows a guide group to the path of its label in the machine below.
 *
 * The keys are kept next to the machine so the navigation and the article read
 * the same localized group name.
 */
export const GROUP_LABEL_KEYS = {
  start: 'groups.start.label',
  concepts: 'groups.concepts.label',
  'action-helpers': 'groups.actionHelpers.label',
  'guard-helpers': 'groups.guardHelpers.label',
  flows: 'groups.flows.label',
  machines: 'groups.machines.label',
} as const satisfies Record<GuideGroup, string>;

/** Same as {@link GROUP_LABEL_KEYS}, for the small kicker above the title. */
export const GROUP_KICKER_KEYS = {
  start: 'groups.start.kicker',
  concepts: 'groups.concepts.kicker',
  'action-helpers': 'groups.actionHelpers.kicker',
  'guard-helpers': 'groups.guardHelpers.kicker',
  flows: 'groups.flows.kicker',
  machines: 'groups.machines.kicker',
} as const satisfies Record<GuideGroup, string>;

/**
 * Copy of the `/docs` section — English, French and Spanish.
 *
 * The machine covers the navigation, the outline and the article chrome shared
 * by every guide page. Markdown bodies, headings and article titles come from
 * the content collections; machine taglines, families and concepts come from
 * the `machines` machine.
 */
export const machine = create(
  'docs',

  dt => ({
    nav: { label: 'Documentation', menu: 'Documentation menu' },

    sidebar: { subtitle: 'the family handbook' },

    outline: {
      title: 'On this page',
      top: 'top',
      scrollTop: 'Scroll to the top of the page',
    },

    groups: {
      start: { label: 'Getting started', kicker: '// start here' },
      concepts: { label: 'Core concepts', kicker: '// concepts' },
      actionHelpers: { label: 'Action Helpers', kicker: '// helpers / actions' },
      guardHelpers: { label: 'Guard Helpers', kicker: '// helpers / guards' },
      flows: { label: 'Flows', kicker: '// flows' },
      machines: { label: 'Machine walkthroughs', kicker: '// machines' },
      helpers: 'Helpers',
    },

    gallery: 'Open the live gallery',

    article: {
      breadcrumb: 'Breadcrumb',
      readTime: dt('{count:number} min read'),
      sections: dt('{count:plural}', {
        plural: { count: { one: '1 section', other: '{?} sections' } },
      }),
      openMachine: 'Open the live machine',
      install: '// install',
      edit: 'Edit this page',
      pagination: 'Documentation pagination',
      previous: 'Previous',
      next: 'Next',
    },

    notFound: {
      title: 'This page is not in the guide',
      description:
        'It may have been renamed, or it has not been written yet. The navigation on the left lists every document that currently exists.',
      back: 'Back to the documentation',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    nav: { label: 'Documentation', menu: 'Menu de la documentation' },

    sidebar: { subtitle: 'le manuel de la famille' },

    outline: {
      title: 'Sur cette page',
      top: 'haut',
      scrollTop: 'Remonter en haut de la page',
    },

    groups: {
      start: { label: 'Démarrage', kicker: '// commencez ici' },
      concepts: { label: 'Concepts fondamentaux', kicker: '// concepts' },
      actionHelpers: { label: 'Helpers d’action', kicker: '// helpers / actions' },
      guardHelpers: { label: 'Helpers de garde', kicker: '// helpers / gardes' },
      flows: { label: 'Flux', kicker: '// flux' },
      machines: { label: 'Parcours de machines', kicker: '// machines' },
      helpers: 'Helpers',
    },

    gallery: 'Ouvrir la galerie interactive',

    article: {
      breadcrumb: 'Fil d’Ariane',
      readTime: dt('{count:number} min de lecture'),
      sections: dt('{count:plural}', {
        plural: { count: { one: '1 section', other: '{?} sections' } },
      }),
      openMachine: 'Ouvrir la machine interactive',
      install: '// installation',
      edit: 'Modifier cette page',
      pagination: 'Pagination de la documentation',
      previous: 'Précédent',
      next: 'Suivant',
    },

    notFound: {
      title: 'Cette page n’est pas dans le guide',
      description:
        'Elle a peut-être été renommée, ou elle n’a pas encore été écrite. La navigation de gauche liste tous les documents existants.',
      back: 'Retour à la documentation',
    },
  }))
  .provideTranslation('es-ES', dt => ({
    nav: { label: 'Documentación', menu: 'Menú de documentación' },

    sidebar: { subtitle: 'el manual de la familia' },

    outline: {
      title: 'En esta página',
      top: 'arriba',
      scrollTop: 'Volver al inicio de la página',
    },

    groups: {
      start: { label: 'Primeros pasos', kicker: '// empieza aquí' },
      concepts: { label: 'Conceptos básicos', kicker: '// conceptos' },
      actionHelpers: {
        label: 'Helpers de acciones',
        kicker: '// helpers / acciones',
      },
      guardHelpers: { label: 'Helpers de guardas', kicker: '// helpers / guardas' },
      flows: { label: 'Flujos', kicker: '// flujos' },
      machines: { label: 'Recorridos por máquinas', kicker: '// máquinas' },
      helpers: 'Helpers',
    },

    gallery: 'Abrir la galería interactiva',

    article: {
      breadcrumb: 'Ruta de navegación',
      readTime: dt('{count:number} min de lectura'),
      sections: dt('{count:plural}', {
        plural: { count: { one: '1 sección', other: '{?} secciones' } },
      }),
      openMachine: 'Abrir la máquina interactiva',
      install: '// instalación',
      edit: 'Editar esta página',
      pagination: 'Paginación de la documentación',
      previous: 'Anterior',
      next: 'Siguiente',
    },

    notFound: {
      title: 'Esta página no está en la guía',
      description:
        'Puede que se haya renombrado o que aún no se haya escrito. La navegación de la izquierda enumera todos los documentos existentes.',
      back: 'Volver a la documentación',
    },
  }));

export const { translate } = machine;
