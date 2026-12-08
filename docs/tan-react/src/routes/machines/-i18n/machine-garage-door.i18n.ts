import { create } from '@bemedev/i18n';

/**
 * Copy of the garage door example page — English, French and Spanish.
 *
 * State names, event names and the messages produced by the machine context
 * stay out of the machine on purpose; only the page chrome is translated.
 */
export const machine = create(
  'machine-garage-door',

  dt => ({
    common: { allMachines: 'All machines' },

    header: { door: dt('door · {state}') },

    hero: {
      kicker: '// up · down · reverse',
      titleUp: 'Up.',
      titleDown: 'Down.',
      description:
        'Four states, two events, one delay. The door travels for 1.5 seconds, and a command sent in flight reverses it instead of waiting for the trip to finish.',
    },

    stats: { openings: 'openings' },

    panel: {
      closed: 'closed',
      opening: 'opening',
      open: 'open',
      closing: 'closing',
      note: 'the panel waits 1.5s before it reaches the other state',
    },

    remote: {
      title: 'remote control',
      note: 'Both commands stay live while the door travels. Send the opposite one to reverse it mid-flight.',
    },

    message: { title: 'current message' },

    why: {
      title: 'why it is simple',
      lead: 'The position is not a number. It is one of ',
      separator: ', ',
      disjunction: ' or ',
      tail: ', so the panel cannot render an impossible pose.',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    common: { allMachines: 'Toutes les machines' },

    header: { door: dt('porte · {state}') },

    hero: {
      kicker: '// haut · bas · inversion',
      titleUp: 'Haut.',
      titleDown: 'Bas.',
      description:
        'Quatre états, deux événements, un délai. La porte se déplace pendant 1,5 seconde, et une commande envoyée en cours de trajet l’inverse au lieu d’attendre la fin du mouvement.',
    },

    stats: { openings: 'ouvertures' },

    panel: {
      closed: 'fermée',
      opening: 'ouverture',
      open: 'ouverte',
      closing: 'fermeture',
      note: 'le panneau attend 1,5 s avant d’atteindre l’autre état',
    },

    remote: {
      title: 'télécommande',
      note: 'Les deux commandes restent actives pendant le trajet. Envoyez la commande opposée pour inverser le mouvement en cours de route.',
    },

    message: { title: 'message courant' },

    why: {
      title: 'pourquoi c’est simple',
      lead: 'La position n’est pas un nombre. C’est l’un des états ',
      separator: ', ',
      disjunction: ' ou ',
      tail: ', si bien que le panneau ne peut pas afficher une pose impossible.',
    },
  }))
  .provideTranslation('es-ES', dt => ({
    common: { allMachines: 'Todas las máquinas' },

    header: { door: dt('puerta · {state}') },

    hero: {
      kicker: '// subir · bajar · invertir',
      titleUp: 'Arriba.',
      titleDown: 'Abajo.',
      description:
        'Cuatro estados, dos eventos, un retraso. La puerta se mueve durante 1,5 segundos y un comando enviado en pleno viaje la invierte en lugar de esperar a que termine el recorrido.',
    },

    stats: { openings: 'aperturas' },

    panel: {
      closed: 'cerrada',
      opening: 'abriendo',
      open: 'abierta',
      closing: 'cerrando',
      note: 'el panel espera 1,5 s antes de alcanzar el otro estado',
    },

    remote: {
      title: 'mando a distancia',
      note: 'Ambos comandos siguen activos mientras la puerta se mueve. Envía el opuesto para invertir el movimiento a mitad de trayecto.',
    },

    message: { title: 'mensaje actual' },

    why: {
      title: 'por qué es simple',
      lead: 'La posición no es un número. Es uno de los estados ',
      separator: ', ',
      disjunction: ' o ',
      tail: ', así que el panel no puede mostrar una pose imposible.',
    },
  }));

export const { translate } = machine;
