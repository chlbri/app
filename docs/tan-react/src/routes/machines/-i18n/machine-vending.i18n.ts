import { create } from '@bemedev/i18n';

/**
 * Copy of the vending example page — English, French and Spanish.
 *
 * State names, event names and the machine messages held in context stay out
 * of the machine. Product names are catalogue data sent as event payloads, so
 * they are left untouched too.
 */
export const machine = create(
  'machine-vending',

  _dt => ({
    common: { allMachines: 'All machines' },

    hero: {
      kicker: '// slot 4-C',
      titleLead: 'Vending',
      titleTail: ' machine',
      description:
        'Insert credit. The machine refuses a selection only when the price guard says no — the UI does not decide for it.',
      badge: 'credit → selection → drop',
    },

    credit: { label: 'credit' },

    selection: { label: 'selection' },

    transaction: { label: 'transaction', purchases: 'purchases' },

    controls: { label: 'controls', ack: 'ACK / RESUME', cancel: 'CANCEL / REFUND' },

    guard: {
      title: 'the guard',
      bodyMiddle:
        ' reads the SELECT payload and the current credit. The fallback transition leads to a real ',
      bodyTail: ' state, not a toast.',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', _dt => ({
    common: { allMachines: 'Toutes les machines' },

    hero: {
      kicker: '// emplacement 4-C',
      titleLead: 'Distributeur',
      titleTail: ' automatique',
      description:
        'Insérez du crédit. La machine ne refuse une sélection que lorsque la garde de prix dit non — l’interface ne décide pas à sa place.',
      badge: 'crédit → sélection → distribution',
    },

    credit: { label: 'crédit' },

    selection: { label: 'sélection' },

    transaction: { label: 'transaction', purchases: 'achats' },

    controls: {
      label: 'commandes',
      ack: 'ACK / REPRENDRE',
      cancel: 'CANCEL / REMBOURSER',
    },

    guard: {
      title: 'la garde',
      bodyMiddle:
        ' lit la charge utile SELECT et le crédit courant. La transition de repli mène à un véritable état ',
      bodyTail: ', pas à un toast.',
    },
  }))
  .provideTranslation('es-ES', _dt => ({
    common: { allMachines: 'Todas las máquinas' },

    hero: {
      kicker: '// ranura 4-C',
      titleLead: 'Máquina',
      titleTail: ' expendedora',
      description:
        'Inserta crédito. La máquina solo rechaza una selección cuando la guarda de precio dice que no — la interfaz no decide por ella.',
      badge: 'crédito → selección → entrega',
    },

    credit: { label: 'crédito' },

    selection: { label: 'selección' },

    transaction: { label: 'transacción', purchases: 'compras' },

    controls: {
      label: 'controles',
      ack: 'ACK / REANUDAR',
      cancel: 'CANCEL / REEMBOLSAR',
    },

    guard: {
      title: 'la guarda',
      bodyMiddle:
        ' lee el payload SELECT y el crédito actual. La transición de reserva lleva a un estado ',
      bodyTail: ' real, no a un toast.',
    },
  }));

export const { translate } = machine;
