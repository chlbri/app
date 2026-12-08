import { create } from '@bemedev/i18n';

/**
 * Copy of the network handshake example page — English, French and Spanish.
 *
 * State names, event names, node identifiers and the messages produced by the
 * machine context stay out of the machine; only the page chrome is translated.
 */
export const machine = create(
  'machine-network',

  dt => ({
    common: { allMachines: 'All machines' },

    header: { handshake: dt('handshake · {state}') },

    hero: {
      kicker: '// uplink 42',
      titleLead: 'Success',
      titleArticle: 'or ',
      titleAccent: 'timeout.',
      description:
        'The handshake is a race. Either an event arrives before the deadline, or the delayed transition wins. Leaving the state cancels the loser.',
    },

    signal: { excellent: 'excellent', searching: 'searching', none: 'none' },

    nodes: {
      laptop: 'laptop',
      router: 'router',
      edge: 'edge',
      dns: 'dns',
      cdn: 'cdn',
    },

    diagram: { error: 'handshake deadline exceeded · error' },

    controls: { title: 'socket controls' },

    stats: { attempts: 'attempts', packets: 'packets', latency: 'latency' },

    log: {
      title: 'socket log',
      online: 'socket open · keepalive armed',
      connecting: 'deadline 2.8s · timer armed',
      error: 'timer fired · retry guarded',
      offline: 'no descriptors held',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    common: { allMachines: 'Toutes les machines' },

    header: { handshake: dt('handshake · {state}') },

    hero: {
      kicker: '// liaison 42',
      titleLead: 'Succès',
      titleArticle: 'ou ',
      titleAccent: 'expiration.',
      description:
        'Le handshake est une course. Soit un événement arrive avant l’échéance, soit la transition différée l’emporte. Quitter l’état annule le perdant.',
    },

    signal: { excellent: 'excellent', searching: 'recherche', none: 'aucun' },

    nodes: {
      laptop: 'portable',
      router: 'routeur',
      edge: 'edge',
      dns: 'dns',
      cdn: 'cdn',
    },

    diagram: { error: 'échéance du handshake dépassée · erreur' },

    controls: { title: 'contrôles du socket' },

    stats: { attempts: 'tentatives', packets: 'paquets', latency: 'latence' },

    log: {
      title: 'journal du socket',
      online: 'socket ouverte · keepalive armé',
      connecting: 'échéance 2,8 s · minuteur armé',
      error: 'minuteur déclenché · nouvelle tentative protégée',
      offline: 'aucun descripteur retenu',
    },
  }))
  .provideTranslation('es-ES', dt => ({
    common: { allMachines: 'Todas las máquinas' },

    header: { handshake: dt('handshake · {state}') },

    hero: {
      kicker: '// enlace 42',
      titleLead: 'Éxito',
      titleArticle: 'o ',
      titleAccent: 'tiempo agotado.',
      description:
        'El handshake es una carrera. O llega un evento antes del plazo, o gana la transición diferida. Salir del estado cancela al perdedor.',
    },

    signal: { excellent: 'excelente', searching: 'buscando', none: 'ninguna' },

    nodes: {
      laptop: 'portátil',
      router: 'enrutador',
      edge: 'edge',
      dns: 'dns',
      cdn: 'cdn',
    },

    diagram: { error: 'plazo del handshake superado · error' },

    controls: { title: 'controles del socket' },

    stats: { attempts: 'intentos', packets: 'paquetes', latency: 'latencia' },

    log: {
      title: 'registro del socket',
      online: 'socket abierta · keepalive armado',
      connecting: 'plazo 2,8 s · temporizador armado',
      error: 'temporizador disparado · reintento protegido',
      offline: 'sin descriptores retenidos',
    },
  }));

export const { translate } = machine;
