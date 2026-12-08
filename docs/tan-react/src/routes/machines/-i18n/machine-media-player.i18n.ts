import { create } from '@bemedev/i18n';

/**
 * Copy of the media player example page — English, French and Spanish.
 *
 * Transport state values, track metadata and the messages produced by the
 * machine context stay out of the machine; only the page chrome is translated.
 */
export const machine = create(
  'machine-media-player',

  dt => ({
    common: { allMachines: 'All machines' },

    header: { transport: dt('transport · {state}') },

    hero: {
      kicker: '// now spinning',
      titleLead: 'Music is context.',
      titleAccent: 'Playing is a state.',
    },

    art: { side: 'side a · 33 ⅓' },

    progress: { rolling: '›› rolling', held: '‖ held', stopped: '■ stopped' },

    controls: {
      previous: 'Previous track',
      play: 'Play',
      pause: 'Pause',
      stop: 'Stop',
      next: 'Next track',
      volumeDown: 'Volume down',
      volumeUp: 'Volume up',
    },

    stats: { plays: 'plays started', lastEvent: 'last event' },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    common: { allMachines: 'Toutes les machines' },

    header: { transport: dt('transport · {state}') },

    hero: {
      kicker: '// en rotation',
      titleLead: 'La musique est un contexte.',
      titleAccent: 'La lecture est un état.',
    },

    art: { side: 'face A · 33 ⅓' },

    progress: { rolling: '›› en lecture', held: '‖ en pause', stopped: '■ arrêté' },

    controls: {
      previous: 'Piste précédente',
      play: 'Lecture',
      pause: 'Pause',
      stop: 'Arrêter',
      next: 'Piste suivante',
      volumeDown: 'Baisser le volume',
      volumeUp: 'Monter le volume',
    },

    stats: { plays: 'lectures lancées', lastEvent: 'dernier événement' },
  }))
  .provideTranslation('es-ES', dt => ({
    common: { allMachines: 'Todas las máquinas' },

    header: { transport: dt('transporte · {state}') },

    hero: {
      kicker: '// girando ahora',
      titleLead: 'La música es contexto.',
      titleAccent: 'Reproducir es un estado.',
    },

    art: { side: 'cara A · 33 ⅓' },

    progress: { rolling: '›› sonando', held: '‖ en pausa', stopped: '■ detenido' },

    controls: {
      previous: 'Pista anterior',
      play: 'Reproducir',
      pause: 'Pausa',
      stop: 'Detener',
      next: 'Pista siguiente',
      volumeDown: 'Bajar el volumen',
      volumeUp: 'Subir el volumen',
    },

    stats: { plays: 'reproducciones', lastEvent: 'último evento' },
  }));

export const { translate } = machine;
