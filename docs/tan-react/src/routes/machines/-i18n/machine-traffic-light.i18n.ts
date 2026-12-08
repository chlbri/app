import { create } from '@bemedev/i18n';

/**
 * Copy of the traffic-light example page — English, French and Spanish.
 *
 * State names, event names and the live state badge stay out of the machine:
 * only the surrounding copy is translated here.
 */
export const machine = create(
  'machine-traffic-light',

  _dt => ({
    common: { allMachines: 'All machines' },

    hero: {
      kicker: '// intersection 07',
      titleLead: 'The light',
      titleTail: 'decides.',
      description:
        'Four phases, one right of way. The clock advances the state every 3.2 seconds even if nobody presses anything — this page is a spectator, not the driver.',
      badge: 'machineService · route context',
    },

    instructions: {
      stop: 'STOP',
      prepare: 'PREPARE',
      go: 'GO',
      clear: 'CLEAR',
      emergency: 'EMERGENCY',
    },

    counters: {
      currentInstruction: 'current instruction',
      switches: 'switches',
      emergencies: 'emergencies',
    },

    controls: { nextPhase: 'NEXT PHASE' },

    sequence: { flashing: 'flashing amber', normal: 'sequence 4 / 4' },

    explainer: {
      title: 'why it can never be green and red',
      bodyLead: 'The active phase is one string. There is no ',
      bodyMiddle: ' flag to fall out of sync with ',
      bodyTail: '; the emergency branch is just another declared path.',
      guardedBranch: 'guarded branch',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', _dt => ({
    common: { allMachines: 'Toutes les machines' },

    hero: {
      kicker: '// intersection 07',
      titleLead: 'Le feu',
      titleTail: 'décide.',
      description:
        'Quatre phases, une seule priorité. L’horloge fait avancer l’état toutes les 3,2 secondes même si personne n’appuie — cette page est spectatrice, pas conductrice.',
      badge: 'machineService · contexte de route',
    },

    instructions: {
      stop: 'ARRÊT',
      prepare: 'PRÉPAREZ-VOUS',
      go: 'PASSEZ',
      clear: 'DÉGAGEZ',
      emergency: 'URGENCE',
    },

    counters: {
      currentInstruction: 'instruction actuelle',
      switches: 'changements',
      emergencies: 'urgences',
    },

    controls: { nextPhase: 'PHASE SUIVANTE' },

    sequence: { flashing: 'orange clignotant', normal: 'séquence 4 / 4' },

    explainer: {
      title: 'pourquoi il ne peut jamais être vert et rouge',
      bodyLead: 'La phase active est une seule chaîne. Il n’y a pas d’indicateur ',
      bodyMiddle: ' à désynchroniser de ',
      bodyTail: ' ; la branche d’urgence n’est qu’un autre chemin déclaré.',
      guardedBranch: 'branche gardée',
    },
  }))
  .provideTranslation('es-ES', _dt => ({
    common: { allMachines: 'Todas las máquinas' },

    hero: {
      kicker: '// cruce 07',
      titleLead: 'El semáforo',
      titleTail: 'decide.',
      description:
        'Cuatro fases, un solo paso. El reloj avanza el estado cada 3,2 segundos aunque nadie pulse nada — esta página es espectadora, no conductora.',
      badge: 'machineService · contexto de ruta',
    },

    instructions: {
      stop: 'ALTO',
      prepare: 'PREPÁRESE',
      go: 'PASE',
      clear: 'DESPEJE',
      emergency: 'EMERGENCIA',
    },

    counters: {
      currentInstruction: 'instrucción actual',
      switches: 'cambios',
      emergencies: 'emergencias',
    },

    controls: { nextPhase: 'SIGUIENTE FASE' },

    sequence: { flashing: 'ámbar intermitente', normal: 'secuencia 4 / 4' },

    explainer: {
      title: 'por qué nunca puede estar verde y rojo',
      bodyLead: 'La fase activa es una sola cadena. No hay ningún indicador ',
      bodyMiddle: ' que pueda desincronizarse de ',
      bodyTail: '; la rama de emergencia es solo otro camino declarado.',
      guardedBranch: 'rama protegida',
    },
  }));

export const { translate } = machine;
