import { create } from '@bemedev/i18n';

/**
 * Copy of the ATM machine page — English, French and Spanish.
 *
 * State names (`locked`, `dispensing`), guard names, guard expressions, event
 * names and the live values coming from the service context stay out of the
 * machine on purpose. The terminal header keeps the fictional bank name.
 */
export const machine = create(
  'machine-atm',

  _dt => ({
    nav: { allMachines: 'All machines' },

    hero: {
      badge: 'secure terminal / local demo',
      kicker: '// branch 0247',
      titleLead: 'AUTH ',
      titleTail: ' CASH',
      bodyLead:
        'The card reader, the PIN pad and the cash dispenser are one machine. Three wrong PINs do not show an error toast — they move the session to a terminal ',
      bodyLocked: 'locked',
      bodyTail: ' state.',
    },

    terminal: {
      cardRetained: 'CARD RETAINED',
      welcome: 'WELCOME',
      attempts: 'attempts',
      staged: 'staged',
      session: 'session',
      sessionOpen: 'open',
      pinPlaceholder: 'PIN ____',
      insertCard: 'INSERT CARD',
      keypad: 'keypad',
      cash: 'cash',
      ejectCard: 'EJECT CARD',
    },

    guards: {
      title: 'guard map',
      demoLead: 'Demo PIN: ',
      demoTail: '. The balance starts at €240.',
    },

    delay: {
      title: 'dispense delay',
      bodyLead: 'Withdrawals enter ',
      bodyState: 'dispensing',
      bodyTail:
        ' for 1.1 seconds. The balance only changes when that delayed transition fires.',
      cancel: 'cancel session',
    },

    locked: {
      title: 'terminal blocked',
      body: 'Three wrong PINs retained the card. Reset the terminal to clear the session and start again.',
      reset: 'RESET TERMINAL',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', _dt => ({
    nav: { allMachines: 'Toutes les machines' },

    hero: {
      badge: 'terminal sécurisé / démo locale',
      kicker: '// branche 0247',
      titleLead: 'AUTH ',
      titleTail: ' ESPÈCES',
      bodyLead:
        'Le lecteur de carte, le clavier du PIN et le distributeur de billets ne font qu’une seule machine. Trois codes PIN erronés n’affichent pas de toast d’erreur — ils font basculer la session dans un état terminal ',
      bodyLocked: 'locked',
      bodyTail: '.',
    },

    terminal: {
      cardRetained: 'CARTE RETENUE',
      welcome: 'BIENVENUE',
      attempts: 'essais',
      staged: 'en attente',
      session: 'session',
      sessionOpen: 'ouverte',
      pinPlaceholder: 'PIN ____',
      insertCard: 'INSÉRER LA CARTE',
      keypad: 'clavier',
      cash: 'espèces',
      ejectCard: 'ÉJECTER LA CARTE',
    },

    guards: {
      title: 'carte des gardes',
      demoLead: 'Code PIN de démo : ',
      demoTail: '. Le solde de départ est de 240 €.',
    },

    delay: {
      title: 'délai de distribution',
      bodyLead: 'Les retraits passent par ',
      bodyState: 'dispensing',
      bodyTail:
        ' pendant 1,1 seconde. Le solde ne change que lorsque cette transition différée se déclenche.',
      cancel: 'annuler la session',
    },

    locked: {
      title: 'terminal bloqué',
      body: 'Trois codes PIN erronés ont retenu la carte. Réinitialisez le terminal pour effacer la session et recommencer.',
      reset: 'RÉINITIALISER LE TERMINAL',
    },
  }))
  .provideTranslation('es-ES', _dt => ({
    nav: { allMachines: 'Todas las máquinas' },

    hero: {
      badge: 'terminal seguro / demo local',
      kicker: '// sucursal 0247',
      titleLead: 'AUTH ',
      titleTail: ' EFECTIVO',
      bodyLead:
        'El lector de tarjetas, el teclado del PIN y el dispensador de efectivo son una sola máquina. Tres PIN incorrectos no muestran un aviso de error: mueven la sesión a un estado terminal ',
      bodyLocked: 'locked',
      bodyTail: '.',
    },

    terminal: {
      cardRetained: 'TARJETA RETENIDA',
      welcome: 'BIENVENIDO',
      attempts: 'intentos',
      staged: 'pendiente',
      session: 'sesión',
      sessionOpen: 'abierta',
      pinPlaceholder: 'PIN ____',
      insertCard: 'INSERTAR TARJETA',
      keypad: 'teclado',
      cash: 'efectivo',
      ejectCard: 'EXPULSAR TARJETA',
    },

    guards: {
      title: 'mapa de guardas',
      demoLead: 'PIN de demostración: ',
      demoTail: '. El saldo inicial es de 240 €.',
    },

    delay: {
      title: 'retardo de dispensación',
      bodyLead: 'Los retiros pasan por ',
      bodyState: 'dispensing',
      bodyTail:
        ' durante 1,1 segundos. El saldo solo cambia cuando se dispara esa transición diferida.',
      cancel: 'cancelar la sesión',
    },

    locked: {
      title: 'terminal bloqueado',
      body: 'Tres PIN incorrectos han retenido la tarjeta. Reinicia el terminal para borrar la sesión y empezar de nuevo.',
      reset: 'REINICIAR TERMINAL',
    },
  }));

export const { translate } = machine;
