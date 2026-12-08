import { create } from '@bemedev/i18n';

/**
 * Copy of the machine gallery — English, French and Spanish.
 *
 * The base config (`en`) defines every key; the other locales mirror the same
 * tree and formatter markers. State names, event names and raw configuration
 * keywords stay untranslated on purpose.
 */
export const machine = create(
  'machines',

  dt => ({
    gallery: {
      kicker: '// examples / machine gallery',
      titleLead: 'Twenty machines.',
      titleAccent: 'Twenty ways',
      titleTail: ' to be explicit.',
      description:
        'Every page below is a real interpreter created in its route context. The machine defines what can happen; the page is only one projection of that truth. The visuals change with the subject — the semantics never do.',
      theoryLead: 'If you want the theory behind a page, the ',
      handbook: 'handbook',
      theoryMiddle:
        ' walks through each machine; if you want the bigger picture, the ',
      overview: 'overview',
      theoryTail: ' traces how a contract becomes an app.',
    },

    stats: {
      machines: dt('{machines:number} machines · {states:number} states'),
      events: dt('{count:number} typed events'),
      routeOwned: 'route-owned service in context',
    },

    filters: { all: dt('All · {count:number}') },

    card: {
      open: 'Open machine',
      explanation: 'Explanation',
      states: dt('{count:number} states'),
      events: dt('{count:number} events'),
    },

    aside: {
      kicker: '// how to read the gallery',
      title: 'Each page is a different projection, one same runtime.',
      bodyApiLead: 'Controls use the honest API: ',
      bodyApiMiddle: ', ',
      bodyApiTail:
        ' selectors and guards. No local state imitates the machine; if a button looks unavailable, the active state does not declare the event.',
      quizLead: 'That honesty is also the quickest way to test yourself: keep the ',
      qa: 'Q&A',
      quizMiddle: ' open for the short answers, or take the ',
      quiz: 'quiz',
      quizTail: ' and predict the next state before you click.',
    },

    families: {
      motion: {
        label: 'Motion & infrastructure',
        kicker: '// 01 — things that move',
        description:
          'Traffic, cabins, gates and flying machines. Their philosophy is timing, direction and physical preconditions.',
      },
      commerce: {
        label: 'Commerce',
        kicker: '// 02 — things that trade',
        description:
          'Credit, baskets and parcels. Each step has a price, a guard and a receipt that cannot be forged by a boolean.',
      },
      domestic: {
        label: 'Home & hardware',
        kicker: '// 03 — things at home',
        description:
          'Appliances and rooms. The interesting part is not the interface, it is the safe sequence hiding underneath.',
      },
      software: {
        label: 'Software',
        kicker: '// 04 — things that connect',
        description:
          'Sessions, sockets, players and forms. The machine is the protocol; the UI is only one projection of it.',
      },
      play: {
        label: 'Time & play',
        kicker: '// 05 — things that feel',
        description:
          'Timers and characters. Behaviour has rhythm, stamina and consequences — all expressed as states.',
      },
    },

    titles: {
      'traffic-light': 'Traffic light',
      vending: 'Vending machine',
      coffee: 'Coffee machine',
      atm: 'ATM',
      elevator: 'Elevator',
      thermostat: 'Thermostat',
      'garage-door': 'Garage door',
      auth: 'Authentication',
      checkout: 'Checkout',
      'media-player': 'Media player',
      rocket: 'Rocket launch',
      character: 'Game character',
      order: 'Order fulfilment',
      pomodoro: 'Pomodoro',
      'door-lock': 'Door lock',
      network: 'Network handshake',
      washing: 'Washing machine',
      wizard: 'Form wizard',
      'desk-lamp': 'Desk lamp',
      kanban: 'Kanban ticket',
    },

    taglines: {
      'traffic-light': 'The clock owns the state.',
      vending: 'Money is context, purchase is a path.',
      coffee: 'A recipe is a nested journey.',
      atm: 'Authorisation is a gate.',
      elevator: 'Direction is a state, not a sign.',
      thermostat: 'Request and reality are two values.',
      'garage-door': 'Motion has a direction, and it can reverse.',
      auth: 'The network is an event source.',
      checkout: 'No skippable holes in a purchase.',
      'media-player': 'Transport is a state, metadata is context.',
      rocket: 'Countdown decrements itself.',
      character: 'Being alive is a parent state.',
      order: 'Progress is a chain of states.',
      pomodoro: 'Time is data in motion.',
      'door-lock': 'No partially open state.',
      network: 'A race between an event and a timeout.',
      washing: 'A program is a linear sequence.',
      wizard: 'A step is a state, validation a guard.',
      'desk-lamp': 'One switch, five brightness states.',
      kanban: 'The board is the transition map.',
    },

    descriptions: {
      'traffic-light':
        'A four-phase intersection with delayed transitions, a blinking emergency branch and tags that describe right-of-way.',
      vending:
        'Coins accumulate through assign actions; a selection only dispenses when the price guard passes; the drop is a real delayed transition.',
      coffee:
        'Brewing is compound: grinding, extracting, pouring. Cancelling leaves the parent, discards the journey and shakes the cup. Drinking retires the cup for three seconds before it returns empty.',
      atm: 'A PIN payload opens the menu, three wrong attempts lock the card, and withdrawals pass a balance guard before the dispense delay.',
      elevator:
        'The cabin is moving up, moving down, waiting with open doors or idle. Calls are retargeted through context and arrivals are delayed.',
      thermostat:
        'The target and the current temperature are separate context fields. Heating and cooling are states, and a delayed reach transition settles the room.',
      'garage-door':
        'Opening and closing are distinct states, each followed by a delayed arrival. Pressing the opposite button mid-travel reverses the door instead of toggling a boolean.',
      auth: 'Signing in waits for exactly one of success or failure. Retrying is a guarded loop with a finite budget.',
      checkout:
        'Cart, shipping, payment, processing. The cart cannot ship while empty, and processing waits for one external outcome.',
      'media-player':
        'Playing, paused and stopped are distinct states. The track index and volume ride in context and the queue advances by itself.',
      rocket:
        'A T-minus counter is context in motion. An always guard watches for zero, and abort is only possible until ignition.',
      character:
        'Idle, moving, jumping and attacking are children of alive; the shared hit transition lives on the parent and can kill the whole tree.',
      order:
        'Placed, picking, packed, shipped, delivered. Every warehouse step exists only after the previous one, and time can drive it too.',
      pomodoro:
        'A real countdown through delayed transitions that re-enter the phase, an always phase switch, and pause as a state rather than a boolean.',
      'door-lock':
        'Locked, unlocked, open, alarm. A code is payload data, the guard compares it with the secret, and three failures trigger the alarm.',
      network:
        'Connecting succeeds on success or fails on the delayed timeout transition. Leaving the state cancels the losing timer.',
      washing:
        'Wash, rinse, spin. The drum cannot skip a phase, and a door guard turns a boolean precondition into a structural rule.',
      wizard:
        'The form cannot skip ahead because NEXT is refused until the active step is valid. Submit exists only in review.',
      'desk-lamp':
        'A single TOGGLE event cycles off, low, medium, high and max, while OFF is a direct escape from any lit position. Brightness is the state itself.',
      kanban:
        'A card cannot jump from backlog to done. Blocking is a branch that only returns to progress, and review is a real gate.',
    },

    concepts: {
      'traffic-light': ['after', 'tags', 'nested branch'],
      vending: ['payloads', 'guards', 'assign'],
      coffee: ['nested states', 'after', 'guards'],
      atm: ['payload guards', 'security path', 'after'],
      elevator: ['direction guards', 'payloads', 'after'],
      thermostat: ['context', 'guards', 'after'],
      'garage-door': ['after', 'reversal', 'tags'],
      auth: ['guarded retries', 'payloads', 'event source'],
      checkout: ['funnel', 'guards', 'after'],
      'media-player': ['root transitions', 'after', 'assign'],
      rocket: ['always', 'self transitions', 'guards'],
      character: ['hierarchy', 'entry actions', 'guards'],
      order: ['pipeline', 'after', 'context'],
      pomodoro: ['delayed transitions', 'always', 'pause state'],
      'door-lock': ['payload guards', 'branching', 'attempts', 'context buffer'],
      network: ['after', 'retries', 'timers'],
      washing: ['sequence', 'guards', 'after'],
      wizard: ['guards', 'payloads', 'linear flow'],
      'desk-lamp': ['cycle', 'tags', 'states'],
      kanban: ['columns', 'branching', 'workflow'],
    },

    config: {
      aria: 'Machine configuration',
      label: 'Machine config',
      jsonAria: 'Machine configuration JSON',
    },

    footer: {
      navAria: 'Machine gallery navigation',
      how: 'How this machine works ?',
      previous: 'Previous machine',
      next: 'Next machine',
      all: 'All twenty machines',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    gallery: {
      kicker: '// exemples / galerie de machines',
      titleLead: 'Vingt machines.',
      titleAccent: 'Vingt façons',
      titleTail: ' d’être explicite.',
      description:
        'Chaque page ci-dessous est un véritable interpréteur créé dans le contexte de sa route. La machine définit ce qui peut arriver ; la page n’est qu’une projection de cette vérité. Les visuels changent avec le sujet — la sémantique, jamais.',
      theoryLead: 'Si vous cherchez la théorie derrière une page, le ',
      handbook: 'manuel',
      theoryMiddle: ' détaille chaque machine ; pour prendre de la hauteur, l’',
      overview: 'aperçu',
      theoryTail: ' montre comment un contrat devient une application.',
    },

    stats: {
      machines: dt('{machines:number} machines · {states:number} états'),
      events: dt('{count:number} événements typés'),
      routeOwned: 'service possédé par la route, dans le contexte',
    },

    filters: { all: dt('Toutes · {count:number}') },

    card: {
      open: 'Ouvrir la machine',
      explanation: 'Explication',
      states: dt('{count:number} états'),
      events: dt('{count:number} événements'),
    },

    aside: {
      kicker: '// comment lire la galerie',
      title: 'Chaque page est une projection différente, un même runtime.',
      bodyApiLead: 'Les contrôles utilisent l’API honnête : ',
      bodyApiMiddle: ', ',
      bodyApiTail:
        ' les sélecteurs et les gardes. Aucun état local n’imite la machine ; si un bouton semble indisponible, l’état actif ne déclare pas l’événement.',
      quizLead:
        'Cette honnêteté est aussi le moyen le plus rapide de vous tester : gardez la ',
      qa: 'FAQ',
      quizMiddle: ' ouverte pour les réponses courtes, ou lancez le ',
      quiz: 'quiz',
      quizTail: ' et prédisez l’état suivant avant de cliquer.',
    },

    families: {
      motion: {
        label: 'Mouvement et infrastructure',
        kicker: '// 01 — les choses qui bougent',
        description:
          'Circulation, cabines, portails et engins volants. Leur philosophie, c’est le timing, la direction et les préconditions physiques.',
      },
      commerce: {
        label: 'Commerce',
        kicker: '// 02 — les choses qui commercent',
        description:
          'Crédit, paniers et colis. Chaque étape a un prix, une garde et un reçu qu’un booléen ne peut pas falsifier.',
      },
      domestic: {
        label: 'Maison et matériel',
        kicker: '// 03 — les choses à la maison',
        description:
          'Appareils et pièces. L’intérêt n’est pas l’interface, c’est la séquence sûre qui se cache dessous.',
      },
      software: {
        label: 'Logiciel',
        kicker: '// 04 — les choses qui se connectent',
        description:
          'Sessions, sockets, lecteurs et formulaires. La machine est le protocole ; l’interface n’en est qu’une projection.',
      },
      play: {
        label: 'Temps et jeu',
        kicker: '// 05 — les choses qui ressentent',
        description:
          'Minuteurs et personnages. Le comportement a un rythme, une endurance et des conséquences — tout est exprimé en états.',
      },
    },

    titles: {
      'traffic-light': 'Feu de circulation',
      vending: 'Distributeur automatique',
      coffee: 'Machine à café',
      atm: 'Distributeur de billets',
      elevator: 'Ascenseur',
      thermostat: 'Thermostat',
      'garage-door': 'Porte de garage',
      auth: 'Authentification',
      checkout: 'Paiement',
      'media-player': 'Lecteur multimédia',
      rocket: 'Lancement de fusée',
      character: 'Personnage de jeu',
      order: 'Préparation de commande',
      pomodoro: 'Pomodoro',
      'door-lock': 'Serrure de porte',
      network: 'Poignée de main réseau',
      washing: 'Machine à laver',
      wizard: 'Assistant de formulaire',
      'desk-lamp': 'Lampe de bureau',
      kanban: 'Ticket Kanban',
    },

    taglines: {
      'traffic-light': 'L’horloge possède l’état.',
      vending: 'L’argent est le contexte, l’achat est un chemin.',
      coffee: 'Une recette est un voyage imbriqué.',
      atm: 'L’autorisation est une porte.',
      elevator: 'La direction est un état, pas un panneau.',
      thermostat: 'La demande et la réalité sont deux valeurs.',
      'garage-door': 'Le mouvement a une direction, et il peut s’inverser.',
      auth: 'Le réseau est une source d’événements.',
      checkout: 'Aucune étape sautable dans un achat.',
      'media-player': 'Le transport est un état, les métadonnées sont le contexte.',
      rocket: 'Le compte à rebours se décrémente lui-même.',
      character: 'Être vivant est un état parent.',
      order: 'La progression est une chaîne d’états.',
      pomodoro: 'Le temps est une donnée en mouvement.',
      'door-lock': 'Aucun état entrouvert.',
      network: 'Une course entre un événement et un délai.',
      washing: 'Un programme est une séquence linéaire.',
      wizard: 'Une étape est un état, la validation une garde.',
      'desk-lamp': 'Un interrupteur, cinq états de luminosité.',
      kanban: 'Le tableau est la carte des transitions.',
    },

    descriptions: {
      'traffic-light':
        'Une intersection à quatre phases avec des transitions différées, une branche d’urgence clignotante et des tags qui décrivent la priorité.',
      vending:
        'Les pièces s’accumulent via des actions assign ; une sélection ne distribue que si la garde de prix passe ; la chute est une véritable transition différée.',
      coffee:
        'L’infusion est composée : mouture, extraction, versement. Annuler quitte le parent, abandonne le voyage et secoue la tasse. Boire met la tasse de côté pendant trois secondes avant qu’elle ne revienne vide.',
      atm: 'Une charge utile de PIN ouvre le menu, trois tentatives erronées verrouillent la carte, et les retraits passent une garde de solde avant le délai de distribution.',
      elevator:
        'La cabine monte, descend, attend portes ouvertes ou est à l’arrêt. Les appels sont redirigés via le contexte et les arrivées sont différées.',
      thermostat:
        'La température cible et la température actuelle sont deux champs de contexte distincts. Chauffer et refroidir sont des états, et une transition différée d’atteinte stabilise la pièce.',
      'garage-door':
        'Ouvrir et fermer sont des états distincts, chacun suivi d’une arrivée différée. Appuyer sur le bouton opposé en cours de course inverse la porte au lieu de basculer un booléen.',
      auth: 'La connexion attend exactement un succès ou un échec. Réessayer est une boucle gardée avec un budget fini.',
      checkout:
        'Panier, livraison, paiement, traitement. Le panier ne peut pas être expédié vide, et le traitement attend un unique résultat externe.',
      'media-player':
        'Lecture, pause et arrêt sont des états distincts. L’index de piste et le volume voyagent dans le contexte et la file avance d’elle-même.',
      rocket:
        'Un compteur T-moins est un contexte en mouvement. Une garde always surveille le zéro, et l’abandon n’est possible que jusqu’à l’allumage.',
      character:
        'Immobile, en mouvement, en saut et en attaque sont des enfants de vivant ; la transition de coup partagée vit sur le parent et peut tuer tout l’arbre.',
      order:
        'Passée, en prélèvement, emballée, expédiée, livrée. Chaque étape d’entrepôt n’existe qu’après la précédente, et le temps peut aussi la piloter.',
      pomodoro:
        'Un vrai compte à rebours via des transitions différées qui réentrent dans la phase, un changement de phase always, et la pause comme un état plutôt qu’un booléen.',
      'door-lock':
        'Verrouillée, déverrouillée, ouverte, alarme. Un code est une donnée de charge utile, la garde le compare au secret, et trois échecs déclenchent l’alarme.',
      network:
        'La connexion réussit sur succès ou échoue sur la transition de délai différée. Quitter l’état annule le minuteur perdant.',
      washing:
        'Laver, rincer, essorer. Le tambour ne peut pas sauter une phase, et une garde de porte transforme une précondition booléenne en règle structurelle.',
      wizard:
        'Le formulaire ne peut pas avancer car NEXT est refusé tant que l’étape active n’est pas valide. Soumettre n’existe qu’à la relecture.',
      'desk-lamp':
        'Un unique événement TOGGLE fait défiler éteinte, faible, moyenne, forte et maximale, tandis que OFF est une sortie directe depuis toute position allumée. La luminosité est l’état lui-même.',
      kanban:
        'Une carte ne peut pas sauter du backlog à terminé. Le blocage est une branche qui ne revient qu’en cours, et la relecture est une véritable porte.',
    },

    concepts: {
      'traffic-light': ['after', 'tags', 'branche imbriquée'],
      vending: ['payloads', 'guards', 'assign'],
      coffee: ['nested states', 'after', 'guards'],
      atm: ['gardes sur payload', 'parcours de sécurité', 'after'],
      elevator: ['gardes de direction', 'payloads', 'after'],
      thermostat: ['context', 'guards', 'after'],
      'garage-door': ['after', 'inversion', 'tags'],
      auth: ['nouvelles tentatives gardées', 'payloads', 'source d’événements'],
      checkout: ['funnel', 'guards', 'after'],
      'media-player': ['root transitions', 'after', 'assign'],
      rocket: ['always', 'self transitions', 'guards'],
      character: ['hierarchy', 'entry actions', 'guards'],
      order: ['pipeline', 'after', 'context'],
      pomodoro: ['transitions différées', 'always', 'état de pause'],
      'door-lock': [
        'gardes sur payload',
        'branchement',
        'tentatives',
        'tampon de contexte',
      ],
      network: ['after', 'nouvelles tentatives', 'minuteurs'],
      washing: ['sequence', 'guards', 'after'],
      wizard: ['guards', 'payloads', 'flux linéaire'],
      'desk-lamp': ['cycle', 'tags', 'états'],
      kanban: ['colonnes', 'branchement', 'workflow'],
    },

    config: {
      aria: 'Configuration de la machine',
      label: 'Config de la machine',
      jsonAria: 'JSON de configuration de la machine',
    },

    footer: {
      navAria: 'Navigation de la galerie de machines',
      how: 'Comment fonctionne cette machine ?',
      previous: 'Machine précédente',
      next: 'Machine suivante',
      all: 'Les vingt machines',
    },
  }))
  .provideTranslation('es-ES', dt => ({
    gallery: {
      kicker: '// ejemplos / galería de máquinas',
      titleLead: 'Veinte máquinas.',
      titleAccent: 'Veinte formas',
      titleTail: ' de ser explícito.',
      description:
        'Cada página de abajo es un intérprete real creado en el contexto de su ruta. La máquina define lo que puede ocurrir; la página es solo una proyección de esa verdad. Los visuales cambian con el tema — la semántica, nunca.',
      theoryLead: 'Si buscas la teoría detrás de una página, el ',
      handbook: 'manual',
      theoryMiddle: ' recorre cada máquina; si quieres la imagen completa, la ',
      overview: 'visión general',
      theoryTail: ' muestra cómo un contrato se convierte en una aplicación.',
    },

    stats: {
      machines: dt('{machines:number} máquinas · {states:number} estados'),
      events: dt('{count:number} eventos tipados'),
      routeOwned: 'servicio propiedad de la ruta, en el contexto',
    },

    filters: { all: dt('Todas · {count:number}') },

    card: {
      open: 'Abrir la máquina',
      explanation: 'Explicación',
      states: dt('{count:number} estados'),
      events: dt('{count:number} eventos'),
    },

    aside: {
      kicker: '// cómo leer la galería',
      title: 'Cada página es una proyección distinta, un mismo runtime.',
      bodyApiLead: 'Los controles usan la API honesta: ',
      bodyApiMiddle: ', ',
      bodyApiTail:
        ' selectores y guardas. Ningún estado local imita la máquina; si un botón parece no disponible, el estado activo no declara el evento.',
      quizLead:
        'Esa honestidad también es la forma más rápida de ponerte a prueba: mantén abierta la ',
      qa: 'FAQ',
      quizMiddle: ' para las respuestas cortas, o haz el ',
      quiz: 'cuestionario',
      quizTail: ' y predice el siguiente estado antes de hacer clic.',
    },

    families: {
      motion: {
        label: 'Movimiento e infraestructura',
        kicker: '// 01 — cosas que se mueven',
        description:
          'Tráfico, cabinas, portones y máquinas voladoras. Su filosofía son los tiempos, la dirección y las precondiciones físicas.',
      },
      commerce: {
        label: 'Comercio',
        kicker: '// 02 — cosas que comercian',
        description:
          'Crédito, cestas y paquetes. Cada paso tiene un precio, una guarda y un recibo que un booleano no puede falsificar.',
      },
      domestic: {
        label: 'Hogar y hardware',
        kicker: '// 03 — cosas de casa',
        description:
          'Electrodomésticos y habitaciones. Lo interesante no es la interfaz, sino la secuencia segura que se esconde debajo.',
      },
      software: {
        label: 'Software',
        kicker: '// 04 — cosas que se conectan',
        description:
          'Sesiones, sockets, reproductores y formularios. La máquina es el protocolo; la interfaz es solo una proyección de él.',
      },
      play: {
        label: 'Tiempo y juego',
        kicker: '// 05 — cosas que sienten',
        description:
          'Temporizadores y personajes. El comportamiento tiene ritmo, resistencia y consecuencias — todo expresado como estados.',
      },
    },

    titles: {
      'traffic-light': 'Semáforo',
      vending: 'Máquina expendedora',
      coffee: 'Cafetera',
      atm: 'Cajero automático',
      elevator: 'Ascensor',
      thermostat: 'Termostato',
      'garage-door': 'Puerta de garaje',
      auth: 'Autenticación',
      checkout: 'Pago',
      'media-player': 'Reproductor multimedia',
      rocket: 'Lanzamiento de cohete',
      character: 'Personaje de juego',
      order: 'Preparación de pedidos',
      pomodoro: 'Pomodoro',
      'door-lock': 'Cerradura',
      network: 'Negociación de red',
      washing: 'Lavadora',
      wizard: 'Asistente de formulario',
      'desk-lamp': 'Lámpara de escritorio',
      kanban: 'Ticket Kanban',
    },

    taglines: {
      'traffic-light': 'El reloj es dueño del estado.',
      vending: 'El dinero es contexto, la compra es un camino.',
      coffee: 'Una receta es un viaje anidado.',
      atm: 'La autorización es una puerta.',
      elevator: 'La dirección es un estado, no un letrero.',
      thermostat: 'La petición y la realidad son dos valores.',
      'garage-door': 'El movimiento tiene dirección, y puede invertirse.',
      auth: 'La red es una fuente de eventos.',
      checkout: 'Ningún hueco saltable en una compra.',
      'media-player': 'El transporte es un estado, los metadatos son contexto.',
      rocket: 'La cuenta atrás se decrementa sola.',
      character: 'Estar vivo es un estado padre.',
      order: 'El progreso es una cadena de estados.',
      pomodoro: 'El tiempo es un dato en movimiento.',
      'door-lock': 'Ningún estado entreabierto.',
      network: 'Una carrera entre un evento y un tiempo de espera.',
      washing: 'Un programa es una secuencia lineal.',
      wizard: 'Un paso es un estado, la validación una guarda.',
      'desk-lamp': 'Un interruptor, cinco estados de brillo.',
      kanban: 'El tablero es el mapa de transiciones.',
    },

    descriptions: {
      'traffic-light':
        'Una intersección de cuatro fases con transiciones retardadas, una rama de emergencia intermitente y etiquetas que describen la prioridad.',
      vending:
        'Las monedas se acumulan mediante acciones assign; una selección solo dispensa cuando pasa la guarda de precio; la caída es una transición retardada real.',
      coffee:
        'La preparación es compuesta: molienda, extracción, vertido. Cancelar abandona el padre, descarta el recorrido y agita la taza. Beber retira la taza durante tres segundos antes de que vuelva vacía.',
      atm: 'Una carga útil de PIN abre el menú, tres intentos erróneos bloquean la tarjeta y las retiradas pasan una guarda de saldo antes del retardo de dispensación.',
      elevator:
        'La cabina sube, baja, espera con las puertas abiertas o está parada. Las llamadas se redirigen mediante el contexto y las llegadas son retardadas.',
      thermostat:
        'La temperatura objetivo y la actual son campos de contexto separados. Calentar y enfriar son estados, y una transición retardada de alcance estabiliza la habitación.',
      'garage-door':
        'Abrir y cerrar son estados distintos, cada uno seguido de una llegada retardada. Pulsar el botón opuesto a mitad de recorrido invierte la puerta en lugar de alternar un booleano.',
      auth: 'Iniciar sesión espera exactamente un éxito o un fallo. Reintentar es un bucle con guarda y un presupuesto finito.',
      checkout:
        'Cesta, envío, pago, procesamiento. La cesta no puede enviarse vacía, y el procesamiento espera un único resultado externo.',
      'media-player':
        'Reproduciendo, en pausa y detenido son estados distintos. El índice de pista y el volumen viajan en el contexto y la cola avanza sola.',
      rocket:
        'Un contador T-menos es contexto en movimiento. Una guarda always vigila el cero, y el aborto solo es posible hasta el encendido.',
      character:
        'Quieto, en movimiento, saltando y atacando son hijos de vivo; la transición de golpe compartida vive en el padre y puede matar todo el árbol.',
      order:
        'Realizado, en recogida, empaquetado, enviado, entregado. Cada paso de almacén solo existe después del anterior, y el tiempo también puede impulsarlo.',
      pomodoro:
        'Una cuenta atrás real mediante transiciones retardadas que vuelven a entrar en la fase, un cambio de fase always y la pausa como estado en lugar de un booleano.',
      'door-lock':
        'Bloqueada, desbloqueada, abierta, alarma. Un código es dato de carga útil, la guarda lo compara con el secreto y tres fallos disparan la alarma.',
      network:
        'La conexión tiene éxito al recibir success o falla en la transición retardada de tiempo de espera. Salir del estado cancela el temporizador perdedor.',
      washing:
        'Lavar, aclarar, centrifugar. El tambor no puede saltarse una fase, y una guarda de puerta convierte una precondición booleana en una regla estructural.',
      wizard:
        'El formulario no puede avanzar porque NEXT se rechaza hasta que el paso activo es válido. Enviar solo existe en la revisión.',
      'desk-lamp':
        'Un único evento TOGGLE recorre apagada, baja, media, alta y máxima, mientras que OFF es una salida directa desde cualquier posición encendida. El brillo es el estado mismo.',
      kanban:
        'Una tarjeta no puede saltar del backlog a terminado. El bloqueo es una rama que solo vuelve a en curso, y la revisión es una puerta real.',
    },

    concepts: {
      'traffic-light': ['after', 'tags', 'rama anidada'],
      vending: ['payloads', 'guards', 'assign'],
      coffee: ['nested states', 'after', 'guards'],
      atm: ['guardas de payload', 'ruta de seguridad', 'after'],
      elevator: ['guardas de dirección', 'payloads', 'after'],
      thermostat: ['context', 'guards', 'after'],
      'garage-door': ['after', 'inversión', 'tags'],
      auth: ['reintentos con guardas', 'payloads', 'fuente de eventos'],
      checkout: ['funnel', 'guards', 'after'],
      'media-player': ['root transitions', 'after', 'assign'],
      rocket: ['always', 'self transitions', 'guards'],
      character: ['hierarchy', 'entry actions', 'guards'],
      order: ['pipeline', 'after', 'context'],
      pomodoro: ['transiciones retardadas', 'always', 'estado de pausa'],
      'door-lock': [
        'guardas de payload',
        'ramificación',
        'intentos',
        'búfer de contexto',
      ],
      network: ['after', 'reintentos', 'temporizadores'],
      washing: ['sequence', 'guards', 'after'],
      wizard: ['guards', 'payloads', 'flujo lineal'],
      'desk-lamp': ['cycle', 'tags', 'estados'],
      kanban: ['columnas', 'ramificación', 'workflow'],
    },

    config: {
      aria: 'Configuración de la máquina',
      label: 'Config de la máquina',
      jsonAria: 'JSON de configuración de la máquina',
    },

    footer: {
      navAria: 'Navegación de la galería de máquinas',
      how: '¿Cómo funciona esta máquina?',
      previous: 'Máquina anterior',
      next: 'Máquina siguiente',
      all: 'Las veinte máquinas',
    },
  }));

export const { translate } = machine;
