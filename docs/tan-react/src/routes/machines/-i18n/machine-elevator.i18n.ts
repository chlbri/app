import { create } from '@bemedev/i18n';

/**
 * Copy of the elevator page — English, French and Spanish.
 *
 * State names, event names and the messages stored in the machine context stay
 * out of the tree on purpose; only the labels rendered by the page are
 * translated here.
 */
export const machine = create(
  'machine-elevator',

  () => ({
    nav: { allMachines: 'All machines' },

    header: { badge: 'direction is a state' },

    hero: {
      kicker: '// shaft b · 5 floors',
      titleLead: 'Up, down,',
      titleAccent: 'or doors.',
      description:
        'A cabin is never “moving and waiting”. Calls retarget the current trip, arrivals are delayed transitions, and an emergency freezes the whole shaft.',
    },

    stats: { floor: 'floor', target: 'target', trips: 'trips' },

    shaft: {
      floorShort: 'FL',
      open: 'OPEN',
      cabin: 'CABIN',
      doorsOpen: 'DOORS OPEN',
    },

    direction: { up: 'up', down: 'down', still: 'still' },

    panel: {
      title: 'call panel',
      closeDoors: 'CLOSE DOORS',
      stop: 'STOP',
      reset: 'RESET SERVICE',
    },

    why: {
      title: 'why two moving states',
      body: 'Direction guards read the CALL payload against the current floor. Same-floor calls open the doors; others start an up or down trip. The cabin cannot be in both.',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', () => ({
    nav: { allMachines: 'Toutes les machines' },

    header: { badge: 'la direction est un état' },

    hero: {
      kicker: '// gaine b · 5 étages',
      titleLead: 'Monter, descendre,',
      titleAccent: 'ou les portes.',
      description:
        'Une cabine n’est jamais « en mouvement et en attente ». Les appels redirigent le trajet en cours, les arrivées sont des transitions retardées et un arrêt d’urgence gèle toute la gaine.',
    },

    stats: { floor: 'étage', target: 'cible', trips: 'trajets' },

    shaft: {
      floorShort: 'ÉT',
      open: 'OUVERT',
      cabin: 'CABINE',
      doorsOpen: 'PORTES OUVERTES',
    },

    direction: { up: 'monte', down: 'descend', still: 'immobile' },

    panel: {
      title: 'panneau d’appel',
      closeDoors: 'FERMER LES PORTES',
      stop: 'ARRÊT',
      reset: 'RÉINITIALISER LE SERVICE',
    },

    why: {
      title: 'pourquoi deux états de mouvement',
      body: 'Les gardes de direction lisent le payload de CALL par rapport à l’étage courant. Un appel au même étage ouvre les portes ; les autres lancent un trajet vers le haut ou vers le bas. La cabine ne peut pas être dans les deux.',
    },
  }))
  .provideTranslation('es-ES', () => ({
    nav: { allMachines: 'Todas las máquinas' },

    header: { badge: 'la dirección es un estado' },

    hero: {
      kicker: '// hueco b · 5 pisos',
      titleLead: 'Subir, bajar,',
      titleAccent: 'o las puertas.',
      description:
        'Una cabina nunca está «en movimiento y esperando». Las llamadas redirigen el viaje actual, las llegadas son transiciones retardadas y una emergencia congela todo el hueco.',
    },

    stats: { floor: 'piso', target: 'destino', trips: 'viajes' },

    shaft: {
      floorShort: 'PI',
      open: 'ABIERTO',
      cabin: 'CABINA',
      doorsOpen: 'PUERTAS ABIERTAS',
    },

    direction: { up: 'sube', down: 'baja', still: 'quieta' },

    panel: {
      title: 'panel de llamada',
      closeDoors: 'CERRAR PUERTAS',
      stop: 'PARAR',
      reset: 'REINICIAR EL SERVICIO',
    },

    why: {
      title: 'por qué dos estados de movimiento',
      body: 'Los guards de dirección leen el payload de CALL frente al piso actual. Las llamadas al mismo piso abren las puertas; las demás inician un viaje hacia arriba o hacia abajo. La cabina no puede estar en ambos.',
    },
  }));

export const { translate } = machine;
