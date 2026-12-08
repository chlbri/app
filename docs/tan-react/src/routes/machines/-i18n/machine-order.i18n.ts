import { create } from '@bemedev/i18n';

/**
 * Copy of the order fulfilment example — English, French and Spanish.
 *
 * Machine states, events and the parcel messages produced by the service
 * context are left untouched; only the page chrome and the milestone labels
 * are translated here.
 */
export const machine = create(
  'machine-order',

  _dt => ({
    header: {
      allMachines: 'All machines',
      tracking: 'tracking',
      kicker: '// fulfilment line',
    },

    hero: {
      titleLine1: 'Every stop',
      titleLead: 'is a ',
      titleState: 'state',
      titleTail: '.',
      description:
        'The parcel cannot skip the packing table. Delays push it forward on their own, and the manual buttons send the same transitions.',
      observedMoves: 'observed moves',
    },

    steps: {
      placed: 'Placed',
      picking: 'Picking',
      packed: 'Packed',
      shipped: 'Shipped',
      delivered: 'Delivered',
    },

    log: {
      title: 'parcel log',
      currentState: 'current state',
      afterPick: 'after PICK',
      afterPack: 'after PACK',
      afterShip: 'after SHIP',
      afterDeliver: 'after DELIVER',
      fired: 'fired',
      armed: 'armed',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', _dt => ({
    header: {
      allMachines: 'Toutes les machines',
      tracking: 'suivi',
      kicker: '// chaîne d’expédition',
    },

    hero: {
      titleLine1: 'Chaque étape',
      titleLead: 'est un ',
      titleState: 'état',
      titleTail: '.',
      description:
        'Le colis ne peut pas sauter la table d’emballage. Les délais le font avancer d’eux-mêmes, et les boutons manuels envoient les mêmes transitions.',
      observedMoves: 'mouvements observés',
    },

    steps: {
      placed: 'Enregistrée',
      picking: 'En préparation',
      packed: 'Emballée',
      shipped: 'Expédiée',
      delivered: 'Livrée',
    },

    log: {
      title: 'journal du colis',
      currentState: 'état courant',
      afterPick: 'après PICK',
      afterPack: 'après PACK',
      afterShip: 'après SHIP',
      afterDeliver: 'après DELIVER',
      fired: 'déclenchée',
      armed: 'armée',
    },
  }))
  .provideTranslation('es-ES', _dt => ({
    header: {
      allMachines: 'Todas las máquinas',
      tracking: 'seguimiento',
      kicker: '// línea de cumplimiento',
    },

    hero: {
      titleLine1: 'Cada parada',
      titleLead: 'es un ',
      titleState: 'estado',
      titleTail: '.',
      description:
        'El paquete no puede saltarse la mesa de embalaje. Los retrasos lo hacen avanzar solos, y los botones manuales envían las mismas transiciones.',
      observedMoves: 'movimientos observados',
    },

    steps: {
      placed: 'Registrado',
      picking: 'En preparación',
      packed: 'Embalado',
      shipped: 'Enviado',
      delivered: 'Entregado',
    },

    log: {
      title: 'registro del paquete',
      currentState: 'estado actual',
      afterPick: 'tras PICK',
      afterPack: 'tras PACK',
      afterShip: 'tras SHIP',
      afterDeliver: 'tras DELIVER',
      fired: 'disparada',
      armed: 'armada',
    },
  }));

export const { translate } = machine;
