import { create } from '@bemedev/i18n';

/**
 * Copy of the pomodoro example — English, French and Spanish.
 *
 * State names (`focus`, `shortBreak`, …), event names and the service messages
 * stay as they are; only the page chrome and the control labels are translated.
 */
export const machine = create(
  'machine-pomodoro',

  _dt => ({
    header: { allMachines: 'All machines', pausedNote: 'paused is a state' },

    hero: {
      kicker: '// kitchen timer',
      titleLead: 'Twenty-five',
      titleAccent: 'honest',
      titleTail: ' ticks.',
      description:
        'The clock is not an interval in the component. It is the machine counting down its own context, one delayed transition at a time.',
    },

    timer: { ticksRemaining: 'ticks remaining' },

    controls: { start: 'Start focus block', resume: 'Resume', pause: 'Pause' },

    stats: { sessions: 'sessions', focusedTicks: 'focused ticks' },

    explain: {
      title: 'why pause is not a boolean',
      lead: 'Leaving ',
      tail: ' cancels the tick timer. The paused state holds the remaining ticks until RESUME routes back to the right phase.',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', _dt => ({
    header: {
      allMachines: 'Toutes les machines',
      pausedNote: 'la pause est un état',
    },

    hero: {
      kicker: '// minuteur de cuisine',
      titleLead: 'Vingt-cinq',
      titleAccent: 'vrais',
      titleTail: ' tops.',
      description:
        'L’horloge n’est pas un intervalle dans le composant. C’est la machine qui décompte son propre contexte, une transition retardée à la fois.',
    },

    timer: { ticksRemaining: 'tops restants' },

    controls: {
      start: 'Démarrer un bloc de concentration',
      resume: 'Reprendre',
      pause: 'Pause',
    },

    stats: { sessions: 'sessions', focusedTicks: 'tops de concentration' },

    explain: {
      title: 'pourquoi la pause n’est pas un booléen',
      lead: 'Quitter ',
      tail: ' annule le minuteur de ticks. L’état de pause conserve les tops restants jusqu’à ce que RESUME renvoie vers la bonne phase.',
    },
  }))
  .provideTranslation('es-ES', _dt => ({
    header: {
      allMachines: 'Todas las máquinas',
      pausedNote: 'la pausa es un estado',
    },

    hero: {
      kicker: '// temporizador de cocina',
      titleLead: 'Veinticinco',
      titleAccent: 'tics',
      titleTail: ' honestos.',
      description:
        'El reloj no es un intervalo dentro del componente. Es la máquina descontando su propio contexto, una transición retrasada a la vez.',
    },

    timer: { ticksRemaining: 'tics restantes' },

    controls: {
      start: 'Iniciar bloque de concentración',
      resume: 'Reanudar',
      pause: 'Pausar',
    },

    stats: { sessions: 'sesiones', focusedTicks: 'tics de concentración' },

    explain: {
      title: 'por qué la pausa no es un booleano',
      lead: 'Salir de ',
      tail: ' cancela el temporizador de tics. El estado de pausa conserva los tics restantes hasta que RESUME vuelve a la fase correcta.',
    },
  }));

export const { translate } = machine;
