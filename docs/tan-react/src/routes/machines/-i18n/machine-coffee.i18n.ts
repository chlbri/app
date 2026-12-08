import { create } from '@bemedev/i18n';

/**
 * Copy of the coffee machine page — English, French and Spanish.
 *
 * State names, event names and the messages stored in the machine context stay
 * out of the tree on purpose; only the labels rendered by the page are
 * translated here.
 */
export const machine = create(
  'machine-coffee',

  () => ({
    nav: { allMachines: 'All machines' },

    hero: {
      badge: 'brewing is a compound state',
      kicker: '// barista station',
      titleLead: 'Slow coffee,',
      titleAccent: 'explicit',
      titleTail: ' states.',
      description:
        'Grinding, extracting and pouring are children of the same parent. Cancel from anywhere inside the brew and the whole ritual is discarded — the cup jolts. Drink a finished cup and it leaves the tray for three seconds before returning, empty.',
    },

    stats: { cupsPulled: 'cups pulled' },

    status: {
      off: 'power off',
      descaling: 'descaling',
      needsStock: 'needs stock',
      sipping: 'sipping',
      brewing: 'brewing',
      ready: 'ready',
    },

    machine: { groupHead: 'group head' },

    recipe: {
      label: 'recipe',
      empty: 'empty',
      espresso: 'Espresso',
      latte: 'Latte',
    },

    pipeline: { grind: 'grind', extract: 'extract', pour: 'pour' },

    controls: {
      cancelBrew: 'cancel brew',
      clean: 'clean',
      sipping: 'sipping…',
      drink: 'drink the cup',
      drinkDisabled: 'drink (brew first)',
      togglePowerAria: 'Toggle power',
    },

    tanks: { water: 'water', beans: 'beans', restock: 'RESTOCK TANKS' },
  }),

  'en',
)
  .provideTranslation('fr-FR', () => ({
    nav: { allMachines: 'Toutes les machines' },

    hero: {
      badge: 'l’infusion est un état composé',
      kicker: '// station barista',
      titleLead: 'Café lent,',
      titleAccent: 'états',
      titleTail: ' explicites.',
      description:
        'Le broyage, l’extraction et le versement sont les enfants d’un même parent. Annulez n’importe où dans l’infusion et tout le rituel est abandonné — la tasse sursaute. Buvez une tasse terminée et elle quitte le plateau pendant trois secondes avant de revenir, vide.',
    },

    stats: { cupsPulled: 'tasses servies' },

    status: {
      off: 'hors tension',
      descaling: 'détartrage',
      needsStock: 'réapprovisionner',
      sipping: 'dégustation',
      brewing: 'infusion',
      ready: 'prête',
    },

    machine: { groupHead: 'groupe d’extraction' },

    recipe: {
      label: 'recette',
      empty: 'vide',
      espresso: 'Espresso',
      latte: 'Latte',
    },

    pipeline: { grind: 'moudre', extract: 'extraire', pour: 'verser' },

    controls: {
      cancelBrew: 'annuler l’infusion',
      clean: 'nettoyer',
      sipping: 'dégustation…',
      drink: 'boire la tasse',
      drinkDisabled: 'boire (préparez d’abord)',
      togglePowerAria: 'Activer ou couper l’alimentation',
    },

    tanks: { water: 'eau', beans: 'grains', restock: 'REMPLIR LES RÉSERVOIRS' },
  }))
  .provideTranslation('es-ES', () => ({
    nav: { allMachines: 'Todas las máquinas' },

    hero: {
      badge: 'la infusión es un estado compuesto',
      kicker: '// estación de barista',
      titleLead: 'Café lento,',
      titleAccent: 'estados',
      titleTail: ' explícitos.',
      description:
        'Moler, extraer y verter son hijos del mismo padre. Cancela en cualquier punto de la preparación y todo el ritual se descarta: la taza da un respingo. Bebe una taza terminada y abandona la bandeja durante tres segundos antes de volver, vacía.',
    },

    stats: { cupsPulled: 'tazas servidas' },

    status: {
      off: 'apagada',
      descaling: 'descalcificando',
      needsStock: 'sin existencias',
      sipping: 'sorbiendo',
      brewing: 'preparando',
      ready: 'lista',
    },

    machine: { groupHead: 'grupo de extracción' },

    recipe: {
      label: 'receta',
      empty: 'vacía',
      espresso: 'Espresso',
      latte: 'Latte',
    },

    pipeline: { grind: 'moler', extract: 'extraer', pour: 'verter' },

    controls: {
      cancelBrew: 'cancelar la preparación',
      clean: 'limpiar',
      sipping: 'sorbiendo…',
      drink: 'beber la taza',
      drinkDisabled: 'beber (prepara primero)',
      togglePowerAria: 'Encender o apagar',
    },

    tanks: { water: 'agua', beans: 'granos', restock: 'RELLENAR DEPÓSITOS' },
  }));

export const { translate } = machine;
