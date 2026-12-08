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
      descriptionLead: 'The official documentation of the ',
      descriptionBody:
        ' family — a fully type-safe, declarative TypeScript state machine library. The machine defines ',
      descriptionWhat: 'what can happen',
      descriptionMiddle: ', the interpreter ',
      descriptionHow: 'makes it happen',
      descriptionTail:
        ', and every type is derived from the contract, never redeclared.',
      esmOnly: 'ESM-only',
      primaryCta: 'From contract to app',
      repository: 'Repository',
      moreLibraries: '+ 7 more libraries',
    },

    philosophy: {
      kicker: '// 01 — the philosophy',
      title: 'Three rules the whole family follows',
      items: {
        defines: {
          title: 'The machine defines what can happen',
          lead: 'The interpreter makes it happen.',
          body: 'A machine is purely declarative: state names, transitions, guard names, action names — plain data, serialisable and testable in isolation. The interpreter receives the machine and brings it to life at runtime.',
        },
        names: {
          title: 'Names, not references',
          lead: 'Configs stay JSON-friendly.',
          body: 'Actions, guards, delays and actors are referenced by string names. Implementations are swappable without touching the config, and the CLI extracts every name statically to generate precise types.',
        },
        contract: {
          title: 'The contract is the single source of truth',
          lead: 'Every type is derived, never redeclared.',
          body: 'A contract carries the config and its inferred typing surface — context, private context, events map, actors, tags, paths, options. Every machine and interpreter is parameterized by the contract only.',
        },
      },
    },

    quickStart: {
      kicker: '// 02 — quick start',
      title: 'A working machine in twenty-five lines',
      installReact:
        'Install the runtime and its React bindings with your package manager :',
      installSolid:
        'Install the runtime and its Solidjs bindings with your package manager :',
      steps: [
        'Declare the contract — pure data plus schemas.',
        'Create a machine and interpret it.',
        'Send events and read state — everything typed.',
        'Dispose cleanly with asyncDispose.',
      ],
      eventsOnly: ' — events are the only way to trigger work.',
      footerLead:
        'This is the smallest machine the family can describe. To see the same four steps stretched into a full project — options, actors, delays, tests and framework bindings — follow the ',
      handbook: 'handbook',
      footerTail: '.',
    },

    family: {
      kicker: '// 03 — the family',
      title: 'Ten published libraries, three layers',
      internal: 'internal',
      readBottomUp: 'Read bottom-up: ',
      noteBefore: '. The two ',
      noteTail: ' packages support the ten published ones.',
      layers: {
        foundation: 'Foundation',
        core: 'Core',
        tooling: 'Tooling & integrations',
      },
      roles: {
        app: 'Core runtime — createMachine, interpret, actors, emitters, delays, guards. Re-exports the options and plugins APIs.',
        contract:
          'The contract — machine config plus its whole typing surface, no implementations. Self-contained and shareable with API layers.',
        options:
          'createOptions(contract) — contract-driven option building without a machine instance.',
        plugins:
          'Plugin runtime and built-in addons (createUtilities, same). Plugins extend the utilities available to createOptions.',
        bemedevPlugins:
          'Optional plugins (currently swap), opted in explicitly with use.',
        cli: 'CLI and AST parseTree parser — generates app.gen.ts / app.contract.gen.ts and registers machines and contracts in ambient types.',
        reactjs:
          'React hooks binding a service to the tree — useService, useState, useCan, useIsInside.',
        solidjs:
          'Solid primitives mirroring the hooks as signals — createService, createState, createCan, createIsInside.',
        valibot:
          'Valibot schemas validating machine configs (targets, node kinds, transitions, actions, guards, actors) before instantiation.',
        vitest:
          'Declarative test-sequence generator for Vitest (constructTests) — no manual await/tick/assert boilerplate.',
        utils:
          'Internal type and utility kit (type helpers, partialCall, toArray, trueO, …) — bundled into the contract.',
        interval3:
          'Cancellable interval whose delay is recomputed on every pass — backs activities and delays in the interpreter.',
      },
      footerLead: 'Still unsure which package you need? The ',
      qa: 'Q&A',
      footerMiddle:
        ' answers that in plain prose. If you would rather see the layers cooperate, the ',
      gallery: 'machine gallery',
      footerTail: ' runs the same packages in twenty different interpreters.',
    },

    playground: {
      kicker: '// 04 — live playground',
      title: 'Watch how a machine think',
      badge: 'a real interpreter, no mock state',
      contextLabel: 'context (assign only)',
      contextAria: 'Service context JSON',
      loadingHint: dt(
        'after RESOLVE → /success in {seconds:number}s — leave now and the timer is discarded',
      ),
      panelNote:
        'The panel on the left is driven by this exact declaration — config (data) + options (implementations) + interpreter (runtime):',
      learn: {
        impossible: {
          title: 'Impossible by construction',
          body: 'idle and loading can never be true at once — the state is one value, not a set of flags.',
        },
        guards: {
          title: 'Guards decide silently',
          body: 'can(FETCH) stays true — it is structural. After 3 attempts the guard refuses the event: nothing changes, no action runs, no crash.',
        },
        delays: {
          title: 'Delays are transitions',
          body: 'after RESOLVE fires by itself; CANCEL or FAIL leaving loading discards the timer.',
        },
        context: {
          title: 'Context is assigned',
          body: 'attempts, result and startedAt change only through assign actions — never mutated.',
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
        bodyLead:
          'Six stages, one structure. This section does not animate a mockup: the stepper below is a ',
        realMachine: 'real sync machine',
        bodyAfterMachine: ' whose states are the stages, whose ',
        bodyAfterAuto: dt(
          ' transition advances every {seconds:number} seconds, and whose ',
        ),
        bodyTail: ' events are bound to the buttons.',
      },
      layers: {
        kicker: '// the structure, read bottom-up',
        title: 'Three layers, ten published libraries',
        roles: {
          foundation: [
            'the config and every derived type',
            'type utilities, vendored inside the contract',
            'cancellable interval, recomputed on every pass',
          ],
          core: [
            'interprets machines — the runtime',
            'contract-driven option building',
            'plugin runtime and built-in addons',
            'optional plugins, opted in with use',
          ],
          tooling: [
            'ambient type generation',
            'config validation schemas',
            'declarative test sequences',
            'React hooks binding',
            'Solid signals binding',
          ],
        },
        singleDependency:
          '— a single dependency on @bemedev/app is enough for most projects',
        footerLead:
          'You have just followed the whole path from contract to app. To find out whether the stages stuck, take the ',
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
          ' events through the machine; the buttons send single ones. There is no hidden carousel state: every move you see is a transition, counted by the ',
        tick: 'tick',
        noteTail: ' assign action.',
      },
      stages: {
        contract: {
          title: 'The contract',
          lead: 'Pure data plus schemas. `createContract` freezes the machine config and its whole typing surface — no implementations, so it is shareable with API layers that never import the runtime.',
        },
        generate: {
          title: 'Code generation',
          lead: 'The CLI parses `*.contract.ts` files with its AST `parseTree` and writes `app.contract.gen.ts`, registering the name `auth` in the ambient `Register` interface. From now on the name resolves everywhere — no import chains.',
        },
        options: {
          title: 'The options',
          lead: 'Implementations are built from the contract alone — `createOptions` needs no machine instance. Actions, guards, delays and actors are named exactly as the config references them.',
        },
        machine: {
          title: 'The machine',
          lead: '`createMachine` accepts the contract directly and attaches the options. The result is a `SyncMachine` or an `AsyncMachine` depending on the `sync` flag — still inert, but now fully typed and fully wired.',
        },
        service: {
          title: 'The interpreter',
          lead: '`interpret` brings the machine to life: it owns the context, processes events, schedules `after` timers and activities, subscribes to actors and notifies listeners. One machine can back any number of services.',
        },
        app: {
          title: 'The app',
          lead: 'Framework bindings project the service into the render tree, and the same unmodified service feeds declarative Vitest sequences. The pipeline is complete: contract → app.',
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
      descriptionLead: 'La documentation officielle de la famille ',
      descriptionBody:
        ' — une bibliothèque de machines à états TypeScript déclarative et entièrement typée. La machine définit ',
      descriptionWhat: 'ce qui peut arriver',
      descriptionMiddle: ', l’interpréteur ',
      descriptionHow: 'le fait arriver',
      descriptionTail: ', et chaque type est dérivé du contrat, jamais redéclaré.',
      esmOnly: 'ESM uniquement',
      primaryCta: 'Du contrat à l’application',
      repository: 'Dépôt',
      moreLibraries: '+ 7 bibliothèques',
    },

    philosophy: {
      kicker: '// 01 — la philosophie',
      title: 'Trois règles que toute la famille suit',
      items: {
        defines: {
          title: 'La machine définit ce qui peut arriver',
          lead: 'L’interpréteur le fait arriver.',
          body: 'Une machine est purement déclarative : noms d’états, transitions, noms de gardes, noms d’actions — des données simples, sérialisables et testables isolément. L’interpréteur reçoit la machine et la fait vivre à l’exécution.',
        },
        names: {
          title: 'Des noms, pas des références',
          lead: 'Les configurations restent compatibles JSON.',
          body: 'Les actions, gardes, délais et acteurs sont référencés par des noms de chaînes. Les implémentations sont interchangeables sans toucher à la configuration, et la CLI extrait chaque nom statiquement pour générer des types précis.',
        },
        contract: {
          title: 'Le contrat est l’unique source de vérité',
          lead: 'Chaque type est dérivé, jamais redéclaré.',
          body: 'Un contrat porte la configuration et toute sa surface de typage inférée — contexte, contexte privé, carte d’événements, acteurs, tags, chemins, options. Chaque machine et interpréteur est paramétré par le contrat uniquement.',
        },
      },
    },

    quickStart: {
      kicker: '// 02 — démarrage rapide',
      title: 'Une machine fonctionnelle en vingt-cinq lignes',
      installReact:
        'Installez le runtime et ses bindings React avec votre gestionnaire de paquets :',
      installSolid:
        'Installez le runtime et ses bindings Solidjs avec votre gestionnaire de paquets :',
      steps: [
        'Déclarez le contrat — données pures et schémas.',
        'Créez une machine et interprétez-la.',
        'Envoyez des événements et lisez l’état — tout est typé.',
        'Libérez proprement avec asyncDispose.',
      ],
      eventsOnly: ' — les événements sont le seul moyen de déclencher du travail.',
      footerLead:
        'C’est la plus petite machine que la famille peut décrire. Pour voir les mêmes quatre étapes déployées dans un projet complet — options, acteurs, délais, tests et bindings de framework — suivez le ',
      handbook: 'manuel',
      footerTail: '.',
    },

    family: {
      kicker: '// 03 — la famille',
      title: 'Dix bibliothèques publiées, trois couches',
      internal: 'interne',
      readBottomUp: 'Lisez de bas en haut : ',
      noteBefore: '. Les deux paquets ',
      noteTail: ' soutiennent les dix paquets publiés.',
      layers: {
        foundation: 'Fondation',
        core: 'Cœur',
        tooling: 'Outillage et intégrations',
      },
      roles: {
        app: 'Runtime principal — createMachine, interpret, acteurs, émetteurs, délais, gardes. Réexporte les API options et plugins.',
        contract:
          'Le contrat — configuration de machine et toute sa surface de typage, sans implémentations. Autonome et partageable avec les couches API.',
        options:
          'createOptions(contract) — construction d’options pilotée par le contrat, sans instance de machine.',
        plugins:
          'Runtime de plugins et addons intégrés (createUtilities, same). Les plugins étendent les utilitaires disponibles pour createOptions.',
        bemedevPlugins:
          'Plugins optionnels (actuellement swap), activés explicitement avec use.',
        cli: 'CLI et parseur AST parseTree — génère app.gen.ts / app.contract.gen.ts et enregistre machines et contrats dans les types ambiants.',
        reactjs:
          'Hooks React liant un service à l’arbre — useService, useState, useCan, useIsInside.',
        solidjs:
          'Primitives Solid reflétant les hooks sous forme de signaux — createService, createState, createCan, createIsInside.',
        valibot:
          'Schémas Valibot validant les configurations de machine (cibles, types de nœuds, transitions, actions, gardes, acteurs) avant l’instanciation.',
        vitest:
          'Générateur déclaratif de séquences de test pour Vitest (constructTests) — plus de code répétitif await/tick/assert.',
        utils:
          'Kit interne de types et d’utilitaires (helpers de types, partialCall, toArray, trueO, …) — intégré au contrat.',
        interval3:
          'Intervalle annulable dont le délai est recalculé à chaque passage — soutient les activités et les délais de l’interpréteur.',
      },
      footerLead: 'Vous ne savez toujours pas quel paquet vous faut ? La ',
      qa: 'FAQ',
      footerMiddle:
        ' y répond en prose simple. Si vous préférez voir les couches coopérer, la ',
      gallery: 'galerie de machines',
      footerTail: ' exécute les mêmes paquets dans vingt interpréteurs différents.',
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
        'Le panneau de gauche est piloté par cette déclaration exacte — config (données) + options (implémentations) + interpréteur (runtime) :',
      learn: {
        impossible: {
          title: 'Impossible par construction',
          body: 'idle et loading ne peuvent jamais être vrais en même temps — l’état est une valeur unique, pas un ensemble de drapeaux.',
        },
        guards: {
          title: 'Les gardes décident en silence',
          body: 'can(FETCH) reste vrai — c’est structurel. Après 3 tentatives, la garde refuse l’événement : rien ne change, aucune action ne s’exécute, aucun plantage.',
        },
        delays: {
          title: 'Les délais sont des transitions',
          body: 'after RESOLVE se déclenche tout seul ; CANCEL ou FAIL en quittant loading abandonne le minuteur.',
        },
        context: {
          title: 'Le contexte est assigné',
          body: 'attempts, result et startedAt ne changent que via des actions assign — jamais mutés.',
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
        bodyLead:
          'Six étapes, une structure. Cette section n’anime pas une maquette : le stepper ci-dessous est une ',
        realMachine: 'vraie machine synchrone',
        bodyAfterMachine: ' dont les états sont les étapes, dont la transition ',
        bodyAfterAuto: dt(
          ' avance toutes les {seconds:number} secondes, et dont les événements ',
        ),
        bodyTail: ' sont liés aux boutons.',
      },
      layers: {
        kicker: '// la structure, lue de bas en haut',
        title: 'Trois couches, dix bibliothèques publiées',
        roles: {
          foundation: [
            'la configuration et chaque type dérivé',
            'utilitaires de types, intégrés au contrat',
            'intervalle annulable, recalculé à chaque passage',
          ],
          core: [
            'interprète les machines — le runtime',
            'construction d’options pilotée par le contrat',
            'runtime de plugins et addons intégrés',
            'plugins optionnels, activés avec use',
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
          'Vous venez de parcourir tout le chemin du contrat à l’application. Pour savoir si les étapes ont marqué, faites le ',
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
          ' répétés à la machine ; les boutons n’en envoient qu’un. Aucun état de carrousel caché : chaque mouvement que vous voyez est une transition, comptée par l’action ',
        tick: 'tick',
        noteTail: ' assign.',
      },
      stages: {
        contract: {
          title: 'Le contrat',
          lead: 'Des données pures et des schémas. `createContract` fige la configuration de la machine et toute sa surface de typage — aucune implémentation, donc il est partageable avec des couches API qui n’importent jamais le runtime.',
        },
        generate: {
          title: 'La génération de code',
          lead: 'La CLI analyse les fichiers `*.contract.ts` avec son `parseTree` AST et écrit `app.contract.gen.ts`, enregistrant le nom `auth` dans l’interface ambiante `Register`. Désormais le nom se résout partout — plus de chaînes d’import.',
        },
        options: {
          title: 'Les options',
          lead: 'Les implémentations sont construites à partir du contrat seul — `createOptions` n’a besoin d’aucune instance de machine. Actions, gardes, délais et acteurs sont nommés exactement comme la configuration les référence.',
        },
        machine: {
          title: 'La machine',
          lead: '`createMachine` accepte directement le contrat et y attache les options. Le résultat est un `SyncMachine` ou un `AsyncMachine` selon le drapeau `sync` — toujours inerte, mais désormais entièrement typé et câblé.',
        },
        service: {
          title: 'L’interpréteur',
          lead: '`interpret` donne vie à la machine : il possède le contexte, traite les événements, planifie les minuteurs `after` et les activités, s’abonne aux acteurs et notifie les auditeurs. Une machine peut soutenir n’importe quel nombre de services.',
        },
        app: {
          title: 'L’application',
          lead: 'Les bindings de framework projettent le service dans l’arbre de rendu, et le même service non modifié alimente des séquences Vitest déclaratives. Le pipeline est complet : contrat → application.',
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
      descriptionLead: 'La documentación oficial de la familia ',
      descriptionBody:
        ' — una biblioteca de máquinas de estados TypeScript declarativa y totalmente tipada. La máquina define ',
      descriptionWhat: 'lo que puede ocurrir',
      descriptionMiddle: ', el intérprete ',
      descriptionHow: 'lo hace ocurrir',
      descriptionTail: ', y cada tipo se deriva del contrato, nunca se redeclara.',
      esmOnly: 'solo ESM',
      primaryCta: 'Del contrato a la aplicación',
      repository: 'Repositorio',
      moreLibraries: '+ 7 bibliotecas',
    },

    philosophy: {
      kicker: '// 01 — la filosofía',
      title: 'Tres reglas que sigue toda la familia',
      items: {
        defines: {
          title: 'La máquina define lo que puede ocurrir',
          lead: 'El intérprete lo hace ocurrir.',
          body: 'Una máquina es puramente declarativa: nombres de estados, transiciones, nombres de guardas, nombres de acciones — datos simples, serializables y comprobables de forma aislada. El intérprete recibe la máquina y la hace cobrar vida en tiempo de ejecución.',
        },
        names: {
          title: 'Nombres, no referencias',
          lead: 'Las configuraciones siguen siendo compatibles con JSON.',
          body: 'Las acciones, guardas, retrasos y actores se referencian por nombres de cadena. Las implementaciones se pueden intercambiar sin tocar la configuración, y la CLI extrae cada nombre de forma estática para generar tipos precisos.',
        },
        contract: {
          title: 'El contrato es la única fuente de verdad',
          lead: 'Cada tipo se deriva, nunca se redeclara.',
          body: 'Un contrato contiene la configuración y toda su superficie de tipado inferida — contexto, contexto privado, mapa de eventos, actores, etiquetas, rutas, opciones. Cada máquina e intérprete se parametriza únicamente por el contrato.',
        },
      },
    },

    quickStart: {
      kicker: '// 02 — inicio rápido',
      title: 'Una máquina funcional en veinticinco líneas',
      installReact:
        'Instala el runtime y sus bindings de React con tu gestor de paquetes:',
      installSolid:
        'Instala el runtime y sus bindings de Solidjs con tu gestor de paquetes:',
      steps: [
        'Declara el contrato — datos puros más esquemas.',
        'Crea una máquina e interprétala.',
        'Envía eventos y lee el estado — todo tipado.',
        'Libera limpiamente con asyncDispose.',
      ],
      eventsOnly: ' — los eventos son la única forma de desencadenar trabajo.',
      footerLead:
        'Esta es la máquina más pequeña que la familia puede describir. Para ver los mismos cuatro pasos desplegados en un proyecto completo — opciones, actores, retrasos, pruebas y bindings de framework — sigue el ',
      handbook: 'manual',
      footerTail: '.',
    },

    family: {
      kicker: '// 03 — la familia',
      title: 'Diez bibliotecas publicadas, tres capas',
      internal: 'interno',
      readBottomUp: 'Lee de abajo hacia arriba: ',
      noteBefore: '. Los dos paquetes ',
      noteTail: ' apoyan a los diez publicados.',
      layers: {
        foundation: 'Fundación',
        core: 'Núcleo',
        tooling: 'Herramientas e integraciones',
      },
      roles: {
        app: 'Runtime principal — createMachine, interpret, actores, emisores, retrasos, guardas. Reexporta las API de opciones y plugins.',
        contract:
          'El contrato — configuración de máquina y toda su superficie de tipado, sin implementaciones. Autónomo y compartible con capas de API.',
        options:
          'createOptions(contract) — construcción de opciones basada en el contrato, sin una instancia de máquina.',
        plugins:
          'Runtime de plugins y complementos integrados (createUtilities, same). Los plugins amplían las utilidades disponibles para createOptions.',
        bemedevPlugins:
          'Plugins opcionales (actualmente swap), activados explícitamente con use.',
        cli: 'CLI y analizador AST parseTree — genera app.gen.ts / app.contract.gen.ts y registra máquinas y contratos en los tipos ambientales.',
        reactjs:
          'Hooks de React que vinculan un servicio al árbol — useService, useState, useCan, useIsInside.',
        solidjs:
          'Primitivas de Solid que reflejan los hooks como señales — createService, createState, createCan, createIsInside.',
        valibot:
          'Esquemas de Valibot que validan configuraciones de máquina (destinos, tipos de nodo, transiciones, acciones, guardas, actores) antes de la instanciación.',
        vitest:
          'Generador declarativo de secuencias de prueba para Vitest (constructTests) — sin await/tick/assert manual.',
        utils:
          'Kit interno de tipos y utilidades (helpers de tipos, partialCall, toArray, trueO, …) — incluido en el contrato.',
        interval3:
          'Intervalo cancelable cuyo retraso se recalcula en cada pasada — sustenta las actividades y los retrasos del intérprete.',
      },
      footerLead: '¿Aún no sabes qué paquete necesitas? La ',
      qa: 'sección de preguntas',
      footerMiddle:
        ' lo responde en prosa sencilla. Si prefieres ver las capas cooperar, la ',
      gallery: 'galería de máquinas',
      footerTail: ' ejecuta los mismos paquetes en veinte intérpretes diferentes.',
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
        'El panel de la izquierda está impulsado por esta declaración exacta — config (datos) + options (implementaciones) + intérprete (runtime):',
      learn: {
        impossible: {
          title: 'Imposible por construcción',
          body: 'idle y loading nunca pueden ser verdaderos a la vez — el estado es un único valor, no un conjunto de indicadores.',
        },
        guards: {
          title: 'Las guardas deciden en silencio',
          body: 'can(FETCH) sigue siendo verdadero — es estructural. Tras 3 intentos la guarda rechaza el evento: nada cambia, no se ejecuta ninguna acción, no hay fallo.',
        },
        delays: {
          title: 'Los retrasos son transiciones',
          body: 'after RESOLVE se dispara solo; CANCEL o FAIL al salir de loading descarta el temporizador.',
        },
        context: {
          title: 'El contexto se asigna',
          body: 'attempts, result y startedAt solo cambian mediante acciones assign — nunca se mutan.',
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
        bodyLead:
          'Seis etapas, una estructura. Esta sección no anima una maqueta: el stepper de abajo es una ',
        realMachine: 'máquina síncrona real',
        bodyAfterMachine: ' cuyos estados son las etapas, cuya transición ',
        bodyAfterAuto: dt(
          ' avanza cada {seconds:number} segundos, y cuyos eventos ',
        ),
        bodyTail: ' están vinculados a los botones.',
      },
      layers: {
        kicker: '// la estructura, leída de abajo hacia arriba',
        title: 'Tres capas, diez bibliotecas publicadas',
        roles: {
          foundation: [
            'la configuración y cada tipo derivado',
            'utilidades de tipos, incluidas en el contrato',
            'intervalo cancelable, recalculado en cada pasada',
          ],
          core: [
            'interpreta máquinas — el runtime',
            'construcción de opciones basada en el contrato',
            'runtime de plugins y complementos integrados',
            'plugins opcionales, activados con use',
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
          'Acabas de recorrer todo el camino del contrato a la aplicación. Para saber si las etapas han calado, haz el ',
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
          ' repetidos a la máquina; los botones envían uno solo. No hay estado de carrusel oculto: cada movimiento que ves es una transición, contada por la acción ',
        tick: 'tick',
        noteTail: ' assign.',
      },
      stages: {
        contract: {
          title: 'El contrato',
          lead: 'Datos puros más esquemas. `createContract` congela la configuración de la máquina y toda su superficie de tipado — sin implementaciones, por lo que se puede compartir con capas de API que nunca importan el runtime.',
        },
        generate: {
          title: 'Generación de código',
          lead: 'La CLI analiza los archivos `*.contract.ts` con su `parseTree` AST y escribe `app.contract.gen.ts`, registrando el nombre `auth` en la interfaz ambiental `Register`. A partir de entonces el nombre se resuelve en todas partes — sin cadenas de imports.',
        },
        options: {
          title: 'Las opciones',
          lead: 'Las implementaciones se construyen solo a partir del contrato — `createOptions` no necesita una instancia de máquina. Las acciones, guardas, retrasos y actores se nombran exactamente como los referencia la configuración.',
        },
        machine: {
          title: 'La máquina',
          lead: '`createMachine` acepta directamente el contrato y le adjunta las opciones. El resultado es una `SyncMachine` o una `AsyncMachine` según el indicador `sync` — todavía inerte, pero ahora totalmente tipada y cableada.',
        },
        service: {
          title: 'El intérprete',
          lead: '`interpret` da vida a la máquina: posee el contexto, procesa eventos, programa temporizadores `after` y actividades, se suscribe a los actores y notifica a los oyentes. Una máquina puede respaldar cualquier número de servicios.',
        },
        app: {
          title: 'La aplicación',
          lead: 'Los bindings de framework proyectan el servicio en el árbol de renderizado, y el mismo servicio sin modificar alimenta secuencias Vitest declarativas. El pipeline está completo: contrato → aplicación.',
        },
      },
    },
  }));

export const { translate, translateWithLocale } = machine;
