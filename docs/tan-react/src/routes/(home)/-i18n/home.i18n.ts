import { create } from '@bemedev/i18n';

/**
 * Copy of the home page — English, French and Spanish.
 *
 * The base config (`en`) defines every key; the other locales mirror the same
 * tree and formatter markers. Code samples, package names and state names stay
 * out of the machine on purpose.
 */
export const machine = create(
  'home',

  dt => ({
    hero: {
      titleLead: 'State machines, written as ',
      titleData: 'pure data',
      titleJoin: ', typed by a ',
      titleContract: 'single contract',
      titleTail: '.',
      descriptionLead: 'The official docs for ',
      descriptionBody:
        ' — type-safe, declarative state machines. The machine defines ',
      descriptionWhat: 'what can happen',
      descriptionMiddle: ', the interpreter ',
      descriptionHow: 'makes it happen',
      descriptionTail: '.',
      esmOnly: 'ESM-only',
      primaryCta: 'From contract to app',
      repository: 'Repository',
      moreLibraries: '+ 6 more libraries',
      visualAria:
        'Diagram: a contract describes a state machine, and an interpreter runs it',
    },

    philosophy: {
      kicker: '// 02 — the philosophy',
      title: 'Three rules the whole family follows',
      items: {
        defines: {
          title: 'The machine defines what can happen',
          lead: 'The interpreter makes it happen.',
          body: 'States, transitions, guards and actions are plain serialisable data, testable in isolation.',
        },
        names: {
          title: 'Names, not references',
          lead: 'Configs stay JSON-friendly.',
          body: 'Actions, guards, delays and actors are strings — implementations swap without touching the config.',
        },
        contract: {
          title: 'The contract is the single source of truth',
          lead: 'Every type is derived, never redeclared.',
          body: 'One contract carries config and typing — context, events, tags, paths and options.',
        },
      },
    },

    quickStart: {
      kicker: '// 01 — quick start',
      title: 'A working machine in twenty-five lines',
      installReact: 'Install the runtime and its React bindings:',
      installSolid: 'Install the runtime and its Solidjs bindings:',
      steps: [
        'Declare the contract — pure data plus schemas.',
        'Create a machine and interpret it.',
        'Send events and read state — everything typed.',
        'Dispose cleanly with asyncDispose.',
      ],
      eventsOnly: ' — events are the only way to trigger work.',
      footerLead:
        'Ready for options, actors, delays and framework bindings? Follow the ',
      handbook: 'handbook',
      footerTail: '.',
      visualAria:
        'An event triggers a transition: START moves the service from idle to running',
    },

    family: {
      kicker: '// 03 — the family',
      title: 'Nine published libraries, three layers',
      internal: 'internal',
      layers: {
        foundation: 'Foundation',
        core: 'Core',
        tooling: 'Tooling & integrations',
      },
      relations: {
        bundled: 'bundled into',
        types: 'config + types',
        options: 'createOptions',
        attach: 'attach',
        interval: 'delays & activities',
        contract: 'generates & validates',
        runtime: 'binds & tests',
      },
      roles: {
        app: 'Core runtime — createMachine, interpret, actors, delays, guards.',
        contract: 'Machine config and its full typing surface — no implementations.',
        options: 'Contract-driven options for actions, guards, delays and actors.',
        cli: 'Generates app.gen.ts and registers contracts in ambient types.',
        reactjs: 'React hooks — useService, useState, useCan, useIsInside.',
        solidjs:
          'Solid signals — createService, createState, createCan, createIsInside.',
        valibot: 'Valibot schemas validating machine configs before instantiation.',
        vitest: 'Declarative Vitest sequences with constructTests.',
        machines: 'Example machine catalog built with @bemedev/app.',
        utils: 'Internal type and helper kit, bundled into the contract.',
        interval3: 'Cancellable interval, recomputed on every pass.',
      },
      footerLead: 'Need help choosing? Read the ',
      qa: 'Q&A',
      footerMiddle: ' or browse the ',
      gallery: 'machine gallery',
      footerTail: '.',
      visualAria:
        'Layered architecture: the foundation backs the core, and the core backs the tooling',
    },

    playground: {
      kicker: '// 04 — live playground',
      title: 'Watch how a machine thinks',
      badge: 'a real interpreter, no mock state',
      contextLabel: 'context (assign only)',
      contextAria: 'Service context JSON',
      loadingHint: dt(
        'after RESOLVE → /success in {seconds:number}s — leave now and the timer is discarded',
      ),
      panelNote:
        'Left: a live service. Right: its declaration — config + options + interpreter:',
      learn: {
        impossible: {
          title: 'Impossible by construction',
          body: 'idle and loading can never be true at once — state is one value, not flags.',
        },
        guards: {
          title: 'Guards decide silently',
          body: 'After 3 attempts the guard refuses the event: nothing changes, no crash.',
        },
        delays: {
          title: 'Delays are transitions',
          body: 'RESOLVE fires by itself; leaving loading discards the timer.',
        },
        context: {
          title: 'Context is assigned',
          body: 'attempts, result and startedAt change only through assign actions.',
        },
      },
      serviceStatus: 'status:',
      retryGuarded: 'retry is guarded',
      currentState: 'current state',
      attempts: 'attempts',
      statusInline: 'status',
      transitionsObserved: 'transitions observed',
      waiting: 'waiting for events…',
      logEntry: dt('{time} — state: {state}'),
    },

    roadmap: {
      kicker: '// 05 — the pipeline',
      hero: {
        livePipeline: 'live pipeline',
        autoAdvancing: 'auto-advancing',
        liveMachine: dt('live machine — {count:plural}', {
          plural: {
            count: {
              one: '{?} transition observed',
              other: '{?} transitions observed',
            },
          },
        }),
        titleLead: 'From ',
        titleContract: 'contract',
        titleTo: ' to ',
        titleApp: 'app',
        titleTail: ', everything in its place',
        explanations: [
          'Six stages, one structure. The stepper below is a real sync machine whose states are the stages, whose after AUTO transition advances every 10 seconds, and whose NEXT / PREV events drive the buttons.',
          'Stage 1 — the contract. A pure declaration of states, events and context types. It freezes the machine config and its entire typing surface, with no runtime implementation.',
          'Stage 2 — code generation. The CLI parses your contracts and writes ambient types, so the machine name resolves everywhere without import chains.',
          'Stage 3 — the options. Actions, guards, delays and actors are attached by name, built from the contract alone and independent of any machine instance.',
          'Stage 4 — the machine. The contract and options come together as a real sync machine: inert data, fully typed, ready to be interpreted.',
          'Stage 5 — the interpreter. It owns the context, processes events, schedules timers and notifies listeners — the machine is now live.',
          'Stage 6 — the app. Framework bindings project the service into React or Solid, and the same service feeds declarative Vitest sequences.',
          'Pipeline complete — contract to app. Keep scrolling: the stepper below drives the same real machine with its own NEXT and PREV events.',
        ],
        visualAria:
          'Pipeline stages: contract, generate, options, machine, service, app',
      },
      layers: {
        kicker: '// the structure, read bottom-up',
        title: 'Three layers, nine published libraries',
        roles: {
          foundation: [
            'the config and every derived type',
            'type helpers, vendored inside the contract',
            'cancellable interval, recomputed on every pass',
          ],
          core: [
            'interprets machines — the runtime',
            'contract-driven option building',
          ],
          tooling: [
            'ambient type generation',
            'config validation schemas',
            'declarative test sequences',
            'React hooks binding',
            'Solid signals binding',
          ],
        },
        singleDependency: '— one dependency on @bemedev/app covers most projects',
        footerLead:
          'You have followed the path from contract to app. Test it with the ',
        quiz: 'three-minute quiz',
        footerTail: '.',
      },
      pipeline: {
        stageCounter: dt('stage 0{index:number} / 0{total:number}'),
        afterAuto: dt('after AUTO — advancing in {seconds:number}s'),
        ticks: dt('ticks: {count:number}'),
        waiting: 'waiting for the service…',
        stageShort: dt('stage 0{index:number}'),
        prev: 'PREV',
        resume: 'RESUME',
        pause: 'PAUSE',
        next: 'NEXT',
        handledBy: 'handled by:',
        noteLabel: 'note',
        noteLead: ' — clicking a stage sends repeated ',
        noteMiddle:
          ' events; the buttons send one. Every move is a transition, counted by the ',
        tick: 'tick',
        noteTail: ' assign action.',
        hoverHint: 'Hover here to pause the machine and read the text calmly.',
      },
      stages: {
        contract: {
          title: 'The contract',
          lead: 'Pure data plus schemas. `createContract` freezes config and typing — no implementations, so API layers can share it without the runtime.',
        },
        generate: {
          title: 'Code generation',
          lead: 'The CLI parses `*.contract.ts` with `parseTree` and writes `app.contract.gen.ts`, registering the name `auth` in ambient `Register` types.',
        },
        options: {
          title: 'The options',
          lead: '`createOptions` builds implementations from the contract alone — actions, guards, delays and actors named exactly as the config references them.',
        },
        machine: {
          title: 'The machine',
          lead: '`createMachine` accepts the contract directly and attaches the options — a `Machine`, inert but fully typed.',
        },
        service: {
          title: 'The interpreter',
          lead: '`interpret` brings the machine to life: it owns the context, processes events, schedules timers and activities, and notifies listeners.',
        },
        app: {
          title: 'The app',
          lead: 'Framework bindings project the service into the tree, and the same service feeds Vitest sequences. Contract → app, complete.',
        },
      },
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    hero: {
      titleLead: 'Des machines à états, écrites en ',
      titleData: 'données pures',
      titleJoin: ', typées par un ',
      titleContract: 'contrat unique',
      titleTail: '.',
      descriptionLead: 'La documentation officielle de ',
      descriptionBody:
        ' — des machines à états déclaratives et entièrement typées. La machine définit ',
      descriptionWhat: 'ce qui peut arriver',
      descriptionMiddle: ', l’interpréteur ',
      descriptionHow: "l'exécute",
      descriptionTail: '.',
      esmOnly: 'ESM uniquement',
      primaryCta: 'Du contrat à l’application',
      repository: 'Dépôt',
      moreLibraries: '+ 6 bibliothèques',
      visualAria:
        'Diagramme : un contrat décrit une machine à états et un interpréteur l’exécute',
    },

    philosophy: {
      kicker: '// 02 — la philosophie',
      title: 'Trois règles que toute la famille suit',
      items: {
        defines: {
          title: 'La machine définit ce qui peut arriver',
          lead: "L’interpréteur l'exécute.",
          body: 'États, transitions, gardes et actions sont des données sérialisables, testables isolément.',
        },
        names: {
          title: 'Des noms, pas des références',
          lead: 'Les configurations restent compatibles JSON.',
          body: 'Actions, gardes, délais et acteurs sont des chaînes — les implémentations changent sans toucher à la configuration.',
        },
        contract: {
          title: 'Le contrat est l’unique source de vérité',
          lead: 'Chaque type est dérivé, jamais redéclaré.',
          body: 'Un contrat porte la configuration et le typage — contexte, événements, tags, chemins et options.',
        },
      },
    },

    quickStart: {
      kicker: '// 01 — démarrage rapide',
      title: 'Une machine fonctionnelle en vingt-cinq lignes',
      installReact: 'Installez le runtime et ses bindings React :',
      installSolid: 'Installez le runtime et ses bindings Solidjs :',
      steps: [
        'Déclarez le contrat — données et schémas.',
        'Créez une machine et interprétez-la.',
        'Envoyez des événements et lisez l’état — tout est typé.',
        'Libérez proprement avec asyncDispose.',
      ],
      eventsOnly: ' — les événements sont le seul moyen de déclencher du travail.',
      footerLead: 'Prêt pour les options, acteurs, délais et bindings ? Suivez le ',
      handbook: 'manuel',
      footerTail: '.',
      visualAria:
        'Un événement déclenche une transition : START fait passer le service de idle à running',
    },

    family: {
      kicker: '// 03 — la famille',
      title: 'Neuf bibliothèques publiées, trois couches',
      internal: 'interne',
      layers: {
        foundation: 'Fondation',
        core: 'Cœur',
        tooling: 'Outillage et intégrations',
      },
      relations: {
        bundled: 'intégré au',
        types: 'config + types',
        options: 'createOptions',
        attach: 'attache',
        interval: 'délais et activités',
        contract: 'génère et valide',
        runtime: 'lie et teste',
      },
      roles: {
        app: 'Runtime principal — createMachine, interpret, acteurs, délais, gardes.',
        contract:
          'Configuration de machine et toute sa surface de typage — sans implémentations.',
        options:
          'Options pilotées par le contrat — actions, gardes, délais et acteurs.',
        cli: 'Génère app.gen.ts et enregistre les contrats dans les types ambiants.',
        reactjs: 'Hooks React — useService, useState, useCan, useIsInside.',
        solidjs:
          'Signaux Solid — createService, createState, createCan, createIsInside.',
        valibot:
          'Schémas Valibot validant les configurations avant l’instanciation.',
        vitest: 'Séquences Vitest déclaratives avec constructTests.',
        machines: 'Catalogue de machines d’exemple construit avec @bemedev/app.',
        utils: 'Kit interne de types et d’assistances, intégré au contrat.',
        interval3: 'Intervalle annulable, recalculé à chaque passage.',
      },
      footerLead: 'Besoin d’aide pour choisir ? Lisez la ',
      qa: 'FAQ',
      footerMiddle: ' ou parcourez la ',
      gallery: 'galerie de machines',
      footerTail: '.',
      visualAria:
        'Architecture en couches : la fondation soutient le cœur, et le cœur soutient l’outillage',
    },

    playground: {
      kicker: '// 04 — bac à sable en direct',
      title: 'Regardez comment pense une machine',
      badge: 'un vrai interpréteur, aucun état simulé',
      contextLabel: 'contexte (assign uniquement)',
      contextAria: 'Contexte du service au format JSON',
      loadingHint: dt(
        'after RESOLVE → /success dans {seconds:number} s — partez maintenant et le minuteur est abandonné',
      ),
      panelNote:
        'À gauche : un service en direct. À droite : sa déclaration — config + options + interpréteur :',
      learn: {
        impossible: {
          title: 'Impossible par construction',
          body: 'idle et loading ne peuvent jamais être vrais ensemble — l’état est une valeur, pas des drapeaux.',
        },
        guards: {
          title: 'Les gardes décident en silence',
          body: 'Après 3 tentatives, la garde refuse l’événement : rien ne change, aucun plantage.',
        },
        delays: {
          title: 'Les délais sont des transitions',
          body: 'RESOLVE se déclenche seul ; quitter loading abandonne le minuteur.',
        },
        context: {
          title: 'Le contexte est assigné',
          body: 'attempts, result et startedAt ne changent que via des actions assign.',
        },
      },
      serviceStatus: 'statut :',
      retryGuarded: 'retry est bloqué par une garde',
      currentState: 'état courant',
      attempts: 'tentatives',
      statusInline: 'statut',
      transitionsObserved: 'transitions observées',
      waiting: 'en attente d’événements…',
      logEntry: dt('{time} — état : {state}'),
    },

    roadmap: {
      kicker: '// 05 — le pipeline',
      hero: {
        livePipeline: 'pipeline en direct',
        autoAdvancing: 'avance automatique',
        liveMachine: dt('machine en direct — {count:plural}', {
          plural: {
            count: {
              one: '{?} transition observée',
              other: '{?} transitions observées',
            },
          },
        }),
        titleLead: 'Du ',
        titleContract: 'contrat',
        titleTo: ' à l’',
        titleApp: 'application',
        titleTail: ', chaque chose à sa place',
        explanations: [
          'Six étapes, une structure. Le stepper ci-dessous est une vraie machine synchrone dont les états sont les étapes, dont la transition after AUTO avance toutes les 10 secondes, et dont les événements NEXT / PREV pilotent les boutons.',
          'Étape 1 — le contrat. Une déclaration pure des états, des événements et des types du contexte. Il fige la configuration et toute sa surface de typage, sans implémentation runtime.',
          'Étape 2 — la génération de code. La CLI analyse vos contrats et écrit les types ambiants : le nom de la machine se résout partout, sans chaîne d’import.',
          'Étape 3 — les options. Actions, gardes, délais et acteurs sont attachés par leur nom, construits à partir du contrat seul et sans instance de machine.',
          'Étape 4 — la machine. Le contrat et les options se réunissent en une vraie machine synchrone : des données inertes, entièrement typées, prêtes à être interprétées.',
          'Étape 5 — l’interpréteur. Il possède le contexte, traite les événements, planifie les minuteurs et notifie les auditeurs — la machine prend vie.',
          'Étape 6 — l’application. Les bindings projettent le service dans React ou Solid, et le même service alimente les séquences Vitest déclaratives.',
          'Pipeline terminé — du contrat à l’application. Continuez à défiler : le stepper ci-dessous pilote la même vraie machine avec ses événements NEXT et PREV.',
        ],
        visualAria:
          'Étapes du pipeline : contrat, génération, options, machine, service, application',
      },
      layers: {
        kicker: '// la structure, lue de bas en haut',
        title: 'Trois couches, neuf bibliothèques publiées',
        roles: {
          foundation: [
            'la configuration et chaque type dérivé',
            'assistants de types, intégrés au contrat',
            'intervalle annulable, recalculé à chaque passage',
          ],
          core: [
            'interprète les machines — le runtime',
            'construction d’options pilotée par le contrat',
          ],
          tooling: [
            'génération de types ambiants',
            'schémas de validation de configuration',
            'séquences de test déclaratives',
            'bindings React sous forme de hooks',
            'bindings Solid sous forme de signaux',
          ],
        },
        singleDependency:
          '— une seule dépendance à @bemedev/app suffit pour la plupart des projets',
        footerLead:
          'Vous avez parcouru le chemin du contrat à l’application. Testez-le avec le ',
        quiz: 'quiz de trois minutes',
        footerTail: '.',
      },
      pipeline: {
        stageCounter: dt('étape 0{index:number} / 0{total:number}'),
        afterAuto: dt('after AUTO — avance dans {seconds:number} s'),
        ticks: dt('ticks : {count:number}'),
        waiting: 'en attente du service…',
        stageShort: dt('étape 0{index:number}'),
        prev: 'PRÉC',
        resume: 'REPRENDRE',
        pause: 'PAUSE',
        next: 'SUIV',
        handledBy: 'géré par :',
        noteLabel: 'note',
        noteLead: ' — cliquer sur une étape envoie des événements ',
        noteMiddle:
          ' répétés ; les boutons n’en envoient qu’un. Chaque mouvement est une transition, comptée par l’action ',
        tick: 'tick',
        noteTail: ' assign.',
        hoverHint:
          'Mettez le curseur ici, pour mettre en pause la machine et lire calmement le texte.',
      },
      stages: {
        contract: {
          title: 'Le contrat',
          lead: 'Données pures et schémas. `createContract` fige la configuration et le typage — sans implémentations, partageable avec les couches API sans le runtime.',
        },
        generate: {
          title: 'La génération de code',
          lead: 'La CLI analyse `*.contract.ts` avec `parseTree` et écrit `app.contract.gen.ts`, enregistrant le nom `auth` dans les types ambiants `Register`.',
        },
        options: {
          title: 'Les options',
          lead: '`createOptions` construit les implémentations à partir du contrat seul — actions, gardes, délais et acteurs nommés comme dans la configuration.',
        },
        machine: {
          title: 'La machine',
          lead: '`createMachine` accepte directement le contrat et attache les options — une `Machine`, inerte mais entièrement typé.',
        },
        service: {
          title: 'L’interpréteur',
          lead: '`interpret` donne vie à la machine : contexte, événements, minuteurs, activités et auditeurs. Une machine peut soutenir plusieurs services.',
        },
        app: {
          title: 'L’application',
          lead: 'Les bindings projettent le service dans l’arbre de rendu, et le même service alimente les séquences Vitest. Contrat → application, complet.',
        },
      },
    },
  }))
  .provideTranslation('es-ES', dt => ({
    hero: {
      titleLead: 'Máquinas de estados, escritas como ',
      titleData: 'datos puros',
      titleJoin: ', tipadas por un ',
      titleContract: 'único contrato',
      titleTail: '.',
      descriptionLead: 'La documentación oficial de ',
      descriptionBody:
        ' — máquinas de estados declarativas y totalmente tipadas. La máquina define ',
      descriptionWhat: 'lo que puede ocurrir',
      descriptionMiddle: ', el intérprete ',
      descriptionHow: 'lo hace ocurrir',
      descriptionTail: '.',
      esmOnly: 'solo ESM',
      primaryCta: 'Del contrato a la aplicación',
      repository: 'Repositorio',
      moreLibraries: '+ 6 bibliotecas',
      visualAria:
        'Diagrama: un contrato describe una máquina de estados y un intérprete la ejecuta',
    },

    philosophy: {
      kicker: '// 02 — la filosofía',
      title: 'Tres reglas que sigue toda la familia',
      items: {
        defines: {
          title: 'La máquina define lo que puede ocurrir',
          lead: 'El intérprete lo hace ocurrir.',
          body: 'Estados, transiciones, guardas y acciones son datos serializables y comprobables de forma aislada.',
        },
        names: {
          title: 'Nombres, no referencias',
          lead: 'Las configuraciones siguen siendo compatibles con JSON.',
          body: 'Acciones, guardas, retrasos y actores son cadenas — las implementaciones cambian sin tocar la configuración.',
        },
        contract: {
          title: 'El contrato es la única fuente de verdad',
          lead: 'Cada tipo se deriva, nunca se redeclara.',
          body: 'Un contrato reúne configuración y tipado — contexto, eventos, etiquetas, rutas y opciones.',
        },
      },
    },

    quickStart: {
      kicker: '// 01 — inicio rápido',
      title: 'Una máquina funcional en veinticinco líneas',
      installReact: 'Instala el runtime y sus bindings de React:',
      installSolid: 'Instala el runtime y sus bindings de Solidjs:',
      steps: [
        'Declara el contrato — datos y esquemas.',
        'Crea una máquina e interprétala.',
        'Envía eventos y lee el estado — todo tipado.',
        'Libera limpiamente con asyncDispose.',
      ],
      eventsOnly: ' — los eventos son la única forma de desencadenar trabajo.',
      footerLead: 'Avanza con opciones, actores, retrasos y bindings en el ',
      handbook: 'manual',
      footerTail: '.',
      visualAria:
        'Un evento desencadena una transición: START lleva el servicio de idle a running',
    },

    family: {
      kicker: '// 03 — la familia',
      title: 'Nueve bibliotecas publicadas, tres capas',
      internal: 'interno',
      layers: {
        foundation: 'Fundación',
        core: 'Núcleo',
        tooling: 'Herramientas e integraciones',
      },
      relations: {
        bundled: 'incluido en',
        types: 'config + tipos',
        options: 'createOptions',
        attach: 'adjunta',
        interval: 'retrasos y actividades',
        contract: 'genera y valida',
        runtime: 'vincula y prueba',
      },
      roles: {
        app: 'Runtime principal — createMachine, interpret, actores, retrasos, guardas.',
        contract:
          'Configuración de máquina y toda su superficie de tipado — sin implementaciones.',
        options:
          'Opciones basadas en el contrato — acciones, guardas, retrasos y actores.',
        cli: 'Genera app.gen.ts y registra los contratos en los tipos ambientales.',
        reactjs: 'Hooks de React — useService, useState, useCan, useIsInside.',
        solidjs:
          'Señales de Solid — createService, createState, createCan, createIsInside.',
        valibot:
          'Esquemas de Valibot que validan configuraciones antes de la instanciación.',
        vitest: 'Secuencias Vitest declarativas con constructTests.',
        machines: 'Catálogo de máquinas de ejemplo construido con @bemedev/app.',
        utils: 'Kit interno de tipos y ayudantes, incluido en el contrato.',
        interval3: 'Intervalo cancelable, recalculado en cada pasada.',
      },
      footerLead: '¿Necesitas ayuda para elegir? Lee la ',
      qa: 'sección de preguntas',
      footerMiddle: ' o explora la ',
      gallery: 'galería de máquinas',
      footerTail: '.',
      visualAria:
        'Arquitectura por capas: la fundación sustenta el núcleo y el núcleo sustenta las herramientas',
    },

    playground: {
      kicker: '// 04 — patio de juegos en vivo',
      title: 'Mira cómo piensa una máquina',
      badge: 'un intérprete real, sin estado simulado',
      contextLabel: 'contexto (solo assign)',
      contextAria: 'Contexto del servicio en JSON',
      loadingHint: dt(
        'after RESOLVE → /success en {seconds:number} s — sal ahora y el temporizador se descarta',
      ),
      panelNote:
        'A la izquierda: un servicio en vivo. A la derecha: su declaración — config + options + intérprete:',
      learn: {
        impossible: {
          title: 'Imposible por construcción',
          body: 'idle y loading nunca pueden coincidir — el estado es un valor, no indicadores.',
        },
        guards: {
          title: 'Las guardas deciden en silencio',
          body: 'Tras 3 intentos la guarda rechaza el evento: nada cambia y no hay fallo.',
        },
        delays: {
          title: 'Los retrasos son transiciones',
          body: 'RESOLVE se dispara solo; salir de loading descarta el temporizador.',
        },
        context: {
          title: 'El contexto se asigna',
          body: 'attempts, result y startedAt cambian solo mediante acciones assign.',
        },
      },
      serviceStatus: 'estado:',
      retryGuarded: 'retry está bloqueado por una guarda',
      currentState: 'estado actual',
      attempts: 'intentos',
      statusInline: 'estado',
      transitionsObserved: 'transiciones observadas',
      waiting: 'esperando eventos…',
      logEntry: dt('{time} — estado: {state}'),
    },

    roadmap: {
      kicker: '// 05 — el pipeline',
      hero: {
        livePipeline: 'pipeline en vivo',
        autoAdvancing: 'avance automático',
        liveMachine: dt('máquina en vivo — {count:plural}', {
          plural: {
            count: {
              one: '{?} transición observada',
              other: '{?} transiciones observadas',
            },
          },
        }),
        titleLead: 'Del ',
        titleContract: 'contrato',
        titleTo: ' a la ',
        titleApp: 'aplicación',
        titleTail: ', cada cosa en su sitio',
        explanations: [
          'Seis etapas, una estructura. El stepper de abajo es una máquina síncrona real cuyos estados son las etapas, cuya transición after AUTO avanza cada 10 segundos y cuyos eventos NEXT / PREV impulsan los botones.',
          'Etapa 1 — el contrato. Una declaración pura de estados, eventos y tipos de contexto. Congela la configuración y toda su superficie de tipado, sin implementación en runtime.',
          'Etapa 2 — generación de código. La CLI analiza tus contratos y escribe tipos ambientales: el nombre de la máquina se resuelve en todas partes sin cadenas de imports.',
          'Etapa 3 — las opciones. Acciones, guardas, retrasos y actores se adjuntan por nombre, construidos solo desde el contrato y sin instancia de máquina.',
          'Etapa 4 — la máquina. El contrato y las opciones se unen en una máquina síncrona real: datos inertes, totalmente tipados, listos para ser interpretados.',
          'Etapa 5 — el intérprete. Posee el contexto, procesa eventos, programa temporizadores y notifica a los oyentes — la máquina cobra vida.',
          'Etapa 6 — la aplicación. Los bindings proyectan el servicio en React o Solid, y el mismo servicio alimenta secuencias Vitest declarativas.',
          'Pipeline completo — del contrato a la aplicación. Sigue desplazándote: el stepper de abajo impulsa la misma máquina real con sus eventos NEXT y PREV.',
        ],
        visualAria:
          'Etapas del pipeline: contrato, generación, opciones, máquina, servicio, aplicación',
      },
      layers: {
        kicker: '// la estructura, leída de abajo hacia arriba',
        title: 'Tres capas, nueve bibliotecas publicadas',
        roles: {
          foundation: [
            'la configuración y cada tipo derivado',
            'ayudantes de tipos, incluidos en el contrato',
            'intervalo cancelable, recalculado en cada pasada',
          ],
          core: [
            'interpreta máquinas — el runtime',
            'construcción de opciones basada en el contrato',
          ],
          tooling: [
            'generación de tipos ambientales',
            'esquemas de validación de configuración',
            'secuencias de prueba declarativas',
            'bindings de React como hooks',
            'bindings de Solid como señales',
          ],
        },
        singleDependency:
          '— una sola dependencia de @bemedev/app basta para la mayoría de los proyectos',
        footerLead:
          'Has recorrido el camino del contrato a la aplicación. Ponlo a prueba con el ',
        quiz: 'quiz de tres minutos',
        footerTail: '.',
      },
      pipeline: {
        stageCounter: dt('etapa 0{index:number} / 0{total:number}'),
        afterAuto: dt('after AUTO — avanzando en {seconds:number} s'),
        ticks: dt('ticks: {count:number}'),
        waiting: 'esperando el servicio…',
        stageShort: dt('etapa 0{index:number}'),
        prev: 'ANT',
        resume: 'REANUDAR',
        pause: 'PAUSA',
        next: 'SIG',
        handledBy: 'gestionado por:',
        noteLabel: 'nota',
        noteLead: ' — hacer clic en una etapa envía eventos ',
        noteMiddle:
          ' repetidos; los botones envían uno solo. Cada movimiento es una transición, contada por la acción ',
        tick: 'tick',
        noteTail: ' assign.',
        hoverHint:
          'Pasa el cursor aquí para pausar la máquina y leer el texto con calma.',
      },
      stages: {
        contract: {
          title: 'El contrato',
          lead: 'Datos puros más esquemas. `createContract` congela la configuración y el tipado — sin implementaciones, compartible con capas API sin el runtime.',
        },
        generate: {
          title: 'Generación de código',
          lead: 'La CLI analiza `*.contract.ts` con `parseTree` y escribe `app.contract.gen.ts`, registrando el nombre `auth` en los tipos ambientales `Register`.',
        },
        options: {
          title: 'Las opciones',
          lead: '`createOptions` construye las implementaciones solo desde el contrato — acciones, guardas, retrasos y actores nombrados como en la configuración.',
        },
        machine: {
          title: 'La máquina',
          lead: '`createMachine` acepta directamente el contrato y adjunta las opciones — una `Machine`, inerte pero totalmente tipado.',
        },
        service: {
          title: 'El intérprete',
          lead: '`interpret` da vida a la máquina: contexto, eventos, temporizadores, actividades y oyentes. Una máquina puede respaldar varios servicios.',
        },
        app: {
          title: 'La aplicación',
          lead: 'Los bindings proyectan el servicio en el árbol de renderizado y el mismo servicio alimenta secuencias Vitest. Contrato → aplicación, completo.',
        },
      },
    },
  }));

export const { translate, translateWithLocale } = machine;
