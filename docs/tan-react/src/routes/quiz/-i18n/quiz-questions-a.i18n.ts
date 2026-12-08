import { create } from '@bemedev/i18n';

/**
 * Copy of the first half of the quiz bank (q001–q050) — English, French and
 * Spanish.
 *
 * The base config (`en`) mirrors the English source verbatim. Code identifiers,
 * state names, event names and package names stay inside backticks and are
 * never translated.
 */
export const machine = create(
  'quiz-questions-a',
  _dt => ({
    questions: {
      q001: {
        prompt: 'How many states can be active at once within a single region?',
        answer: 'Exactly one',
        distractors: [
          'One per boolean flag',
          'As many as declared events',
          'Zero while a transition is pending',
        ],
        why: 'A region is always in exactly one state. Nesting forms a path, so `active.speed_low` is one position, not two parallel states.',
      },
      q002: {
        prompt: 'What can trigger a transition in a statechart?',
        answer:
          'A declared event, a condition, or elapsed time, depending on the transition kind',
        distractors: [
          'Only a direct function call',
          'Only a timer',
          'Only a user click',
        ],
        why: '`on` reacts to events, `always` to conditions on entry, and `after` to elapsed time.',
      },
      q003: {
        prompt: 'What is a guard?',
        answer: 'A predicate that decides whether a transition may fire',
        distractors: [
          'A function that mutates context',
          'A timer that delays a transition',
          'A state that cannot be left',
        ],
        why: 'Guards are pure questions about the current state, context and event. They never mutate anything.',
      },
      q004: {
        prompt: 'What is context in a state machine?',
        answer: 'Typed extended state that rides alongside the active state',
        distractors: [
          'The set of active states',
          'A list of allowed events',
          "The machine's CSS theme",
        ],
        why: 'Context holds open-ended data such as counts, tokens or lists. It is updated through `assign` actions, not by mutating state nodes.',
      },
      q005: {
        prompt: 'When do `entry` actions run?',
        answer: 'When the state is entered',
        distractors: [
          'When the machine is created',
          'When the state is exited',
          'Before every event, even if the state is inactive',
        ],
        why: 'Entry actions run as part of entering a state, after the transition is selected and before the machine settles.',
      },
      q006: {
        prompt: 'When do `exit` actions run?',
        answer: 'When the state is left',
        distractors: [
          'When the state is entered',
          'When the service is paused',
          'When a guard fails',
        ],
        why: 'Exit actions run while leaving the state. They are the cleanup counterpart to `entry` actions.',
      },
      q007: {
        prompt: 'What does nesting states express?',
        answer: 'The child states exist only while their parent state is active',
        distractors: [
          'The child states can run in parallel with unrelated states',
          'The child states are aliases of the parent',
          'The child states are global and always active',
        ],
        why: "A nested state is part of the parent's lifetime and inherits the parent's transitions. Leaving the parent leaves the whole subtree.",
      },
      q008: {
        prompt: 'What is a compound state?',
        answer: 'A state with child states and an `initial` child',
        distractors: [
          'A state with no children',
          'A state with several parallel regions and no initial child',
          'A state that only holds context',
        ],
        why: 'Compound states contain a nested statechart and declare which child is entered first via `initial`.',
      },
      q009: {
        prompt: 'What is a parallel state?',
        answer: 'A state with multiple regions that are active at the same time',
        distractors: [
          'A state that runs two transitions for one event',
          'A state with exactly one child',
          'A final state with no transitions',
        ],
        why: 'Parallel regions allow several independent sub-states to be active simultaneously. Unlike compound states, there is no single `initial` child.',
      },
      q010: {
        prompt: 'What is an atomic state?',
        answer: 'A state with no child states',
        distractors: [
          'A state with one initial child',
          'A state with parallel regions',
          'A state that owns an actor',
        ],
        why: 'Atomic states are leaves of the state tree. They may still have transitions, actions and tags.',
      },
      q011: {
        prompt: 'What is a final state?',
        answer: 'A terminal node that marks the end of a flow',
        distractors: [
          'A state that cannot have tags',
          'A state that is automatically deleted',
          'A global error state',
        ],
        why: 'A final state is a regular node by convention named `final`. It can carry tags and even transitions, such as a reset back to idle.',
      },
      q012: {
        prompt: 'What are tags used for?',
        answer:
          'Labeling states with metadata that components and callbacks can query',
        distractors: [
          'Ordering state declarations',
          'Storing mutable payload data',
          'Defining transition timing',
        ],
        why: 'Tags are string roles such as `busy` or `done`. They flow into callbacks and bindings so consumers can ask about categories instead of exact paths.',
      },
      q013: {
        prompt: 'Which transition kind is driven by elapsed time?',
        answer: '`after`',
        distractors: ['`on`', '`always`', '`entry`'],
        why: '`after` arms a timer when the state is entered and fires once the named delay elapses.',
      },
      q014: {
        prompt:
          'Which transition kind is evaluated on state entry without an event?',
        answer: '`always`',
        distractors: ['`on`', '`after`', '`exit`'],
        why: '`always` is eventless: it re-evaluates candidates immediately whenever the state is entered.',
      },
      q015: {
        prompt: 'What is an activity?',
        answer: "Long-running, repeated work bound to a state's lifetime",
        distractors: [
          'A one-shot action that runs once',
          'A nested state machine',
          'A named event payload',
        ],
        why: 'Activities run on an interval while their state is active, support pause/resume/stop, and are cleaned up when the state exits.',
      },
      q016: {
        prompt: 'What is an emitter?',
        answer: 'A pausable stream that a machine listens to',
        distractors: [
          'A child machine the parent sends events to',
          'A delayed transition',
          'A state that emits CSS',
        ],
        why: 'Emitters are source-to-machine actors. The machine handles their `next`, `error` and `complete` notifications like events.',
      },
      q017: {
        prompt: 'What is a child actor?',
        answer:
          'A nested interpreter that the parent talks to, usually with `sendTo`',
        distractors: [
          'A stream the parent listens to',
          'A state with no transitions',
          'A generated type file',
        ],
        why: 'Children are machine-to-machine actors. The parent sends events to them and can map their public context into its own `pContext`.',
      },
      q018: {
        prompt: 'Why replace boolean flags with a state machine?',
        answer: 'Impossible combinations become impossible by construction',
        distractors: [
          'It removes the need for tests',
          'It makes every transition asynchronous',
          'It eliminates the need for types',
        ],
        why: 'Flags can combine freely; a machine is in one legal state at a time. The set of valid situations is declared once and enforced.',
      },
      q019: {
        prompt: 'What happens to an `after` timer when the state is left?',
        answer: 'It is cancelled',
        distractors: [
          'It keeps running in the background',
          'It is converted into an event',
          'It fires twice on the next entry',
        ],
        why: 'Timers are scoped to the state visit. Leaving the state clears pending delayed transitions, which is how the library avoids leaked timers.',
      },
      q020: {
        prompt:
          'How are multiple transition candidates for the same event evaluated?',
        answer: 'Top-to-bottom; the first candidate whose guards pass wins',
        distractors: [
          'Alphabetically by target name',
          'All candidates run in parallel',
          'The last candidate always wins',
        ],
        why: 'Candidates form an ordered list. Guards run in order, and the first transition whose guards all pass is selected.',
      },
      q021: {
        prompt: 'Which package provides `createMachine` and `interpret`?',
        answer: '`@bemedev/app`',
        distractors: [
          '`@bemedev/app-contract`',
          '`@bemedev/app-cli`',
          '`@bemedev/app-valibot`',
        ],
        why: '`@bemedev/app` is the core runtime. It also re-exports the options and plugin APIs, so most projects need only this dependency.',
      },
      q022: {
        prompt: 'What does `createMachine` accept?',
        answer: 'A config and optional type schemas',
        distractors: [
          'Only a React component',
          'A compiled bundle',
          'A list of event handlers',
        ],
        why: '`createMachine(config, types?)` returns a machine. The config is pure data; the types describe context, events and actors.',
      },
      q023: {
        prompt: 'What does `createConfig` return?',
        answer: 'A typed config object, not a Machine instance',
        distractors: [
          'A running service',
          'A generated `app.gen.ts` file',
          'A React hook',
        ],
        why: '`createConfig` only types the config. Use `createMachine` when you need a machine instance.',
      },
      q024: {
        prompt: 'How do you opt into synchronous event processing?',
        answer: 'Set `sync: true` in the type schemas',
        distractors: [
          'Call `interpretSync`',
          "Set `mode: 'sync'`",
          'Add a `sync` state',
        ],
        why: '`sync: true` selects the synchronous machine flavor. Its `send` is synchronous and it uses `Symbol.dispose` instead of `Symbol.asyncDispose`.',
      },
      q025: {
        prompt: 'What is the default runtime flavor?',
        answer: 'Async',
        distractors: ['Sync', 'Parallel', 'It depends on the framework binding'],
        why: 'Async is the default, so actions and guards may await asynchronous work. Sync is opt-in.',
      },
      q026: {
        prompt: 'What does `interpret(machine)` return?',
        answer: 'A service that holds state and processes events',
        distractors: [
          'A new machine definition',
          'A React component',
          'A JSON config',
        ],
        why: 'The service is the runtime engine. It owns context, transitions, timers, actors and subscriptions.',
      },
      q027: {
        prompt: 'What must happen before sending events to a service?',
        answer: 'Call `start()`',
        distractors: [
          'Call `pause()`',
          'Call `dispose()`',
          'Call `subscribe()` twice',
        ],
        why: 'A service begins in the `idle` status. `start()` enters the initial path and arms timers, activities and actors.',
      },
      q028: {
        prompt: 'Which inputs does `service.send` accept?',
        answer: 'A string event name or an event object with `type` and `payload`',
        distractors: [
          'Only a number',
          'Only a Promise',
          'Only a React state setter',
        ],
        why: 'The string shorthand is enough for payload-free events; the object form carries typed payloads.',
      },
      q029: {
        prompt: 'What does `service.value` expose?',
        answer: 'The current state value',
        distractors: [
          'The current context',
          'The list of subscriptions',
          "The machine's file path",
        ],
        why: '`value` is the active state (a string or a nested structure), while `context` holds the extended data.',
      },
      q030: {
        prompt: 'Which statuses can `service.status` report?',
        answer: '`idle`, `working` and `stopped`',
        distractors: [
          '`pending`, `fulfilled` and `rejected`',
          '`mounted`, `updated` and `unmounted`',
          '`open`, `closed` and `paused`',
        ],
        why: 'The interpreter exposes three lifecycle statuses: before start, while running, and after being stopped.',
      },
      q031: {
        prompt: 'What does `service.state` contain?',
        answer: 'The full state snapshot',
        distractors: [
          'Only the context',
          'Only the active tags',
          'Only the initial config',
        ],
        why: '`state` combines the current value, context, tags and status; use selectors when you only need a slice.',
      },
      q032: {
        prompt: 'What does `service.tags` expose?',
        answer: 'The tags active for the current state',
        distractors: [
          'All tags declared anywhere in the machine',
          'The event payloads',
          'The names of all actions',
        ],
        why: 'Tags are inherited through the active state path, so `service.tags` reflects what is true right now.',
      },
      q033: {
        prompt: 'What does `service.config` expose?',
        answer: 'The current state node config',
        distractors: [
          'The full machine config',
          'The package manifest',
          'The generated route tree',
        ],
        why: '`config` is the node for the current state, not the whole machine definition.',
      },
      q034: {
        prompt: 'What is the difference between `strict` and `normal` mode?',
        answer:
          '`strict` throws on unknown events/options; `normal` silently ignores unknown events',
        distractors: [
          '`strict` is faster; `normal` adds logging',
          '`strict` is for sync machines only',
          '`normal` disables guards',
        ],
        why: 'The default is `strict`, which surfaces wiring mistakes early. `normal` tolerates unmatched events.',
      },
      q035: {
        prompt: 'How do you subscribe to every state change?',
        answer: '`service.subscribe((previous, current) => …)`',
        distractors: [
          '`service.watch(value)`',
          '`service.onChange = …`',
          '`useEffect(service)`',
        ],
        why: 'The function subscriber receives the previous and current state on each transition.',
      },
      q036: {
        prompt: 'How do you subscribe only to named events?',
        answer: 'Pass an object subscriber with event keys and an optional `else`',
        distractors: [
          'Pass an array of event names',
          "Use `service.filter('LOGIN')`",
          'Use a guard',
        ],
        why: 'The object subscriber routes `SUCCESS`, `ERROR` and other named events, with `else` as the catch-all.',
      },
      q037: {
        prompt: 'How do you cancel a function subscription?',
        answer: 'Call `unsubscribe()` on the returned subscription',
        distractors: [
          'Call `service.stop()` only',
          'Delete the callback variable',
          "Call `service.send('UNSUBSCRIBE')`",
        ],
        why: '`subscribe` returns a handle; `unsubscribe()` removes the listener. Object subscribers use `close()`.',
      },
      q038: {
        prompt: 'How can you pause and resume all timers and activities?',
        answer: '`service.pause()` and `service.resume()`',
        distractors: [
          '`service.stop()` and `service.start()`',
          '`service.freeze()` and `service.thaw()`',
          '`service.sleep()` and `service.wake()`',
        ],
        why: 'Pause freezes timers and activities without ending the service; resume continues them.',
      },
      q039: {
        prompt: 'What is the structured async disposal method?',
        answer: '`await service[Symbol.asyncDispose]()`',
        distractors: [
          '`service.close()`',
          '`await service.stop()`',
          '`service[Symbol.dispose]()`',
        ],
        why: '`Symbol.asyncDispose` waits for in-flight promises. It is the async counterpart to `dispose()`.',
      },
      q040: {
        prompt: 'What is the synchronous disposal method?',
        answer: '`service.dispose()`',
        distractors: [
          '`service.stopSync()`',
          '`service[Symbol.asyncDispose]()`',
          '`service.clear()`',
        ],
        why: 'Use `dispose()` when you do not need to await pending work.',
      },
      q041: {
        prompt: 'What does `service.stop()` do?',
        answer: 'Stops the service and cancels its timers and activities',
        distractors: [
          'Deletes the machine config',
          'Resets context to `undefined`',
          'Removes all tags from the config',
        ],
        why: 'Stopping ends the current run, cleans up scheduled work and disposes actors. The state remains readable.',
      },
      q042: {
        prompt: 'Does `machine.addOptions(...)` mutate the machine?',
        answer: 'Yes, it mutates it',
        distractors: [
          'No, it returns a new machine',
          'No, it only returns a boolean',
          'Yes, but only in sync machines',
        ],
        why: '`addOptions` mutates the machine or service. Use `provideOptions` when you want an immutable new instance.',
      },
      q043: {
        prompt: 'Does `machine.provideOptions(...)` mutate the machine?',
        answer: 'No, it returns a new machine',
        distractors: [
          'Yes, it mutates it',
          'No, it returns a Promise',
          'Yes, but only for async machines',
        ],
        why: '`provideOptions` is the immutable wiring method. `addOptions` is the mutating alternative.',
      },
      q044: {
        prompt: 'What is the contract?',
        answer:
          'The machine config plus its typing surface, with no implementations',
        distractors: [
          'A compiled service',
          'A list of plugins',
          'A generated CSS theme',
        ],
        why: 'The contract is pure data: config and types. It can be shared with API layers that never import the runtime.',
      },
      q045: {
        prompt: 'Which package exposes `createContract`?',
        answer: '`@bemedev/app-contract`',
        distractors: [
          '`@bemedev/app`',
          '`@bemedev/app-options`',
          '`@bemedev/app-vitest`',
        ],
        why: '`@bemedev/app-contract` is the lightweight contract layer. It is self-contained and does not import `@bemedev/app`.',
      },
      q046: {
        prompt: 'What does `assign` update?',
        answer: 'Context',
        distractors: [
          'The active state',
          'The transition target',
          'The package version',
        ],
        why: '`assign` is the primary action helper for writing context keys. State changes happen through transitions, not assignments.',
      },
      q047: {
        prompt: 'Where do action and guard implementations live?',
        answer: 'In the options, such as `provideOptions` or `createOptions`',
        distractors: [
          "Inside the config's `states`",
          "In the contract's `types`",
          'In `package.json`',
        ],
        why: 'Configs carry names only. Implementations are wired separately, which keeps configs serialisable and swappable.',
      },
      q048: {
        prompt: 'What is the `action` helper for?',
        answer: 'Wrapping a side effect that is not an `assign`',
        distractors: [
          'Declaring a new state',
          'Validating a config',
          'Creating a React component',
        ],
        why: 'Use `action` for logging, analytics or other effects. Use `assign` when the effect is a context update.',
      },
      q049: {
        prompt: 'What does `sendTo` do?',
        answer: 'Sends an event to a child actor',
        distractors: [
          'Sends an event to the parent process',
          'Starts the HTTP server',
          'Copies context into a file',
        ],
        why: '`sendTo` is the parent-to-child communication primitive for child actors.',
      },
      q050: {
        prompt: 'What are `resend` and `forceSend` for?',
        answer: 'Re-sending events through the machine',
        distractors: [
          'Restarting timers',
          'Cloning the service',
          'Generating TypeScript types',
        ],
        why: 'These helpers re-dispatch events, including cases where the interpreter would otherwise ignore a duplicate.',
      },
    },
  }),
  'en',
)
  .provideTranslation('fr-FR', _dt => ({
    questions: {
      q001: {
        prompt:
          'Combien d’états peuvent être actifs simultanément dans une seule région ?',
        answer: 'Exactement un',
        distractors: [
          'Un par drapeau booléen',
          'Autant que d’événements déclarés',
          'Zéro tant qu’une transition est en attente',
        ],
        why: 'Une région se trouve toujours dans exactement un état. L’imbrication forme un chemin, donc `active.speed_low` est une seule position, pas deux états parallèles.',
      },
      q002: {
        prompt: 'Qu’est-ce qui peut déclencher une transition dans un statechart ?',
        answer:
          'Un événement déclaré, une condition ou le temps écoulé, selon le type de transition',
        distractors: [
          'Uniquement un appel de fonction direct',
          'Uniquement un minuteur',
          'Uniquement un clic de l’utilisateur',
        ],
        why: '`on` réagit aux événements, `always` aux conditions à l’entrée, et `after` au temps écoulé.',
      },
      q003: {
        prompt: 'Qu’est-ce qu’une garde ?',
        answer: 'Un prédicat qui décide si une transition peut se déclencher',
        distractors: [
          'Une fonction qui modifie le contexte',
          'Un minuteur qui retarde une transition',
          'Un état dont on ne peut pas sortir',
        ],
        why: 'Les gardes sont des questions pures sur l’état courant, le contexte et l’événement. Elles ne modifient jamais rien.',
      },
      q004: {
        prompt: 'Qu’est-ce que le contexte dans une machine à états ?',
        answer: 'Un état étendu typé qui accompagne l’état actif',
        distractors: [
          'L’ensemble des états actifs',
          'Une liste des événements autorisés',
          'Le thème CSS de la machine',
        ],
        why: 'Le contexte contient des données ouvertes comme des compteurs, des jetons ou des listes. Il est mis à jour via les actions `assign`, et non en modifiant les nœuds d’état.',
      },
      q005: {
        prompt: 'Quand les actions `entry` s’exécutent-elles ?',
        answer: 'Lors de l’entrée dans l’état',
        distractors: [
          'Lorsque la machine est créée',
          'Lorsque l’état est quitté',
          'Avant chaque événement, même si l’état est inactif',
        ],
        why: 'Les actions d’entrée s’exécutent dans le cadre de l’entrée dans un état, après la sélection de la transition et avant que la machine ne se stabilise.',
      },
      q006: {
        prompt: 'Quand les actions `exit` s’exécutent-elles ?',
        answer: 'Lors de la sortie de l’état',
        distractors: [
          'Lors de l’entrée dans l’état',
          'Lorsque le service est mis en pause',
          'Lorsqu’une garde échoue',
        ],
        why: 'Les actions de sortie s’exécutent en quittant l’état. Elles constituent le pendant de nettoyage des actions `entry`.',
      },
      q007: {
        prompt: 'Qu’exprime l’imbrication des états ?',
        answer:
          'Les états enfants n’existent que tant que leur état parent est actif',
        distractors: [
          'Les états enfants peuvent s’exécuter en parallèle avec des états sans rapport',
          'Les états enfants sont des alias du parent',
          'Les états enfants sont globaux et toujours actifs',
        ],
        why: 'Un état imbriqué fait partie de la durée de vie du parent et hérite de ses transitions. Quitter le parent quitte tout le sous-arbre.',
      },
      q008: {
        prompt: 'Qu’est-ce qu’un état composé ?',
        answer: 'Un état avec des états enfants et un enfant `initial`',
        distractors: [
          'Un état sans enfant',
          'Un état avec plusieurs régions parallèles et sans enfant initial',
          'Un état qui ne contient que du contexte',
        ],
        why: 'Les états composés contiennent un statechart imbriqué et déclarent quel enfant est entré en premier via `initial`.',
      },
      q009: {
        prompt: 'Qu’est-ce qu’un état parallèle ?',
        answer: 'Un état avec plusieurs régions actives en même temps',
        distractors: [
          'Un état qui exécute deux transitions pour un seul événement',
          'Un état avec exactement un enfant',
          'Un état final sans transitions',
        ],
        why: 'Les régions parallèles permettent à plusieurs sous-états indépendants d’être actifs simultanément. Contrairement aux états composés, il n’y a pas d’enfant `initial` unique.',
      },
      q010: {
        prompt: 'Qu’est-ce qu’un état atomique ?',
        answer: 'Un état sans états enfants',
        distractors: [
          'Un état avec un enfant initial',
          'Un état avec des régions parallèles',
          'Un état qui possède un acteur',
        ],
        why: 'Les états atomiques sont les feuilles de l’arbre d’états. Ils peuvent tout de même avoir des transitions, des actions et des tags.',
      },
      q011: {
        prompt: 'Qu’est-ce qu’un état final ?',
        answer: 'Un nœud terminal qui marque la fin d’un flux',
        distractors: [
          'Un état qui ne peut pas avoir de tags',
          'Un état supprimé automatiquement',
          'Un état d’erreur global',
        ],
        why: 'Un état final est un nœud ordinaire nommé `final` par convention. Il peut porter des tags et même des transitions, comme une réinitialisation vers l’état inactif.',
      },
      q012: {
        prompt: 'À quoi servent les tags ?',
        answer:
          'À étiqueter les états avec des métadonnées que les composants et les callbacks peuvent interroger',
        distractors: [
          'À ordonner les déclarations d’états',
          'À stocker des données de charge utile modifiables',
          'À définir le minutage des transitions',
        ],
        why: 'Les tags sont des rôles sous forme de chaînes, comme `busy` ou `done`. Ils circulent dans les callbacks et les bindings, afin que les consommateurs puissent interroger des catégories plutôt que des chemins exacts.',
      },
      q013: {
        prompt: 'Quel type de transition est piloté par le temps écoulé ?',
        answer: '`after`',
        distractors: ['`on`', '`always`', '`entry`'],
        why: '`after` arme un minuteur lors de l’entrée dans l’état et se déclenche une fois le délai nommé écoulé.',
      },
      q014: {
        prompt:
          'Quel type de transition est évalué à l’entrée de l’état, sans événement ?',
        answer: '`always`',
        distractors: ['`on`', '`after`', '`exit`'],
        why: '`always` est sans événement : il réévalue les candidats immédiatement chaque fois que l’on entre dans l’état.',
      },
      q015: {
        prompt: 'Qu’est-ce qu’une activité ?',
        answer:
          'Un travail répété et de longue durée lié à la durée de vie d’un état',
        distractors: [
          'Une action ponctuelle qui s’exécute une seule fois',
          'Une machine à états imbriquée',
          'Une charge utile d’événement nommée',
        ],
        why: 'Les activités s’exécutent à intervalle régulier tant que leur état est actif, prennent en charge la pause, la reprise et l’arrêt, et sont nettoyées lorsque l’état est quitté.',
      },
      q016: {
        prompt: 'Qu’est-ce qu’un emitter ?',
        answer: 'Un flux interruptible que la machine écoute',
        distractors: [
          'Une machine enfant à laquelle le parent envoie des événements',
          'Une transition retardée',
          'Un état qui émet du CSS',
        ],
        why: 'Les emitters sont des acteurs source-vers-machine. La machine traite leurs notifications `next`, `error` et `complete` comme des événements.',
      },
      q017: {
        prompt: 'Qu’est-ce qu’un acteur enfant ?',
        answer:
          'Un interpréteur imbriqué auquel le parent s’adresse, généralement avec `sendTo`',
        distractors: [
          'Un flux que le parent écoute',
          'Un état sans transitions',
          'Un fichier de types généré',
        ],
        why: 'Les enfants sont des acteurs machine-vers-machine. Le parent leur envoie des événements et peut mapper leur contexte public dans son propre `pContext`.',
      },
      q018: {
        prompt: 'Pourquoi remplacer des drapeaux booléens par une machine à états ?',
        answer:
          'Les combinaisons impossibles deviennent impossibles par construction',
        distractors: [
          'Cela supprime le besoin de tests',
          'Cela rend chaque transition asynchrone',
          'Cela élimine le besoin de types',
        ],
        why: 'Les drapeaux peuvent se combiner librement ; une machine se trouve dans un seul état légal à la fois. L’ensemble des situations valides est déclaré une fois et appliqué.',
      },
      q019: {
        prompt: 'Que devient un minuteur `after` lorsque l’état est quitté ?',
        answer: 'Il est annulé',
        distractors: [
          'Il continue de tourner en arrière-plan',
          'Il est converti en événement',
          'Il se déclenche deux fois à l’entrée suivante',
        ],
        why: 'Les minuteurs sont limités à la visite de l’état. Quitter l’état efface les transitions retardées en attente, ce qui permet à la bibliothèque d’éviter les minuteurs qui fuient.',
      },
      q020: {
        prompt:
          'Comment sont évalués plusieurs candidats de transition pour le même événement ?',
        answer:
          'De haut en bas ; le premier candidat dont les gardes passent l’emporte',
        distractors: [
          'Par ordre alphabétique du nom de la cible',
          'Tous les candidats sont exécutés en parallèle',
          'Le dernier candidat l’emporte toujours',
        ],
        why: 'Les candidats forment une liste ordonnée. Les gardes s’exécutent dans l’ordre, et la première transition dont toutes les gardes passent est sélectionnée.',
      },
      q021: {
        prompt: 'Quel paquet fournit `createMachine` et `interpret` ?',
        answer: '`@bemedev/app`',
        distractors: [
          '`@bemedev/app-contract`',
          '`@bemedev/app-cli`',
          '`@bemedev/app-valibot`',
        ],
        why: '`@bemedev/app` est le runtime principal. Il réexporte aussi les API d’options et de plugins, si bien que la plupart des projets n’ont besoin que de cette dépendance.',
      },
      q022: {
        prompt: 'Que accepte `createMachine` ?',
        answer: 'Une configuration et des schémas de types facultatifs',
        distractors: [
          'Uniquement un composant React',
          'Un bundle compilé',
          'Une liste de gestionnaires d’événements',
        ],
        why: '`createMachine(config, types?)` renvoie une machine. La configuration est de la donnée pure ; les types décrivent le contexte, les événements et les acteurs.',
      },
      q023: {
        prompt: 'Que renvoie `createConfig` ?',
        answer: 'Un objet de configuration typé, pas une instance de Machine',
        distractors: [
          'Un service en cours d’exécution',
          'Un fichier `app.gen.ts` généré',
          'Un hook React',
        ],
        why: '`createConfig` ne fait que typer la configuration. Utilisez `createMachine` lorsque vous avez besoin d’une instance de machine.',
      },
      q024: {
        prompt: 'Comment activer le traitement synchrone des événements ?',
        answer: 'Définir `sync: true` dans les schémas de types',
        distractors: [
          'Appeler `interpretSync`',
          "Définir `mode: 'sync'`",
          'Ajouter un état `sync`',
        ],
        why: '`sync: true` sélectionne la variante synchrone de la machine. Son `send` est synchrone et elle utilise `Symbol.dispose` au lieu de `Symbol.asyncDispose`.',
      },
      q025: {
        prompt: 'Quelle est la variante d’exécution par défaut ?',
        answer: 'Asynchrone',
        distractors: [
          'Synchrone',
          'Parallèle',
          'Cela dépend du binding de framework',
        ],
        why: 'La variante asynchrone est celle par défaut, donc les actions et les gardes peuvent attendre un travail asynchrone. La variante synchrone est optionnelle.',
      },
      q026: {
        prompt: 'Que renvoie `interpret(machine)` ?',
        answer: 'Un service qui détient l’état et traite les événements',
        distractors: [
          'Une nouvelle définition de machine',
          'Un composant React',
          'Une configuration JSON',
        ],
        why: 'Le service est le moteur d’exécution. Il possède le contexte, les transitions, les minuteurs, les acteurs et les abonnements.',
      },
      q027: {
        prompt: 'Que faut-il faire avant d’envoyer des événements à un service ?',
        answer: 'Appeler `start()`',
        distractors: [
          'Appeler `pause()`',
          'Appeler `dispose()`',
          'Appeler `subscribe()` deux fois',
        ],
        why: 'Un service démarre avec le statut `idle`. `start()` entre dans le chemin initial et arme les minuteurs, les activités et les acteurs.',
      },
      q028: {
        prompt: 'Quelles entrées `service.send` accepte-t-il ?',
        answer:
          'Un nom d’événement sous forme de chaîne ou un objet d’événement avec `type` et `payload`',
        distractors: [
          'Uniquement un nombre',
          'Uniquement une Promise',
          'Uniquement un setter d’état React',
        ],
        why: 'Le raccourci par chaîne suffit pour les événements sans charge utile ; la forme objet transporte des charges utiles typées.',
      },
      q029: {
        prompt: 'Qu’expose `service.value` ?',
        answer: 'La valeur de l’état courant',
        distractors: [
          'Le contexte courant',
          'La liste des abonnements',
          'Le chemin du fichier de la machine',
        ],
        why: '`value` est l’état actif (une chaîne ou une structure imbriquée), tandis que `context` contient les données étendues.',
      },
      q030: {
        prompt: 'Quels statuts `service.status` peut-il rapporter ?',
        answer: '`idle`, `working` et `stopped`',
        distractors: [
          '`pending`, `fulfilled` et `rejected`',
          '`mounted`, `updated` et `unmounted`',
          '`open`, `closed` et `paused`',
        ],
        why: 'L’interpréteur expose trois statuts de cycle de vie : avant le démarrage, pendant l’exécution et après l’arrêt.',
      },
      q031: {
        prompt: 'Que contient `service.state` ?',
        answer: 'L’instantané complet de l’état',
        distractors: [
          'Uniquement le contexte',
          'Uniquement les tags actifs',
          'Uniquement la configuration initiale',
        ],
        why: '`state` combine la valeur courante, le contexte, les tags et le statut ; utilisez des sélecteurs lorsque vous n’avez besoin que d’une partie.',
      },
      q032: {
        prompt: 'Qu’expose `service.tags` ?',
        answer: 'Les tags actifs pour l’état courant',
        distractors: [
          'Tous les tags déclarés n’importe où dans la machine',
          'Les charges utiles des événements',
          'Les noms de toutes les actions',
        ],
        why: 'Les tags sont hérités le long du chemin d’état actif, donc `service.tags` reflète ce qui est vrai à l’instant présent.',
      },
      q033: {
        prompt: 'Qu’expose `service.config` ?',
        answer: 'La configuration du nœud de l’état courant',
        distractors: [
          'La configuration complète de la machine',
          'Le manifeste du paquet',
          'L’arbre de routes généré',
        ],
        why: '`config` est le nœud de l’état courant, pas la définition complète de la machine.',
      },
      q034: {
        prompt:
          'Quelle est la différence entre le mode `strict` et le mode `normal` ?',
        answer:
          '`strict` lève une erreur sur les événements/options inconnus ; `normal` ignore silencieusement les événements inconnus',
        distractors: [
          '`strict` est plus rapide ; `normal` ajoute du journal',
          '`strict` est réservé aux machines synchrones',
          '`normal` désactive les gardes',
        ],
        why: 'Le mode par défaut est `strict`, qui fait ressortir tôt les erreurs de câblage. `normal` tolère les événements non appariés.',
      },
      q035: {
        prompt: 'Comment s’abonner à chaque changement d’état ?',
        answer: '`service.subscribe((previous, current) => …)`',
        distractors: [
          '`service.watch(value)`',
          '`service.onChange = …`',
          '`useEffect(service)`',
        ],
        why: 'L’abonné fonction reçoit l’état précédent et l’état courant à chaque transition.',
      },
      q036: {
        prompt: 'Comment s’abonner uniquement à des événements nommés ?',
        answer:
          'Passer un abonné objet avec des clés d’événements et un `else` facultatif',
        distractors: [
          'Passer un tableau de noms d’événements',
          "Utiliser `service.filter('LOGIN')`",
          'Utiliser une garde',
        ],
        why: 'L’abonné objet achemine `SUCCESS`, `ERROR` et d’autres événements nommés, avec `else` comme fourre-tout.',
      },
      q037: {
        prompt: 'Comment annuler un abonnement de fonction ?',
        answer: 'Appeler `unsubscribe()` sur l’abonnement renvoyé',
        distractors: [
          'Appeler uniquement `service.stop()`',
          'Supprimer la variable de callback',
          "Appeler `service.send('UNSUBSCRIBE')`",
        ],
        why: '`subscribe` renvoie un descripteur ; `unsubscribe()` retire l’écouteur. Les abonnés objet utilisent `close()`.',
      },
      q038: {
        prompt:
          'Comment mettre en pause et reprendre tous les minuteurs et activités ?',
        answer: '`service.pause()` et `service.resume()`',
        distractors: [
          '`service.stop()` et `service.start()`',
          '`service.freeze()` et `service.thaw()`',
          '`service.sleep()` et `service.wake()`',
        ],
        why: 'La pause gèle les minuteurs et les activités sans terminer le service ; la reprise les poursuit.',
      },
      q039: {
        prompt: 'Quelle est la méthode de libération asynchrone structurée ?',
        answer: '`await service[Symbol.asyncDispose]()`',
        distractors: [
          '`service.close()`',
          '`await service.stop()`',
          '`service[Symbol.dispose]()`',
        ],
        why: '`Symbol.asyncDispose` attend les promesses en cours. C’est le pendant asynchrone de `dispose()`.',
      },
      q040: {
        prompt: 'Quelle est la méthode de libération synchrone ?',
        answer: '`service.dispose()`',
        distractors: [
          '`service.stopSync()`',
          '`service[Symbol.asyncDispose]()`',
          '`service.clear()`',
        ],
        why: 'Utilisez `dispose()` lorsque vous n’avez pas besoin d’attendre le travail en attente.',
      },
      q041: {
        prompt: 'Que fait `service.stop()` ?',
        answer: 'Arrête le service et annule ses minuteurs et activités',
        distractors: [
          'Supprime la configuration de la machine',
          'Réinitialise le contexte à `undefined`',
          'Retire tous les tags de la configuration',
        ],
        why: 'L’arrêt met fin à l’exécution en cours, nettoie le travail planifié et libère les acteurs. L’état reste lisible.',
      },
      q042: {
        prompt: '`machine.addOptions(...)` modifie-t-il la machine ?',
        answer: 'Oui, il la modifie',
        distractors: [
          'Non, il renvoie une nouvelle machine',
          'Non, il renvoie seulement un booléen',
          'Oui, mais uniquement pour les machines synchrones',
        ],
        why: '`addOptions` modifie la machine ou le service. Utilisez `provideOptions` lorsque vous voulez une nouvelle instance immuable.',
      },
      q043: {
        prompt: '`machine.provideOptions(...)` modifie-t-il la machine ?',
        answer: 'Non, il renvoie une nouvelle machine',
        distractors: [
          'Oui, il la modifie',
          'Non, il renvoie une Promise',
          'Oui, mais uniquement pour les machines asynchrones',
        ],
        why: '`provideOptions` est la méthode de câblage immuable. `addOptions` est l’alternative qui modifie.',
      },
      q044: {
        prompt: 'Qu’est-ce que le contrat ?',
        answer:
          'La configuration de la machine plus sa surface de typage, sans aucune implémentation',
        distractors: [
          'Un service compilé',
          'Une liste de plugins',
          'Un thème CSS généré',
        ],
        why: 'Le contrat est de la donnée pure : configuration et types. Il peut être partagé avec des couches API qui n’importent jamais le runtime.',
      },
      q045: {
        prompt: 'Quel paquet expose `createContract` ?',
        answer: '`@bemedev/app-contract`',
        distractors: [
          '`@bemedev/app`',
          '`@bemedev/app-options`',
          '`@bemedev/app-vitest`',
        ],
        why: '`@bemedev/app-contract` est la couche de contrat légère. Elle est autonome et n’importe pas `@bemedev/app`.',
      },
      q046: {
        prompt: 'Que met à jour `assign` ?',
        answer: 'Le contexte',
        distractors: [
          'L’état actif',
          'La cible de la transition',
          'La version du paquet',
        ],
        why: '`assign` est l’action utilitaire principale pour écrire les clés du contexte. Les changements d’état se font par les transitions, pas par les affectations.',
      },
      q047: {
        prompt: 'Où vivent les implémentations des actions et des gardes ?',
        answer: 'Dans les options, comme `provideOptions` ou `createOptions`',
        distractors: [
          'Dans les `states` de la configuration',
          'Dans les `types` du contrat',
          'Dans `package.json`',
        ],
        why: 'Les configurations ne portent que des noms. Les implémentations sont câblées séparément, ce qui garde les configurations sérialisables et interchangeables.',
      },
      q048: {
        prompt: 'À quoi sert l’assistant `action` ?',
        answer: 'À encapsuler un effet de bord qui n’est pas un `assign`',
        distractors: [
          'À déclarer un nouvel état',
          'À valider une configuration',
          'À créer un composant React',
        ],
        why: 'Utilisez `action` pour le journal, l’analytique ou d’autres effets. Utilisez `assign` lorsque l’effet est une mise à jour du contexte.',
      },
      q049: {
        prompt: 'Que fait `sendTo` ?',
        answer: 'Envoie un événement à un acteur enfant',
        distractors: [
          'Envoie un événement au processus parent',
          'Démarre le serveur HTTP',
          'Copie le contexte dans un fichier',
        ],
        why: '`sendTo` est la primitive de communication parent-vers-enfant pour les acteurs enfants.',
      },
      q050: {
        prompt: 'À quoi servent `resend` et `forceSend` ?',
        answer: 'À renvoyer des événements à travers la machine',
        distractors: [
          'À redémarrer les minuteurs',
          'À cloner le service',
          'À générer des types TypeScript',
        ],
        why: 'Ces assistants renvoient les événements, y compris dans les cas où l’interpréteur ignorerait sinon un doublon.',
      },
    },
  }))
  .provideTranslation('es-ES', _dt => ({
    questions: {
      q001: {
        prompt:
          '¿Cuántos estados pueden estar activos a la vez dentro de una sola región?',
        answer: 'Exactamente uno',
        distractors: [
          'Uno por cada bandera booleana',
          'Tantos como eventos declarados',
          'Cero mientras una transición está pendiente',
        ],
        why: 'Una región siempre está en exactamente un estado. La anidación forma un camino, así que `active.speed_low` es una sola posición, no dos estados paralelos.',
      },
      q002: {
        prompt: '¿Qué puede desencadenar una transición en un statechart?',
        answer:
          'Un evento declarado, una condición o el tiempo transcurrido, según el tipo de transición',
        distractors: [
          'Solo una llamada directa a una función',
          'Solo un temporizador',
          'Solo un clic del usuario',
        ],
        why: '`on` reacciona a los eventos, `always` a las condiciones al entrar, y `after` al tiempo transcurrido.',
      },
      q003: {
        prompt: '¿Qué es una guarda?',
        answer: 'Un predicado que decide si una transición puede dispararse',
        distractors: [
          'Una función que modifica el contexto',
          'Un temporizador que retrasa una transición',
          'Un estado del que no se puede salir',
        ],
        why: 'Las guardas son preguntas puras sobre el estado actual, el contexto y el evento. Nunca modifican nada.',
      },
      q004: {
        prompt: '¿Qué es el contexto en una máquina de estados?',
        answer: 'Un estado extendido tipado que acompaña al estado activo',
        distractors: [
          'El conjunto de estados activos',
          'Una lista de eventos permitidos',
          'El tema CSS de la máquina',
        ],
        why: 'El contexto contiene datos abiertos como contadores, tokens o listas. Se actualiza mediante acciones `assign`, no modificando los nodos de estado.',
      },
      q005: {
        prompt: '¿Cuándo se ejecutan las acciones `entry`?',
        answer: 'Al entrar en el estado',
        distractors: [
          'Cuando se crea la máquina',
          'Al salir del estado',
          'Antes de cada evento, aunque el estado esté inactivo',
        ],
        why: 'Las acciones de entrada se ejecutan como parte de la entrada en un estado, después de seleccionar la transición y antes de que la máquina se estabilice.',
      },
      q006: {
        prompt: '¿Cuándo se ejecutan las acciones `exit`?',
        answer: 'Al salir del estado',
        distractors: [
          'Al entrar en el estado',
          'Cuando el servicio se pausa',
          'Cuando falla una guarda',
        ],
        why: 'Las acciones de salida se ejecutan al abandonar el estado. Son la contraparte de limpieza de las acciones `entry`.',
      },
      q007: {
        prompt: '¿Qué expresa la anidación de estados?',
        answer:
          'Los estados hijos solo existen mientras su estado padre está activo',
        distractors: [
          'Los estados hijos pueden ejecutarse en paralelo con estados no relacionados',
          'Los estados hijos son alias del padre',
          'Los estados hijos son globales y siempre están activos',
        ],
        why: 'Un estado anidado forma parte de la vida del padre y hereda sus transiciones. Salir del padre abandona todo el subárbol.',
      },
      q008: {
        prompt: '¿Qué es un estado compuesto?',
        answer: 'Un estado con estados hijos y un hijo `initial`',
        distractors: [
          'Un estado sin hijos',
          'Un estado con varias regiones paralelas y sin hijo inicial',
          'Un estado que solo contiene contexto',
        ],
        why: 'Los estados compuestos contienen un statechart anidado y declaran qué hijo se entra primero mediante `initial`.',
      },
      q009: {
        prompt: '¿Qué es un estado paralelo?',
        answer: 'Un estado con varias regiones activas al mismo tiempo',
        distractors: [
          'Un estado que ejecuta dos transiciones para un solo evento',
          'Un estado con exactamente un hijo',
          'Un estado final sin transiciones',
        ],
        why: 'Las regiones paralelas permiten que varios subestados independientes estén activos simultáneamente. A diferencia de los estados compuestos, no hay un único hijo `initial`.',
      },
      q010: {
        prompt: '¿Qué es un estado atómico?',
        answer: 'Un estado sin estados hijos',
        distractors: [
          'Un estado con un hijo inicial',
          'Un estado con regiones paralelas',
          'Un estado que posee un actor',
        ],
        why: 'Los estados atómicos son las hojas del árbol de estados. Aun así pueden tener transiciones, acciones y tags.',
      },
      q011: {
        prompt: '¿Qué es un estado final?',
        answer: 'Un nodo terminal que marca el final de un flujo',
        distractors: [
          'Un estado que no puede tener tags',
          'Un estado que se elimina automáticamente',
          'Un estado de error global',
        ],
        why: 'Un estado final es un nodo normal, llamado `final` por convención. Puede llevar tags e incluso transiciones, como un reinicio al estado inactivo.',
      },
      q012: {
        prompt: '¿Para qué sirven los tags?',
        answer:
          'Para etiquetar estados con metadatos que los componentes y las callbacks pueden consultar',
        distractors: [
          'Para ordenar las declaraciones de estados',
          'Para almacenar datos de carga útil mutables',
          'Para definir el tiempo de las transiciones',
        ],
        why: 'Los tags son roles en forma de cadena, como `busy` o `done`. Fluyen hacia las callbacks y los bindings, de modo que los consumidores pueden preguntar por categorías en lugar de rutas exactas.',
      },
      q013: {
        prompt: '¿Qué tipo de transición se rige por el tiempo transcurrido?',
        answer: '`after`',
        distractors: ['`on`', '`always`', '`entry`'],
        why: '`after` arma un temporizador al entrar en el estado y se dispara cuando transcurre el retardo indicado.',
      },
      q014: {
        prompt:
          '¿Qué tipo de transición se evalúa al entrar en el estado, sin un evento?',
        answer: '`always`',
        distractors: ['`on`', '`after`', '`exit`'],
        why: '`always` no requiere evento: reevalúa los candidatos de inmediato cada vez que se entra en el estado.',
      },
      q015: {
        prompt: '¿Qué es una actividad?',
        answer:
          'Un trabajo repetido y de larga duración vinculado a la vida de un estado',
        distractors: [
          'Una acción puntual que se ejecuta una sola vez',
          'Una máquina de estados anidada',
          'Una carga útil de evento con nombre',
        ],
        why: 'Las actividades se ejecutan a intervalos mientras su estado está activo, admiten pausa, reanudación y detención, y se limpian cuando se sale del estado.',
      },
      q016: {
        prompt: '¿Qué es un emitter?',
        answer: 'Un flujo pausable al que una máquina escucha',
        distractors: [
          'Una máquina hija a la que el padre envía eventos',
          'Una transición retardada',
          'Un estado que emite CSS',
        ],
        why: 'Los emitters son actores de fuente a máquina. La máquina trata sus notificaciones `next`, `error` y `complete` como eventos.',
      },
      q017: {
        prompt: '¿Qué es un actor hijo?',
        answer:
          'Un intérprete anidado con el que habla el padre, normalmente con `sendTo`',
        distractors: [
          'Un flujo al que el padre escucha',
          'Un estado sin transiciones',
          'Un archivo de tipos generado',
        ],
        why: 'Los hijos son actores de máquina a máquina. El padre les envía eventos y puede mapear su contexto público en su propio `pContext`.',
      },
      q018: {
        prompt:
          '¿Por qué sustituir las banderas booleanas por una máquina de estados?',
        answer:
          'Las combinaciones imposibles se vuelven imposibles por construcción',
        distractors: [
          'Elimina la necesidad de pruebas',
          'Hace que cada transición sea asíncrona',
          'Elimina la necesidad de tipos',
        ],
        why: 'Las banderas pueden combinarse libremente; una máquina está en un solo estado legal a la vez. El conjunto de situaciones válidas se declara una vez y se aplica.',
      },
      q019: {
        prompt: '¿Qué ocurre con un temporizador `after` al salir del estado?',
        answer: 'Se cancela',
        distractors: [
          'Sigue ejecutándose en segundo plano',
          'Se convierte en un evento',
          'Se dispara dos veces en la siguiente entrada',
        ],
        why: 'Los temporizadores están limitados a la visita del estado. Salir del estado borra las transiciones retardadas pendientes, que es como la biblioteca evita que se filtren temporizadores.',
      },
      q020: {
        prompt:
          '¿Cómo se evalúan varios candidatos de transición para el mismo evento?',
        answer: 'De arriba abajo; gana el primer candidato cuyas guardas pasan',
        distractors: [
          'Alfabéticamente por el nombre del destino',
          'Todos los candidatos se ejecutan en paralelo',
          'El último candidato siempre gana',
        ],
        why: 'Los candidatos forman una lista ordenada. Las guardas se ejecutan en orden y se selecciona la primera transición cuyas guardas pasan todas.',
      },
      q021: {
        prompt: '¿Qué paquete proporciona `createMachine` e `interpret`?',
        answer: '`@bemedev/app`',
        distractors: [
          '`@bemedev/app-contract`',
          '`@bemedev/app-cli`',
          '`@bemedev/app-valibot`',
        ],
        why: '`@bemedev/app` es el runtime principal. También reexporta las API de opciones y de plugins, por lo que la mayoría de los proyectos solo necesitan esta dependencia.',
      },
      q022: {
        prompt: '¿Qué acepta `createMachine`?',
        answer: 'Una configuración y esquemas de tipos opcionales',
        distractors: [
          'Solo un componente React',
          'Un paquete compilado',
          'Una lista de manejadores de eventos',
        ],
        why: '`createMachine(config, types?)` devuelve una máquina. La configuración es datos puros; los tipos describen el contexto, los eventos y los actores.',
      },
      q023: {
        prompt: '¿Qué devuelve `createConfig`?',
        answer: 'Un objeto de configuración tipado, no una instancia de Machine',
        distractors: [
          'Un servicio en ejecución',
          'Un archivo `app.gen.ts` generado',
          'Un hook de React',
        ],
        why: '`createConfig` solo tipa la configuración. Usa `createMachine` cuando necesites una instancia de máquina.',
      },
      q024: {
        prompt: '¿Cómo se opta por el procesamiento síncrono de eventos?',
        answer: 'Establecer `sync: true` en los esquemas de tipos',
        distractors: [
          'Llamar a `interpretSync`',
          "Establecer `mode: 'sync'`",
          'Añadir un estado `sync`',
        ],
        why: '`sync: true` selecciona la variante síncrona de la máquina. Su `send` es síncrono y usa `Symbol.dispose` en lugar de `Symbol.asyncDispose`.',
      },
      q025: {
        prompt: '¿Cuál es la variante de ejecución predeterminada?',
        answer: 'Asíncrona',
        distractors: ['Síncrona', 'Paralela', 'Depende del binding de framework'],
        why: 'La variante asíncrona es la predeterminada, así que las acciones y las guardas pueden esperar trabajo asíncrono. La síncrona es opcional.',
      },
      q026: {
        prompt: '¿Qué devuelve `interpret(machine)`?',
        answer: 'Un servicio que mantiene el estado y procesa eventos',
        distractors: [
          'Una nueva definición de máquina',
          'Un componente React',
          'Una configuración JSON',
        ],
        why: 'El servicio es el motor de ejecución. Posee el contexto, las transiciones, los temporizadores, los actores y las suscripciones.',
      },
      q027: {
        prompt: '¿Qué debe ocurrir antes de enviar eventos a un servicio?',
        answer: 'Llamar a `start()`',
        distractors: [
          'Llamar a `pause()`',
          'Llamar a `dispose()`',
          'Llamar a `subscribe()` dos veces',
        ],
        why: 'Un servicio comienza en el estado `idle`. `start()` entra en la ruta inicial y arma los temporizadores, las actividades y los actores.',
      },
      q028: {
        prompt: '¿Qué entradas acepta `service.send`?',
        answer:
          'Un nombre de evento en forma de cadena o un objeto de evento con `type` y `payload`',
        distractors: [
          'Solo un número',
          'Solo una Promise',
          'Solo un setter de estado de React',
        ],
        why: 'La forma abreviada de cadena basta para los eventos sin carga útil; la forma de objeto transporta cargas útiles tipadas.',
      },
      q029: {
        prompt: '¿Qué expone `service.value`?',
        answer: 'El valor del estado actual',
        distractors: [
          'El contexto actual',
          'La lista de suscripciones',
          'La ruta del archivo de la máquina',
        ],
        why: '`value` es el estado activo (una cadena o una estructura anidada), mientras que `context` contiene los datos extendidos.',
      },
      q030: {
        prompt: '¿Qué valores puede reportar `service.status`?',
        answer: '`idle`, `working` y `stopped`',
        distractors: [
          '`pending`, `fulfilled` y `rejected`',
          '`mounted`, `updated` y `unmounted`',
          '`open`, `closed` y `paused`',
        ],
        why: 'El intérprete expone tres estados de ciclo de vida: antes de iniciar, durante la ejecución y después de detenerse.',
      },
      q031: {
        prompt: '¿Qué contiene `service.state`?',
        answer: 'La instantánea completa del estado',
        distractors: [
          'Solo el contexto',
          'Solo los tags activos',
          'Solo la configuración inicial',
        ],
        why: '`state` combina el valor actual, el contexto, los tags y el estado; usa selectores cuando solo necesites una parte.',
      },
      q032: {
        prompt: '¿Qué expone `service.tags`?',
        answer: 'Los tags activos para el estado actual',
        distractors: [
          'Todos los tags declarados en cualquier parte de la máquina',
          'Las cargas útiles de los eventos',
          'Los nombres de todas las acciones',
        ],
        why: 'Los tags se heredan a lo largo de la ruta del estado activo, así que `service.tags` refleja lo que es cierto en este momento.',
      },
      q033: {
        prompt: '¿Qué expone `service.config`?',
        answer: 'La configuración del nodo del estado actual',
        distractors: [
          'La configuración completa de la máquina',
          'El manifiesto del paquete',
          'El árbol de rutas generado',
        ],
        why: '`config` es el nodo del estado actual, no la definición completa de la máquina.',
      },
      q034: {
        prompt: '¿Cuál es la diferencia entre el modo `strict` y el modo `normal`?',
        answer:
          '`strict` lanza un error ante eventos/opciones desconocidos; `normal` ignora silenciosamente los eventos desconocidos',
        distractors: [
          '`strict` es más rápido; `normal` añade registro',
          '`strict` es solo para máquinas síncronas',
          '`normal` desactiva las guardas',
        ],
        why: 'El modo predeterminado es `strict`, que expone los errores de cableado pronto. `normal` tolera los eventos no coincidentes.',
      },
      q035: {
        prompt: '¿Cómo se suscribe uno a cada cambio de estado?',
        answer: '`service.subscribe((previous, current) => …)`',
        distractors: [
          '`service.watch(value)`',
          '`service.onChange = …`',
          '`useEffect(service)`',
        ],
        why: 'El suscriptor de función recibe el estado anterior y el actual en cada transición.',
      },
      q036: {
        prompt: '¿Cómo se suscribe uno solo a eventos con nombre?',
        answer:
          'Pasar un suscriptor de objeto con claves de eventos y un `else` opcional',
        distractors: [
          'Pasar un arreglo de nombres de eventos',
          "Usar `service.filter('LOGIN')`",
          'Usar una guarda',
        ],
        why: 'El suscriptor de objeto enruta `SUCCESS`, `ERROR` y otros eventos con nombre, con `else` como comodín.',
      },
      q037: {
        prompt: '¿Cómo se cancela una suscripción de función?',
        answer: 'Llamar a `unsubscribe()` en la suscripción devuelta',
        distractors: [
          'Llamar solo a `service.stop()`',
          'Eliminar la variable de la callback',
          "Llamar a `service.send('UNSUBSCRIBE')`",
        ],
        why: '`subscribe` devuelve un identificador; `unsubscribe()` elimina el oyente. Los suscriptores de objeto usan `close()`.',
      },
      q038: {
        prompt:
          '¿Cómo se pueden pausar y reanudar todos los temporizadores y actividades?',
        answer: '`service.pause()` y `service.resume()`',
        distractors: [
          '`service.stop()` y `service.start()`',
          '`service.freeze()` y `service.thaw()`',
          '`service.sleep()` y `service.wake()`',
        ],
        why: 'La pausa congela los temporizadores y las actividades sin terminar el servicio; la reanudación los continúa.',
      },
      q039: {
        prompt: '¿Cuál es el método de liberación asíncrona estructurada?',
        answer: '`await service[Symbol.asyncDispose]()`',
        distractors: [
          '`service.close()`',
          '`await service.stop()`',
          '`service[Symbol.dispose]()`',
        ],
        why: '`Symbol.asyncDispose` espera las promesas en curso. Es la contraparte asíncrona de `dispose()`.',
      },
      q040: {
        prompt: '¿Cuál es el método de liberación síncrona?',
        answer: '`service.dispose()`',
        distractors: [
          '`service.stopSync()`',
          '`service[Symbol.asyncDispose]()`',
          '`service.clear()`',
        ],
        why: 'Usa `dispose()` cuando no necesites esperar el trabajo pendiente.',
      },
      q041: {
        prompt: '¿Qué hace `service.stop()`?',
        answer: 'Detiene el servicio y cancela sus temporizadores y actividades',
        distractors: [
          'Elimina la configuración de la máquina',
          'Restablece el contexto a `undefined`',
          'Quita todos los tags de la configuración',
        ],
        why: 'Detener termina la ejecución actual, limpia el trabajo programado y libera los actores. El estado sigue siendo legible.',
      },
      q042: {
        prompt: '¿`machine.addOptions(...)` modifica la máquina?',
        answer: 'Sí, la modifica',
        distractors: [
          'No, devuelve una nueva máquina',
          'No, solo devuelve un booleano',
          'Sí, pero solo en las máquinas síncronas',
        ],
        why: '`addOptions` modifica la máquina o el servicio. Usa `provideOptions` cuando quieras una nueva instancia inmutable.',
      },
      q043: {
        prompt: '¿`machine.provideOptions(...)` modifica la máquina?',
        answer: 'No, devuelve una nueva máquina',
        distractors: [
          'Sí, la modifica',
          'No, devuelve una Promise',
          'Sí, pero solo para las máquinas asíncronas',
        ],
        why: '`provideOptions` es el método de cableado inmutable. `addOptions` es la alternativa que modifica.',
      },
      q044: {
        prompt: '¿Qué es el contrato?',
        answer:
          'La configuración de la máquina más su superficie de tipado, sin implementaciones',
        distractors: [
          'Un servicio compilado',
          'Una lista de plugins',
          'Un tema CSS generado',
        ],
        why: 'El contrato son datos puros: configuración y tipos. Se puede compartir con capas de API que nunca importan el runtime.',
      },
      q045: {
        prompt: '¿Qué paquete expone `createContract`?',
        answer: '`@bemedev/app-contract`',
        distractors: [
          '`@bemedev/app`',
          '`@bemedev/app-options`',
          '`@bemedev/app-vitest`',
        ],
        why: '`@bemedev/app-contract` es la capa de contrato ligera. Es autónoma y no importa `@bemedev/app`.',
      },
      q046: {
        prompt: '¿Qué actualiza `assign`?',
        answer: 'El contexto',
        distractors: [
          'El estado activo',
          'El destino de la transición',
          'La versión del paquete',
        ],
        why: '`assign` es el asistente de acción principal para escribir claves del contexto. Los cambios de estado ocurren mediante transiciones, no mediante asignaciones.',
      },
      q047: {
        prompt: '¿Dónde viven las implementaciones de acciones y guardas?',
        answer: 'En las opciones, como `provideOptions` o `createOptions`',
        distractors: [
          'Dentro de los `states` de la configuración',
          'En los `types` del contrato',
          'En `package.json`',
        ],
        why: 'Las configuraciones solo llevan nombres. Las implementaciones se cablean por separado, lo que mantiene las configuraciones serializables e intercambiables.',
      },
      q048: {
        prompt: '¿Para qué sirve el asistente `action`?',
        answer: 'Para envolver un efecto secundario que no es un `assign`',
        distractors: [
          'Para declarar un nuevo estado',
          'Para validar una configuración',
          'Para crear un componente React',
        ],
        why: 'Usa `action` para el registro, la analítica u otros efectos. Usa `assign` cuando el efecto sea una actualización del contexto.',
      },
      q049: {
        prompt: '¿Qué hace `sendTo`?',
        answer: 'Envía un evento a un actor hijo',
        distractors: [
          'Envía un evento al proceso padre',
          'Inicia el servidor HTTP',
          'Copia el contexto en un archivo',
        ],
        why: '`sendTo` es la primitiva de comunicación de padre a hijo para los actores hijos.',
      },
      q050: {
        prompt: '¿Para qué sirven `resend` y `forceSend`?',
        answer: 'Para reenviar eventos a través de la máquina',
        distractors: [
          'Para reiniciar los temporizadores',
          'Para clonar el servicio',
          'Para generar tipos de TypeScript',
        ],
        why: 'Estos asistentes reenvían los eventos, incluso en los casos en que el intérprete ignoraría un duplicado.',
      },
    },
  }));

export const { translate } = machine;
