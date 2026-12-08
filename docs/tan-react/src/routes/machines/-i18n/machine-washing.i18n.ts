import { create } from '@bemedev/i18n';

/**
 * Copy of the washing example page — English, French and Spanish.
 *
 * State names, event names, the program read from context and the machine
 * messages stay out of the machine. Only the chrome and the phase labels are
 * translated here.
 */
export const machine = create(
  'machine-washing',

  _dt => ({
    common: { allMachines: 'All machines' },

    hero: {
      kicker: '// laundry 6 kg',
      titleFirst: 'Wash. Rinse.',
      titleLast: 'Spin.',
      description:
        'The drum cannot skip a phase. A door guard turns a physical condition into structure: with the door open, START is refused before anything spins.',
      badge: 'linear cycle · door guard',
    },

    stats: { completedCycles: 'completed cycles' },

    machineName: 'monokai washer',

    phases: { wash: 'Wash', rinse: 'Rinse', spin: 'Spin' },

    controls: {
      title: 'cycle controls',
      closeDoor: 'CLOSE DOOR',
      openDoor: 'OPEN DOOR',
    },

    door: { label: 'door', open: 'open', closed: 'closed' },

    sequence: {
      label: 'sequence',
      arrowNoteLead: 'Every arrow is declared with an ',
      arrowNoteTail: ' delay. There is no timer variable in this component.',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', _dt => ({
    common: { allMachines: 'Toutes les machines' },

    hero: {
      kicker: '// lessive 6 kg',
      titleFirst: 'Laver. Rincer.',
      titleLast: 'Essorer.',
      description:
        'Le tambour ne peut sauter aucune phase. Une garde de porte transforme une condition physique en structure : porte ouverte, START est refusé avant que quoi que ce soit ne tourne.',
      badge: 'cycle linéaire · garde de porte',
    },

    stats: { completedCycles: 'cycles terminés' },

    machineName: 'lave-linge monokai',

    phases: { wash: 'Laver', rinse: 'Rincer', spin: 'Essorer' },

    controls: {
      title: 'commandes du cycle',
      closeDoor: 'FERMER LA PORTE',
      openDoor: 'OUVRIR LA PORTE',
    },

    door: { label: 'porte', open: 'ouverte', closed: 'fermée' },

    sequence: {
      label: 'séquence',
      arrowNoteLead: 'Chaque flèche est déclarée avec un délai ',
      arrowNoteTail: '. Il n’y a aucune variable de minuterie dans ce composant.',
    },
  }))
  .provideTranslation('es-ES', _dt => ({
    common: { allMachines: 'Todas las máquinas' },

    hero: {
      kicker: '// colada 6 kg',
      titleFirst: 'Lavar. Aclarar.',
      titleLast: 'Centrifugar.',
      description:
        'El tambor no puede saltarse ninguna fase. Una guarda de puerta convierte una condición física en estructura: con la puerta abierta, START se rechaza antes de que nada gire.',
      badge: 'ciclo lineal · guarda de puerta',
    },

    stats: { completedCycles: 'ciclos completados' },

    machineName: 'lavadora monokai',

    phases: { wash: 'Lavar', rinse: 'Aclarar', spin: 'Centrifugar' },

    controls: {
      title: 'controles del ciclo',
      closeDoor: 'CERRAR LA PUERTA',
      openDoor: 'ABRIR LA PUERTA',
    },

    door: { label: 'puerta', open: 'abierta', closed: 'cerrada' },

    sequence: {
      label: 'secuencia',
      arrowNoteLead: 'Cada flecha se declara con un retraso ',
      arrowNoteTail: '. No hay ninguna variable de temporizador en este componente.',
    },
  }));

export const { translate } = machine;
