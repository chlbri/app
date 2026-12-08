import { create } from '@bemedev/i18n';

/**
 * Copy of the rocket launch example — English, French and Spanish.
 *
 * State names, event names, the `always` code identifier and the service
 * messages stay as they are; only the page chrome and the status labels are
 * translated here.
 */
export const machine = create(
  'machine-rocket',

  _dt => ({
    header: { allMachines: 'All machines', sequence: 'sequence' },

    hero: {
      kicker: '// launch complex 07',
      titleLead: 'T-minus',
      titleState: 'is a state.',
      descriptionLead:
        'The counter is context in motion. A delayed self-transition decrements it, and an ',
      descriptionTail:
        ' guard takes over at zero. Abort is available until ignition.',
      seconds: 'seconds',
    },

    fuel: { label: 'fuel' },

    controls: { preflight: 'BEGIN PREFLIGHT' },

    vehicle: {
      orbitAchieved: 'orbit achieved',
      ascent: 'ascent',
      standingBy: 'vehicle standing by',
    },

    telemetry: {
      countdown: 'COUNTDOWN',
      active: 'ACTIVE',
      idle: 'IDLE',
      channel: 'TELEMETRY',
      live: 'LIVE',
      standby: 'STANDBY',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', _dt => ({
    header: { allMachines: 'Toutes les machines', sequence: 'séquence' },

    hero: {
      kicker: '// complexe de lancement 07',
      titleLead: 'T-moins',
      titleState: 'est un état.',
      descriptionLead:
        'Le compteur est du contexte en mouvement. Une auto-transition retardée le décrémente, et une garde ',
      descriptionTail:
        ' prend le relais à zéro. L’abandon reste possible jusqu’à l’allumage.',
      seconds: 'secondes',
    },

    fuel: { label: 'carburant' },

    controls: { preflight: 'DÉMARRER LA PRÉPARATION' },

    vehicle: {
      orbitAchieved: 'orbite atteinte',
      ascent: 'ascension',
      standingBy: 'véhicule en attente',
    },

    telemetry: {
      countdown: 'COMPTE À REBOURS',
      active: 'ACTIF',
      idle: 'INACTIF',
      channel: 'TÉLÉMÉTRIE',
      live: 'EN DIRECT',
      standby: 'EN VEILLE',
    },
  }))
  .provideTranslation('es-ES', _dt => ({
    header: { allMachines: 'Todas las máquinas', sequence: 'secuencia' },

    hero: {
      kicker: '// complejo de lanzamiento 07',
      titleLead: 'T-menos',
      titleState: 'es un estado.',
      descriptionLead:
        'El contador es contexto en movimiento. Una autotransición retrasada lo decrementa, y una guarda ',
      descriptionTail:
        ' toma el relevo a cero. La cancelación sigue disponible hasta el encendido.',
      seconds: 'segundos',
    },

    fuel: { label: 'combustible' },

    controls: { preflight: 'INICIAR PREVUELO' },

    vehicle: {
      orbitAchieved: 'órbita alcanzada',
      ascent: 'ascenso',
      standingBy: 'vehículo en espera',
    },

    telemetry: {
      countdown: 'CUENTA ATRÁS',
      active: 'ACTIVA',
      idle: 'INACTIVA',
      channel: 'TELEMETRÍA',
      live: 'EN VIVO',
      standby: 'EN ESPERA',
    },
  }));

export const { translate } = machine;
