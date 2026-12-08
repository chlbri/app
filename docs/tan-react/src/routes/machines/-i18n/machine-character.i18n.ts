import { create } from '@bemedev/i18n';

/**
 * Copy of the character machine page — English, French and Spanish.
 *
 * State names (`alive`, `idle`, `moving`, `jumping`, `attacking`, `dead`), the
 * pose names derived from them, the `HIT` event, the `spendStamina` entry
 * action and the combat log coming from the context stay untranslated.
 */
export const machine = create(
  'machine-character',

  _dt => ({
    nav: { allMachines: 'All machines' },

    hero: {
      badge: 'alive is a parent state',
      kicker: '// training grounds',
      titleLead: 'The hero is a',
      titleTail: 'tree.',
      level: 'LV 07 · swordsman',
    },

    stats: { hp: 'hp', health: 'health', stamina: 'stamina', xp: 'xp' },

    actions: {
      title: 'actions',
      move: 'MOVE',
      return: 'RETURN',
      jump: 'JUMP',
      land: 'LAND',
      attack: 'ATTACK',
      refill: 'REFILL',
      takeHit: 'TAKE HIT',
      heal: 'HEAL +30',
      revive: 'REVIVE',
    },

    log: { title: 'combat log' },
  }),

  'en',
)
  .provideTranslation('fr-FR', _dt => ({
    nav: { allMachines: 'Toutes les machines' },

    hero: {
      badge: 'alive est un état parent',
      kicker: '// terrain d’entraînement',
      titleLead: 'Le héros est un',
      titleTail: 'arbre.',
      level: 'NIV 07 · épéiste',
    },

    stats: { hp: 'PV', health: 'santé', stamina: 'endurance', xp: 'XP' },

    actions: {
      title: 'actions',
      move: 'BOUGER',
      return: 'REVENIR',
      jump: 'SAUTER',
      land: 'ATTERRIR',
      attack: 'ATTAQUER',
      refill: 'RECHARGER',
      takeHit: 'ENCAISSER UN COUP',
      heal: 'SOIN +30',
      revive: 'RÉANIMER',
    },

    log: { title: 'journal de combat' },
  }))
  .provideTranslation('es-ES', _dt => ({
    nav: { allMachines: 'Todas las máquinas' },

    hero: {
      badge: 'alive es un estado padre',
      kicker: '// campo de entrenamiento',
      titleLead: 'El héroe es un',
      titleTail: 'árbol.',
      level: 'NV 07 · espadachín',
    },

    stats: { hp: 'PV', health: 'salud', stamina: 'energía', xp: 'XP' },

    actions: {
      title: 'acciones',
      move: 'MOVER',
      return: 'VOLVER',
      jump: 'SALTAR',
      land: 'ATERRIZAR',
      attack: 'ATACAR',
      refill: 'RECARGAR',
      takeHit: 'RECIBIR GOLPE',
      heal: 'CURAR +30',
      revive: 'REVIVIR',
    },

    log: { title: 'registro de combate' },
  }));

export const { translate } = machine;
