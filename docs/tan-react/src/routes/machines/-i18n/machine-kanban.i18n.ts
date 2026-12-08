import { create } from '@bemedev/i18n';

/**
 * Copy of the kanban example page — English, French and Spanish.
 *
 * Column state keys, event names and the messages produced by the machine
 * context stay out of the machine; column labels are page chrome.
 */
export const machine = create(
  'machine-kanban',

  dt => ({
    common: { allMachines: 'All machines' },

    hero: {
      badge: 'card workflow · no jumps',
      kicker: '// board · sprint 14',
      titleLead: 'The board is',
      titleArticle: 'the ',
      titleAccent: 'transition map.',
      description:
        'One ticket, five columns. The card cannot jump to done; blocking is a branch that only returns to progress, and review is a real gate.',
    },

    stats: { moves: 'column moves' },

    columns: {
      backlog: 'Backlog',
      inProgress: 'In progress',
      blocked: 'Blocked',
      inReview: 'In review',
      done: 'Done',
      position: dt('{position:number}/5'),
    },

    card: {
      assigned: 'assigned · bri',
      moved: 'moved from this column',
      empty: 'empty lane',
    },

    actions: { title: 'ticket actions' },

    log: { title: 'card log' },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    common: { allMachines: 'Toutes les machines' },

    hero: {
      badge: 'flux de cartes · aucun saut',
      kicker: '// tableau · sprint 14',
      titleLead: 'Le tableau est',
      titleArticle: 'la ',
      titleAccent: 'carte des transitions.',
      description:
        'Un ticket, cinq colonnes. La carte ne peut pas sauter directement à « Terminé » : le blocage est une branche qui ne ramène qu’à « En cours », et la revue est une vraie barrière.',
    },

    stats: { moves: 'déplacements' },

    columns: {
      backlog: 'Backlog',
      inProgress: 'En cours',
      blocked: 'Bloqué',
      inReview: 'En revue',
      done: 'Terminé',
      position: dt('{position:number}/5'),
    },

    card: {
      assigned: 'assigné · bri',
      moved: 'déplacée depuis cette colonne',
      empty: 'voie vide',
    },

    actions: { title: 'actions du ticket' },

    log: { title: 'journal de la carte' },
  }))
  .provideTranslation('es-ES', dt => ({
    common: { allMachines: 'Todas las máquinas' },

    hero: {
      badge: 'flujo de tarjetas · sin saltos',
      kicker: '// tablero · sprint 14',
      titleLead: 'El tablero es',
      titleArticle: 'el ',
      titleAccent: 'mapa de transiciones.',
      description:
        'Un ticket, cinco columnas. La tarjeta no puede saltar directamente a «Hecho»: el bloqueo es una rama que solo vuelve a «En curso», y la revisión es una barrera de verdad.',
    },

    stats: { moves: 'movimientos' },

    columns: {
      backlog: 'Backlog',
      inProgress: 'En curso',
      blocked: 'Bloqueado',
      inReview: 'En revisión',
      done: 'Hecho',
      position: dt('{position:number}/5'),
    },

    card: {
      assigned: 'asignado · bri',
      moved: 'movida desde esta columna',
      empty: 'carril vacío',
    },

    actions: { title: 'acciones del ticket' },

    log: { title: 'registro de la tarjeta' },
  }));

export const { translate } = machine;
