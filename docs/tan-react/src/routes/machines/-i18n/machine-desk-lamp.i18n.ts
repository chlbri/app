import { create } from '@bemedev/i18n';

/**
 * Copy of the desk lamp page — English, French and Spanish.
 *
 * State names, event names and the messages stored in the machine context stay
 * out of the tree on purpose; only the labels rendered by the page are
 * translated here.
 */
export const machine = create(
  'machine-desk-lamp',

  () => ({
    nav: { allMachines: 'All machines' },

    header: { stateLead: 'switch · ' },

    hero: {
      kicker: '// one switch, five states',
      titleLead: 'Flip.',
      titleAccent: 'Glow.',
      description:
        'TOGGLE cycles off, low, medium, high and max. Brightness is never a boolean the page flips on its own: it is exactly the state the lamp is in.',
    },

    stats: { switches: 'switches' },

    meter: { off: 'off', low: 'low', medium: 'medium', high: 'high', max: 'max' },

    controls: {
      title: 'switch',
      turnOn: 'TURN ON',
      turnOff: 'TURN OFF',
      brighter: 'BRIGHTER',
    },

    message: { label: 'current message' },

    why: {
      title: 'why it is simple',
      bodyLead:
        'Five states, two events, zero delays. The whole behaviour fits in a glance, and the glow you see is just a projection of ',
      bodyTail: '.',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', () => ({
    nav: { allMachines: 'Toutes les machines' },

    header: { stateLead: 'interrupteur · ' },

    hero: {
      kicker: '// un interrupteur, cinq états',
      titleLead: 'Basculez.',
      titleAccent: 'Éclairez.',
      description:
        'TOGGLE parcourt éteint, faible, moyen, fort et max. La luminosité n’est jamais un booléen que la page bascule toute seule : c’est exactement l’état dans lequel se trouve la lampe.',
    },

    stats: { switches: 'basculements' },

    meter: {
      off: 'éteint',
      low: 'faible',
      medium: 'moyen',
      high: 'fort',
      max: 'max',
    },

    controls: {
      title: 'interrupteur',
      turnOn: 'ALLUMER',
      turnOff: 'ÉTEINDRE',
      brighter: 'PLUS FORT',
    },

    message: { label: 'message courant' },

    why: {
      title: 'pourquoi c’est simple',
      bodyLead:
        'Cinq états, deux événements, aucun délai. Tout le comportement tient en un regard, et la lueur que vous voyez n’est qu’une projection de ',
      bodyTail: '.',
    },
  }))
  .provideTranslation('es-ES', () => ({
    nav: { allMachines: 'Todas las máquinas' },

    header: { stateLead: 'interruptor · ' },

    hero: {
      kicker: '// un interruptor, cinco estados',
      titleLead: 'Pulsa.',
      titleAccent: 'Ilumina.',
      description:
        'TOGGLE recorre apagada, baja, media, alta y máxima. El brillo nunca es un booleano que la página cambie por su cuenta: es exactamente el estado en el que está la lámpara.',
    },

    stats: { switches: 'conmutaciones' },

    meter: {
      off: 'apagada',
      low: 'baja',
      medium: 'media',
      high: 'alta',
      max: 'máxima',
    },

    controls: {
      title: 'interruptor',
      turnOn: 'ENCENDER',
      turnOff: 'APAGAR',
      brighter: 'MÁS LUZ',
    },

    message: { label: 'mensaje actual' },

    why: {
      title: 'por qué es simple',
      bodyLead:
        'Cinco estados, dos eventos, cero retrasos. Todo el comportamiento cabe en un vistazo, y el resplandor que ves es solo una proyección de ',
      bodyTail: '.',
    },
  }));

export const { translate } = machine;
