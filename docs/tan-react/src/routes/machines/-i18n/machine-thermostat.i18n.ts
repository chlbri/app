import { create } from '@bemedev/i18n';

/**
 * Copy of the thermostat example — English, French and Spanish.
 *
 * State and event names, the guard/event chips (`needsHeat`, `after REACHED`)
 * and the service messages stay as they are; only the page chrome and the
 * control labels are translated here.
 */
export const machine = create(
  'machine-thermostat',

  _dt => ({
    header: { allMachines: 'All machines', mode: 'mode' },

    hero: {
      kicker: '// climate control',
      titleLead: 'The room is a ',
      titleState: 'state',
      titleTail: '.',
      description:
        'Target and reality are separate. Heating and cooling live in different states, and a delayed transition settles the room when the work is done.',
    },

    dial: {
      target: 'target',
      room: 'room',
      lowerTarget: 'Lower target',
      raiseTarget: 'Raise target',
    },

    modes: { heat: 'Heat', cool: 'Cool', toTarget: 'to target' },

    stats: { cyclesSettled: 'cycles settled' },
  }),

  'en',
)
  .provideTranslation('fr-FR', _dt => ({
    header: { allMachines: 'Toutes les machines', mode: 'mode' },

    hero: {
      kicker: '// régulation climatique',
      titleLead: 'La pièce est un ',
      titleState: 'état',
      titleTail: '.',
      description:
        'La consigne et la réalité sont deux valeurs distinctes. Le chauffage et la climatisation vivent dans des états différents, et une transition retardée stabilise la pièce quand le travail est terminé.',
    },

    dial: {
      target: 'consigne',
      room: 'pièce',
      lowerTarget: 'Baisser la consigne',
      raiseTarget: 'Augmenter la consigne',
    },

    modes: { heat: 'Chauffer', cool: 'Refroidir', toTarget: 'vers la consigne' },

    stats: { cyclesSettled: 'cycles stabilisés' },
  }))
  .provideTranslation('es-ES', _dt => ({
    header: { allMachines: 'Todas las máquinas', mode: 'modo' },

    hero: {
      kicker: '// control climático',
      titleLead: 'La habitación es un ',
      titleState: 'estado',
      titleTail: '.',
      description:
        'El objetivo y la realidad son valores distintos. La calefacción y la refrigeración viven en estados diferentes, y una transición retrasada estabiliza la habitación cuando el trabajo termina.',
    },

    dial: {
      target: 'objetivo',
      room: 'habitación',
      lowerTarget: 'Bajar el objetivo',
      raiseTarget: 'Subir el objetivo',
    },

    modes: { heat: 'Calentar', cool: 'Enfriar', toTarget: 'hasta el objetivo' },

    stats: { cyclesSettled: 'ciclos estabilizados' },
  }));

export const { translate } = machine;
