import { create } from '@bemedev/i18n';

/**
 * Copy of the checkout machine page — English, French and Spanish.
 *
 * State names (`cart`, `shipping`, `payment`, `processing`, `success`,
 * `failed`), the `STEPS` list, the receipt number, the messages coming from
 * the context and the fictional store name stay untranslated.
 */
export const machine = create(
  'machine-checkout',

  dt => ({
    nav: { allMachines: 'All machines' },

    hero: {
      badge: 'no skippable holes',
      kicker: '// order desk',
      titleLead: 'A purchase,',
      titleTail: 'in order.',
      body: 'Every step exists only after the previous one completed. The cart cannot jump to payment, and processing waits for exactly one outcome.',
    },

    summary: {
      total: 'total',
      items: dt('{count:plural}', {
        plural: { count: { one: '{?} item', other: '{?} items' } },
      }),
    },

    tracker: {
      labels: {
        cart: 'Basket',
        shipping: 'Shipping',
        payment: 'Payment',
        processing: 'Processing',
        success: 'Success',
        failed: 'Declined',
      },
    },

    shelf: {
      title: 'shelf',
      products: {
        notebook: 'Field notebook',
        pencil: 'Mechanical pencil',
        lamp: 'Desk lamp',
      },
      addToBasket: 'add to basket',
      back: 'BACK',
      next: 'NEXT',
      pay: 'PAY',
      retry: 'RETRY',
      fail: 'FAIL',
      newBasket: 'NEW BASKET',
    },

    receipt: {
      items: 'items',
      shipping: 'shipping',
      status: 'status',
      free: 'free',
      thanks: 'thank you · come again',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    nav: { allMachines: 'Toutes les machines' },

    hero: {
      badge: 'aucun raccourci possible',
      kicker: '// comptoir des commandes',
      titleLead: 'Un achat,',
      titleTail: 'dans l’ordre.',
      body: 'Chaque étape n’existe qu’une fois la précédente terminée. Le panier ne peut pas sauter au paiement, et le traitement attend exactement un résultat.',
    },

    summary: {
      total: 'total',
      items: dt('{count:plural}', {
        plural: { count: { one: '{?} article', other: '{?} articles' } },
      }),
    },

    tracker: {
      labels: {
        cart: 'Panier',
        shipping: 'Livraison',
        payment: 'Paiement',
        processing: 'Traitement',
        success: 'Succès',
        failed: 'Refusé',
      },
    },

    shelf: {
      title: 'rayon',
      products: {
        notebook: 'Carnet de terrain',
        pencil: 'Porte-mine',
        lamp: 'Lampe de bureau',
      },
      addToBasket: 'ajouter au panier',
      back: 'RETOUR',
      next: 'SUIVANT',
      pay: 'PAYER',
      retry: 'RÉESSAYER',
      fail: 'ÉCHEC',
      newBasket: 'NOUVEAU PANIER',
    },

    receipt: {
      items: 'articles',
      shipping: 'livraison',
      status: 'statut',
      free: 'gratuite',
      thanks: 'merci · à bientôt',
    },
  }))
  .provideTranslation('es-ES', dt => ({
    nav: { allMachines: 'Todas las máquinas' },

    hero: {
      badge: 'ninguna etapa omitible',
      kicker: '// mostrador de pedidos',
      titleLead: 'Una compra,',
      titleTail: 'en orden.',
      body: 'Cada paso existe solo después de que el anterior se haya completado. La cesta no puede saltar al pago y el procesamiento espera exactamente un desenlace.',
    },

    summary: {
      total: 'total',
      items: dt('{count:plural}', {
        plural: { count: { one: '{?} artículo', other: '{?} artículos' } },
      }),
    },

    tracker: {
      labels: {
        cart: 'Cesta',
        shipping: 'Envío',
        payment: 'Pago',
        processing: 'Procesamiento',
        success: 'Éxito',
        failed: 'Rechazado',
      },
    },

    shelf: {
      title: 'estantería',
      products: {
        notebook: 'Cuaderno de campo',
        pencil: 'Portaminas',
        lamp: 'Lámpara de escritorio',
      },
      addToBasket: 'añadir a la cesta',
      back: 'ATRÁS',
      next: 'SIGUIENTE',
      pay: 'PAGAR',
      retry: 'REINTENTAR',
      fail: 'FALLO',
      newBasket: 'NUEVA CESTA',
    },

    receipt: {
      items: 'artículos',
      shipping: 'envío',
      status: 'estado',
      free: 'gratis',
      thanks: 'gracias · vuelve pronto',
    },
  }));

export const { translate } = machine;
