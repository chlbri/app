import { create } from '@bemedev/i18n';

/**
 * Copy of the door lock page — English, French and Spanish.
 *
 * State names, event names, the keypad payloads and the messages stored in the
 * machine context stay out of the tree on purpose; only the labels rendered by
 * the page are translated here.
 */
export const machine = create(
  'machine-door-lock',

  dt => ({
    nav: { allMachines: 'All machines' },

    header: { badge: 'deadbolt · local', demoCode: 'DEMO CODE' },

    hero: {
      kicker: '// front door',
      titleLead: 'Locked, open,',
      titleTailLead: 'or ',
      titleAccent: 'alarm.',
      description:
        'A code is payload data. The guard compares it with the secret, and the third wrong attempt moves the door to a state that only a reset can leave.',
    },

    door: { open: 'open', alarm: 'alarm', unlocked: 'unlocked', locked: 'locked' },

    keypad: {
      title: 'keypad',
      attempts: dt('attempts {count:number}/3'),
      last: dt('last {code}'),
    },

    controls: { open: 'OPEN', close: 'CLOSE', lock: 'LOCK', reset: 'RESET' },

    log: {
      title: 'lock log',
      unlocked: 'deadbolt retracted',
      alarm: 'keypad disabled until reset',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    nav: { allMachines: 'Toutes les machines' },

    header: { badge: 'pêne · local', demoCode: 'CODE DE DÉMO' },

    hero: {
      kicker: '// porte d’entrée',
      titleLead: 'Verrouillée, ouverte,',
      titleTailLead: 'ou ',
      titleAccent: 'alarme.',
      description:
        'Un code est une donnée de payload. Le garde le compare au secret, et la troisième tentative erronée place la porte dans un état dont seule une réinitialisation peut la sortir.',
    },

    door: {
      open: 'ouverte',
      alarm: 'alarme',
      unlocked: 'déverrouillée',
      locked: 'verrouillée',
    },

    keypad: {
      title: 'clavier',
      attempts: dt('tentatives {count:number}/3'),
      last: dt('dernier {code}'),
    },

    controls: {
      open: 'OUVRIR',
      close: 'FERMER',
      lock: 'VERROUILLER',
      reset: 'RÉINITIALISER',
    },

    log: {
      title: 'journal',
      unlocked: 'pêne rétracté',
      alarm: 'clavier désactivé jusqu’à réinitialisation',
    },
  }))
  .provideTranslation('es-ES', dt => ({
    nav: { allMachines: 'Todas las máquinas' },

    header: { badge: 'cerrojo · local', demoCode: 'CÓDIGO DE DEMO' },

    hero: {
      kicker: '// puerta principal',
      titleLead: 'Cerrada, abierta,',
      titleTailLead: 'o ',
      titleAccent: 'alarma.',
      description:
        'Un código es un dato de payload. El guard lo compara con el secreto, y el tercer intento fallido lleva la puerta a un estado del que solo se sale reiniciando.',
    },

    door: {
      open: 'abierta',
      alarm: 'alarma',
      unlocked: 'desbloqueada',
      locked: 'bloqueada',
    },

    keypad: {
      title: 'teclado',
      attempts: dt('intentos {count:number}/3'),
      last: dt('último {code}'),
    },

    controls: {
      open: 'ABRIR',
      close: 'CERRAR',
      lock: 'BLOQUEAR',
      reset: 'REINICIAR',
    },

    log: {
      title: 'registro',
      unlocked: 'cerrojo retraído',
      alarm: 'teclado desactivado hasta reiniciar',
    },
  }));

export const { translate } = machine;
