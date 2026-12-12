/**
 * Question bank for the `/quiz` route.
 *
 * The correct answer is stored separately from the distractors, so the bank
 * never encodes a fixed "correct" slot. `createSession` inserts the answer
 * among the distractors and shuffles the four options, which also guarantees a
 * different answer rank on every page load.
 */
export type QuestionSeed = {
  id: string;
  prompt: string;
  answer: string;
  distractors: readonly [string, string, string];
  why: string;
};

export type SessionQuestion = QuestionSeed & {
  options: readonly string[];
  correct: number;
};

/** Number of questions asked per quiz session. */
export const SESSION_SIZE = 15;

/** Number of questions available in the bank. */
export const BANK_SIZE = 100;

export const QUESTIONS: readonly QuestionSeed[] = [
  // ---------------------------------------------------------------------------
  // Statechart fundamentals
  // ---------------------------------------------------------------------------
  {
    id: 'q001',
    prompt: 'How many states can be active at once within a single region?',
    answer: 'Exactly one',
    distractors: [
      'One per boolean flag',
      'As many as declared events',
      'Zero while a transition is pending',
    ],
    why: 'A region is always in exactly one state. Nesting forms a path, so `active.speed_low` is one position, not two parallel states.',
  },
  {
    id: 'q002',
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
  {
    id: 'q003',
    prompt: 'What is a guard?',
    answer: 'A predicate that decides whether a transition may fire',
    distractors: [
      'A function that mutates context',
      'A timer that delays a transition',
      'A state that cannot be left',
    ],
    why: 'Guards are pure questions about the current state, context and event. They never mutate anything.',
  },
  {
    id: 'q004',
    prompt: 'What is context in a state machine?',
    answer: 'Typed extended state that rides alongside the active state',
    distractors: [
      'The set of active states',
      'A list of allowed events',
      "The machine's CSS theme",
    ],
    why: 'Context holds open-ended data such as counts, tokens or lists. It is updated through `assign` actions, not by mutating state nodes.',
  },
  {
    id: 'q005',
    prompt: 'When do `entry` actions run?',
    answer: 'When the state is entered',
    distractors: [
      'When the machine is created',
      'When the state is exited',
      'Before every event, even if the state is inactive',
    ],
    why: 'Entry actions run as part of entering a state, after the transition is selected and before the machine settles.',
  },
  {
    id: 'q006',
    prompt: 'When do `exit` actions run?',
    answer: 'When the state is left',
    distractors: [
      'When the state is entered',
      'When the service is paused',
      'When a guard fails',
    ],
    why: 'Exit actions run while leaving the state. They are the cleanup counterpart to `entry` actions.',
  },
  {
    id: 'q007',
    prompt: 'What does nesting states express?',
    answer: 'The child states exist only while their parent state is active',
    distractors: [
      'The child states can run in parallel with unrelated states',
      'The child states are aliases of the parent',
      'The child states are global and always active',
    ],
    why: "A nested state is part of the parent's lifetime and inherits the parent's transitions. Leaving the parent leaves the whole subtree.",
  },
  {
    id: 'q008',
    prompt: 'What is a compound state?',
    answer: 'A state with child states and an `initial` child',
    distractors: [
      'A state with no children',
      'A state with several parallel regions and no initial child',
      'A state that only holds context',
    ],
    why: 'Compound states contain a nested statechart and declare which child is entered first via `initial`.',
  },
  {
    id: 'q009',
    prompt: 'What is a parallel state?',
    answer: 'A state with multiple regions that are active at the same time',
    distractors: [
      'A state that runs two transitions for one event',
      'A state with exactly one child',
      'A final state with no transitions',
    ],
    why: 'Parallel regions allow several independent sub-states to be active simultaneously. Unlike compound states, there is no single `initial` child.',
  },
  {
    id: 'q010',
    prompt: 'What is an atomic state?',
    answer: 'A state with no child states',
    distractors: [
      'A state with one initial child',
      'A state with parallel regions',
      'A state that owns an actor',
    ],
    why: 'Atomic states are leaves of the state tree. They may still have transitions, actions and tags.',
  },
  {
    id: 'q011',
    prompt: 'What is a final state?',
    answer: 'A terminal node that marks the end of a flow',
    distractors: [
      'A state that cannot have tags',
      'A state that is automatically deleted',
      'A global error state',
    ],
    why: 'A final state is a regular node by convention named `final`. It can carry tags and even transitions, such as a reset back to idle.',
  },
  {
    id: 'q012',
    prompt: 'What are tags used for?',
    answer: 'Labeling states with metadata that components and callbacks can query',
    distractors: [
      'Ordering state declarations',
      'Storing mutable payload data',
      'Defining transition timing',
    ],
    why: 'Tags are string roles such as `busy` or `done`. They flow into callbacks and bindings so consumers can ask about categories instead of exact paths.',
  },
  {
    id: 'q013',
    prompt: 'Which transition kind is driven by elapsed time?',
    answer: '`after`',
    distractors: ['`on`', '`always`', '`entry`'],
    why: '`after` arms a timer when the state is entered and fires once the named delay elapses.',
  },
  {
    id: 'q014',
    prompt: 'Which transition kind is evaluated on state entry without an event?',
    answer: '`always`',
    distractors: ['`on`', '`after`', '`exit`'],
    why: '`always` is eventless: it re-evaluates candidates immediately whenever the state is entered.',
  },
  {
    id: 'q015',
    prompt: 'What is an activity?',
    answer: "Long-running, repeated work bound to a state's lifetime",
    distractors: [
      'A one-shot action that runs once',
      'A nested state machine',
      'A named event payload',
    ],
    why: 'Activities run on an interval while their state is active, support pause/resume/stop, and are cleaned up when the state exits.',
  },
  {
    id: 'q016',
    prompt: 'What is an emitter?',
    answer: 'A pausable stream that a machine listens to',
    distractors: [
      'A child machine the parent sends events to',
      'A delayed transition',
      'A state that emits CSS',
    ],
    why: 'Emitters are source-to-machine actors. The machine handles their `next`, `error` and `complete` notifications like events.',
  },
  {
    id: 'q017',
    prompt: 'What is a child actor?',
    answer: 'A nested interpreter that the parent talks to, usually with `sendTo`',
    distractors: [
      'A stream the parent listens to',
      'A state with no transitions',
      'A generated type file',
    ],
    why: 'Children are machine-to-machine actors. The parent sends events to them and can map their public context into its own `pContext`.',
  },
  {
    id: 'q018',
    prompt: 'Why replace boolean flags with a state machine?',
    answer: 'Impossible combinations become impossible by construction',
    distractors: [
      'It removes the need for tests',
      'It makes every transition asynchronous',
      'It eliminates the need for types',
    ],
    why: 'Flags can combine freely; a machine is in one legal state at a time. The set of valid situations is declared once and enforced.',
  },
  {
    id: 'q019',
    prompt: 'What happens to an `after` timer when the state is left?',
    answer: 'It is cancelled',
    distractors: [
      'It keeps running in the background',
      'It is converted into an event',
      'It fires twice on the next entry',
    ],
    why: 'Timers are scoped to the state visit. Leaving the state clears pending delayed transitions, which is how the library avoids leaked timers.',
  },
  {
    id: 'q020',
    prompt: 'How are multiple transition candidates for the same event evaluated?',
    answer: 'Top-to-bottom; the first candidate whose guards pass wins',
    distractors: [
      'Alphabetically by target name',
      'All candidates run in parallel',
      'The last candidate always wins',
    ],
    why: 'Candidates form an ordered list. Guards run in order, and the first transition whose guards all pass is selected.',
  },

  // ---------------------------------------------------------------------------
  // Core library and runtime
  // ---------------------------------------------------------------------------
  {
    id: 'q021',
    prompt: 'Which package provides `createMachine` and `interpret`?',
    answer: '`@bemedev/app`',
    distractors: [
      '`@bemedev/app-contract`',
      '`@bemedev/app-cli`',
      '`@bemedev/app-valibot`',
    ],
    why: '`@bemedev/app` is the core runtime. It also re-exports the options API, so most projects need only this dependency.',
  },
  {
    id: 'q022',
    prompt: 'What does `createMachine` accept?',
    answer: 'A config and optional type schemas',
    distractors: [
      'Only a React component',
      'A compiled bundle',
      'A list of event handlers',
    ],
    why: '`createMachine(config, types?)` returns a machine. The config is pure data; the types describe context, events and actors.',
  },
  {
    id: 'q023',
    prompt: 'What does `createConfig` return?',
    answer: 'A typed config object, not a Machine instance',
    distractors: [
      'A running service',
      'A generated `app.gen.ts` file',
      'A React hook',
    ],
    why: '`createConfig` only types the config. Use `createMachine` when you need a machine instance.',
  },
  {
    id: 'q024',
    prompt: 'How do you opt into synchronous event processing?',
    answer: 'Set `sync: true` in the type schemas',
    distractors: [
      'Call `interpretSync`',
      "Set `mode: 'sync'`",
      'Add a `sync` state',
    ],
    why: '`sync: true` selects the synchronous machine flavor. Its `send` is synchronous and it uses `Symbol.dispose` instead of `Symbol.asyncDispose`.',
  },
  {
    id: 'q025',
    prompt: 'What is the default runtime flavor?',
    answer: 'Async',
    distractors: ['Sync', 'Parallel', 'It depends on the framework binding'],
    why: 'Async is the default, so actions and guards may await asynchronous work. Sync is opt-in.',
  },
  {
    id: 'q026',
    prompt: 'What does `interpret(machine)` return?',
    answer: 'A service that holds state and processes events',
    distractors: ['A new machine definition', 'A React component', 'A JSON config'],
    why: 'The service is the runtime engine. It owns context, transitions, timers, actors and subscriptions.',
  },
  {
    id: 'q027',
    prompt: 'What must happen before sending events to a service?',
    answer: 'Call `start()`',
    distractors: ['Call `pause()`', 'Call `dispose()`', 'Call `subscribe()` twice'],
    why: 'A service begins in the `idle` status. `start()` enters the initial path and arms timers, activities and actors.',
  },
  {
    id: 'q028',
    prompt: 'Which inputs does `service.send` accept?',
    answer: 'A string event name or an event object with `type` and `payload`',
    distractors: ['Only a number', 'Only a Promise', 'Only a React state setter'],
    why: 'The string shorthand is enough for payload-free events; the object form carries typed payloads.',
  },
  {
    id: 'q029',
    prompt: 'What does `service.value` expose?',
    answer: 'The current state value',
    distractors: [
      'The current context',
      'The list of subscriptions',
      "The machine's file path",
    ],
    why: '`value` is the active state (a string or a nested structure), while `context` holds the extended data.',
  },
  {
    id: 'q030',
    prompt: 'Which statuses can `service.status` report?',
    answer: '`idle`, `working` and `stopped`',
    distractors: [
      '`pending`, `fulfilled` and `rejected`',
      '`mounted`, `updated` and `unmounted`',
      '`open`, `closed` and `paused`',
    ],
    why: 'The interpreter exposes three lifecycle statuses: before start, while running, and after being stopped.',
  },
  {
    id: 'q031',
    prompt: 'What does `service.state` contain?',
    answer: 'The full state snapshot',
    distractors: [
      'Only the context',
      'Only the active tags',
      'Only the initial config',
    ],
    why: '`state` combines the current value, context, tags and status; use selectors when you only need a slice.',
  },
  {
    id: 'q032',
    prompt: 'What does `service.tags` expose?',
    answer: 'The tags active for the current state',
    distractors: [
      'All tags declared anywhere in the machine',
      'The event payloads',
      'The names of all actions',
    ],
    why: 'Tags are inherited through the active state path, so `service.tags` reflects what is true right now.',
  },
  {
    id: 'q033',
    prompt: 'What does `service.config` expose?',
    answer: 'The current state node config',
    distractors: [
      'The full machine config',
      'The package manifest',
      'The generated route tree',
    ],
    why: '`config` is the node for the current state, not the whole machine definition.',
  },
  {
    id: 'q034',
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
  {
    id: 'q035',
    prompt: 'How do you subscribe to every state change?',
    answer: '`service.subscribe((previous, current) => …)`',
    distractors: [
      '`service.watch(value)`',
      '`service.onChange = …`',
      '`useEffect(service)`',
    ],
    why: 'The function subscriber receives the previous and current state on each transition.',
  },
  {
    id: 'q036',
    prompt: 'How do you subscribe only to named events?',
    answer: 'Pass an object subscriber with event keys and an optional `else`',
    distractors: [
      'Pass an array of event names',
      "Use `service.filter('LOGIN')`",
      'Use a guard',
    ],
    why: 'The object subscriber routes `SUCCESS`, `ERROR` and other named events, with `else` as the catch-all.',
  },
  {
    id: 'q037',
    prompt: 'How do you cancel a function subscription?',
    answer: 'Call `unsubscribe()` on the returned subscription',
    distractors: [
      'Call `service.stop()` only',
      'Delete the callback variable',
      "Call `service.send('UNSUBSCRIBE')`",
    ],
    why: '`subscribe` returns a handle; `unsubscribe()` removes the listener. Object subscribers use `close()`.',
  },
  {
    id: 'q038',
    prompt: 'How can you pause and resume all timers and activities?',
    answer: '`service.pause()` and `service.resume()`',
    distractors: [
      '`service.stop()` and `service.start()`',
      '`service.freeze()` and `service.thaw()`',
      '`service.sleep()` and `service.wake()`',
    ],
    why: 'Pause freezes timers and activities without ending the service; resume continues them.',
  },
  {
    id: 'q039',
    prompt: 'What is the structured async disposal method?',
    answer: '`await service[Symbol.asyncDispose]()`',
    distractors: [
      '`service.close()`',
      '`await service.stop()`',
      '`service[Symbol.dispose]()`',
    ],
    why: '`Symbol.asyncDispose` waits for in-flight promises. It is the async counterpart to `dispose()`.',
  },
  {
    id: 'q040',
    prompt: 'What is the synchronous disposal method?',
    answer: '`service.dispose()`',
    distractors: [
      '`service.stopSync()`',
      '`service[Symbol.asyncDispose]()`',
      '`service.clear()`',
    ],
    why: 'Use `dispose()` when you do not need to await pending work.',
  },
  {
    id: 'q041',
    prompt: 'What does `service.stop()` do?',
    answer: 'Stops the service and cancels its timers and activities',
    distractors: [
      'Deletes the machine config',
      'Resets context to `undefined`',
      'Removes all tags from the config',
    ],
    why: 'Stopping ends the current run, cleans up scheduled work and disposes actors. The state remains readable.',
  },
  {
    id: 'q042',
    prompt: 'Does `machine.addOptions(...)` mutate the machine?',
    answer: 'Yes, it mutates it',
    distractors: [
      'No, it returns a new machine',
      'No, it only returns a boolean',
      'Yes, but only in sync machines',
    ],
    why: '`addOptions` mutates the machine or service. Use `provideOptions` when you want an immutable new instance.',
  },
  {
    id: 'q043',
    prompt: 'Does `machine.provideOptions(...)` mutate the machine?',
    answer: 'No, it returns a new machine',
    distractors: [
      'Yes, it mutates it',
      'No, it returns a Promise',
      'Yes, but only for async machines',
    ],
    why: '`provideOptions` is the immutable wiring method. `addOptions` is the mutating alternative.',
  },
  {
    id: 'q044',
    prompt: 'What is the contract?',
    answer: 'The machine config plus its typing surface, with no implementations',
    distractors: [
      'A compiled service',
      'A list of event handlers',
      'A generated CSS theme',
    ],
    why: 'The contract is pure data: config and types. It can be shared with API layers that never import the runtime.',
  },
  {
    id: 'q045',
    prompt: 'Which package exposes `createContract`?',
    answer: '`@bemedev/app-contract`',
    distractors: [
      '`@bemedev/app`',
      '`@bemedev/app-options`',
      '`@bemedev/app-vitest`',
    ],
    why: '`@bemedev/app-contract` is the lightweight contract layer. It is self-contained and does not import `@bemedev/app`.',
  },

  // ---------------------------------------------------------------------------
  // Actions, guards and context
  // ---------------------------------------------------------------------------
  {
    id: 'q046',
    prompt: 'What does `assign` update?',
    answer: 'Context',
    distractors: [
      'The active state',
      'The transition target',
      'The package version',
    ],
    why: '`assign` is the primary action helper for writing context keys. State changes happen through transitions, not assignments.',
  },
  {
    id: 'q047',
    prompt: 'Where do action and guard implementations live?',
    answer: 'In the options, such as `provideOptions` or `createOptions`',
    distractors: [
      "Inside the config's `states`",
      "In the contract's `types`",
      'In `package.json`',
    ],
    why: 'Configs carry names only. Implementations are wired separately, which keeps configs serialisable and replaceable.',
  },
  {
    id: 'q048',
    prompt: 'What is the `action` helper for?',
    answer: 'Wrapping a side effect that is not an `assign`',
    distractors: [
      'Declaring a new state',
      'Validating a config',
      'Creating a React component',
    ],
    why: 'Use `action` for logging, analytics or other effects. Use `assign` when the effect is a context update.',
  },
  {
    id: 'q049',
    prompt: 'What does `sendTo` do?',
    answer: 'Sends an event to a child actor',
    distractors: [
      'Sends an event to the parent process',
      'Starts the HTTP server',
      'Copies context into a file',
    ],
    why: '`sendTo` is the parent-to-child communication primitive for child actors.',
  },
  {
    id: 'q050',
    prompt: 'What are `resend` and `forceSend` for?',
    answer: 'Re-sending events through the machine',
    distractors: [
      'Restarting timers',
      'Cloning the service',
      'Generating TypeScript types',
    ],
    why: 'These helpers re-dispatch events, including cases where the interpreter would otherwise ignore a duplicate.',
  },
  {
    id: 'q051',
    prompt: 'What does `batch` do?',
    answer: 'Runs several actions as one grouped action',
    distractors: [
      'Runs several machines at once',
      'Batches HTTP requests',
      'Merges two contexts permanently',
    ],
    why: '`batch` groups actions so they are applied together as a single option entry.',
  },
  {
    id: 'q052',
    prompt: 'What are `_for`, `_while` and `_doWhile`?',
    answer: 'Loop helpers for actions',
    distractors: ['State node types', 'Delay bounds', 'CLI flags'],
    why: 'They provide bounded loop constructs inside the action helper surface.',
  },
  {
    id: 'q053',
    prompt: 'What do `filter` and `erase` operate on?',
    answer: 'Context data',
    distractors: ['The route tree', 'The active state path', 'The event queue'],
    why: 'They are context helpers: `filter` keeps matching entries and `erase` removes them.',
  },
  {
    id: 'q054',
    prompt: 'What does `pauseActivity` need to identify an activity?',
    answer: 'The activity path, such as `/polling::POLL`',
    distractors: [
      'Only the activity name, such as `POLL`',
      "The machine's version number",
      'The event payload',
    ],
    why: 'Activity lifecycle actions take the `state::activity` path to target the right schedule.',
  },
  {
    id: 'q055',
    prompt: 'What is `guardBatch` used for?',
    answer: 'Composing guards with logical operators',
    distractors: [
      'Running guards in parallel threads',
      'Replacing the context',
      'Creating a new contract',
    ],
    why: '`guardBatch` builds `and`/`or` combinations while keeping guards as pure predicates.',
  },
  {
    id: 'q056',
    prompt: 'Which of these is a built-in guard helper?',
    answer: '`isDefined`',
    distractors: ['`isOnline`', '`isMounted`', '`isAuthenticated`'],
    why: 'The default guard helpers include `isValue`, `isNotValue`, `isDefined` and `isNotDefined`. Others are custom.',
  },
  {
    id: 'q057',
    prompt: 'Do guards mutate context?',
    answer: 'No, guards are pure predicates',
    distractors: [
      'Yes, guards assign context',
      'Only async guards do',
      'Only guards in `always` do',
    ],
    why: 'Guards answer a question; actions perform effects. Keeping that separation makes transitions predictable.',
  },
  {
    id: 'q058',
    prompt: 'If two guarded candidates exist for one event, which runs?',
    answer: 'The first one, top-to-bottom, whose guards pass',
    distractors: [
      'The one with the most actions',
      'Both, in parallel',
      'The one declared last',
    ],
    why: 'Order is semantic. Put specific guards first and a fallback without guards last.',
  },
  {
    id: 'q059',
    prompt: "What does `service.can('LOGIN')` check?",
    answer: 'Whether the active state declares a `LOGIN` transition',
    distractors: [
      'Whether every guard for `LOGIN` passes',
      'Whether `LOGIN` was sent before',
      'Whether the context is valid',
    ],
    why: '`can` covers the structural half. Guards are evaluated only when the event is actually sent.',
  },
  {
    id: 'q060',
    prompt: 'What happens when an event has no matching transition?',
    answer: 'It is ignored, with no crash and no side effect',
    distractors: [
      'It throws in every mode',
      'It restarts the machine',
      'It is automatically re-sent',
    ],
    why: 'Unmatched events are dropped. `can` lets you check beforehand.',
  },
  {
    id: 'q061',
    prompt: 'How should context be updated?',
    answer: 'Through `assign` actions',
    distractors: [
      'By mutating `service.context` directly',
      'By editing the contract object',
      'By sending a context event',
    ],
    why: "`assign` is the supported write path. Direct mutation bypasses the machine's update and notification flow.",
  },
  {
    id: 'q062',
    prompt: 'What is `pContext`?',
    answer: 'Private context, often mapped from a child actor',
    distractors: [
      "The parent's public context",
      'A list of event handlers',
      'A deprecated config option',
    ],
    why: "`pContext` is the private side of context. Child public context can be mapped into the parent's `pContext`.",
  },
  {
    id: 'q063',
    prompt: "What does `assign('logs', { LOGIN: …, else: … })` do?",
    answer: 'Dispatches on the received event, with an `else` fallback',
    distractors: [
      'Assigns an array of logs only',
      'Creates a new state named `logs`',
      'Runs the action only once',
    ],
    why: 'The object form maps event types to updaters and uses `else` for unmatched events.',
  },
  {
    id: 'q064',
    prompt: 'Which async helper options are available on async machines?',
    answer: '`max`, `then` and `catch`',
    distractors: [
      '`retry`, `timeout` and `fallback`',
      '`signal`, `abort` and `queue`',
      '`sync`, `block` and `yield`',
    ],
    why: 'Async `assign`, `action` and `sendTo` accept `max`, `then` and `catch` to control awaited work.',
  },
  {
    id: 'q065',
    prompt: 'What is a self-transition?',
    answer: 'A transition whose target is the same state',
    distractors: [
      'A transition with no target',
      'A transition guarded by `always`',
      'A transition that stops the service',
    ],
    why: 'A self-transition leaves and re-enters the same state, so its `exit` and `entry` actions run again.',
  },

  // ---------------------------------------------------------------------------
  // Actors, activities and timing
  // ---------------------------------------------------------------------------
  {
    id: 'q066',
    prompt: 'With several `after` delays, which one wins?',
    answer: 'The shortest delay whose guard passes',
    distractors: [
      'The longest delay',
      'The first declared delay, regardless of guards',
      'All of them, in order',
    ],
    why: '`after` candidates are evaluated by time and guards; the earliest passing candidate fires.',
  },
  {
    id: 'q067',
    prompt: 'What happens with a circular `always` chain, A → B → A?',
    answer: 'It is treated as a no-op',
    distractors: [
      'It throws a stack overflow',
      'It loops forever',
      'It stops the service permanently',
    ],
    why: 'The interpreter detects circular eventless transitions and avoids an infinite loop.',
  },
  {
    id: 'q068',
    prompt: 'Which package backs activity intervals?',
    answer: '`@bemedev/interval3`',
    distractors: [
      '`@bemedev/app-cli`',
      '`@bemedev/sleep`',
      '`@bemedev/app-valibot`',
    ],
    why: '`interval3` is a cancellable interval whose delay is recomputed on every pass, enabling dynamic cadence.',
  },
  {
    id: 'q069',
    prompt: 'When is a dynamic activity delay re-evaluated?',
    answer: 'Before every pass',
    distractors: [
      'Only once at machine creation',
      'Only when the service starts',
      'Only after an error',
    ],
    why: 'Because the delay is read again before each tick, context changes such as backoff are honored.',
  },
  {
    id: 'q070',
    prompt: 'What happens when an activity delay is below the minimum?',
    answer: 'The activity is paused and a warning is recorded',
    distractors: [
      'The delay is clamped silently',
      'The service throws and exits',
      'The activity runs immediately in a tight loop',
    ],
    why: 'Out-of-range delays are rejected; the activity pauses and the warning is collected instead of arming a bad timer.',
  },
  {
    id: 'q071',
    prompt: 'What happens when an activity delay exceeds the maximum?',
    answer: 'The activity is paused and a warning is recorded',
    distractors: [
      'The delay is truncated to one hour',
      'The activity becomes an emitter',
      'The service restarts',
    ],
    why: 'The same bounds check applies at the top end. The activity does not arm an invalid timer.',
  },
  {
    id: 'q072',
    prompt: 'What is the identifier format for an activity?',
    answer: '`/<state>::<activity>`',
    distractors: [
      '`<activity>@<state>`',
      '`<state>.<activity>`',
      '`<activity>#<state>`',
    ],
    why: 'Lifecycle actions target activities by the state path plus `::` plus the activity name, for example `/polling::POLL`.',
  },
  {
    id: 'q073',
    prompt: "What is an emitter's lifecycle tied to?",
    answer: 'The state that declares it',
    distractors: [
      'The whole process lifetime',
      'The React component tree',
      'The package installation',
    ],
    why: 'State-scoped emitters subscribe on entry and unsubscribe on exit, so streams do not leak.',
  },
  {
    id: 'q074',
    prompt: 'When does a state-scoped emitter start?',
    answer: 'When its state is entered',
    distractors: [
      'When the module is imported',
      'When the service is disposed',
      'When a guard fails',
    ],
    why: "Emitter startup follows the state's lifetime. Entering starts the source; exiting stops it.",
  },
  {
    id: 'q075',
    prompt: 'How are emitter notifications handled?',
    answer: 'Like events, through `next`, `error` and `complete` handlers',
    distractors: [
      'By mutating the config directly',
      'By restarting the interpreter',
      'By throwing an exception',
    ],
    why: "Emitter output is mapped into the machine's event handling, keeping the runtime model uniform.",
  },
  {
    id: 'q076',
    prompt: 'Which methods does `Pausable<T>` expose?',
    answer: '`subscribe`, `start`, `stop`, `pause` and `resume`',
    distractors: [
      '`then`, `catch` and `finally`',
      '`open`, `close` and `flush`',
      '`get`, `set` and `delete`',
    ],
    why: '`Pausable` is the framework-agnostic contract for emitter sources, including buffering while paused.',
  },
  {
    id: 'q077',
    prompt: 'What does pausing an emitter do with incoming values?',
    answer: 'Buffers them until resume',
    distractors: [
      'Drops them',
      'Sends them to the parent as errors',
      'Converts them into activities',
    ],
    why: "Pause stops delivery but keeps the source's values buffered; resume replays the buffer and continues.",
  },
  {
    id: 'q078',
    prompt: "How can a child's public context reach the parent?",
    answer: "Through the child's `contexts` mapping into the parent's `pContext`",
    distractors: [
      "By reading the child's DOM",
      'By writing to `localStorage`',
      'Only by re-creating the child',
    ],
    why: "The `contexts` mapping projects child context into the parent's private context, giving a typed communication channel.",
  },
  {
    id: 'q079',
    prompt: 'What is `sendTo` used for?',
    answer: 'Sending an event to a child actor',
    distractors: [
      'Sending an email',
      'Sending context to `localStorage`',
      'Sending a transition to a guard',
    ],
    why: 'It is the parent-to-child event API. Child events can be declared in `actorsMap` for typing.',
  },
  {
    id: 'q080',
    prompt: 'Where are actor implementations attached?',
    answer: 'In the options `actors` section',
    distractors: [
      "In the config's `states`",
      'In the `package.json` scripts',
      'In the generated route tree',
    ],
    why: 'The config declares actor names and handlers; the options attach the actual emitter or child source.',
  },

  // ---------------------------------------------------------------------------
  // Tooling and ecosystem
  // ---------------------------------------------------------------------------
  {
    id: 'q081',
    prompt: 'Which files does the CLI scan for machines by default?',
    answer: '`*.machine.ts` and `*.fsm.ts`',
    distractors: ['`*.contract.ts` only', '`*.component.tsx`', '`*.test.ts` only'],
    why: 'Machine generation is the default pass and discovers `*.machine.ts` and `*.fsm.ts` files.',
  },
  {
    id: 'q082',
    prompt: 'What does `app-cli generate --contract` produce?',
    answer: '`app.contract.gen.ts` from `*.contract.ts` files',
    distractors: [
      '`app.gen.ts` from machine files',
      'A new `package.json`',
      'A compiled JavaScript bundle',
    ],
    why: 'The `--contract` flag switches to the contract-only pass and writes contract types.',
  },
  {
    id: 'q083',
    prompt: 'What is the default output of `app-cli generate`?',
    answer: '`app.gen.ts`',
    distractors: ['`app.contract.gen.ts`', '`index.html`', '`tsconfig.json`'],
    why: 'Machine registrations go to `app.gen.ts`; contract registrations use the opt-in `--contract` pass.',
  },
  {
    id: 'q084',
    prompt: 'Which command is an alias for `app-cli watch`?',
    answer: '`app-cli dev`',
    distractors: ['`app-cli serve`', '`app-cli start`', '`app-cli build`'],
    why: '`dev` is the watch alias, useful during development.',
  },
  {
    id: 'q085',
    prompt: 'How does the CLI parse machine files?',
    answer: 'With an AST, through `parseTree` and `ts-morph`',
    distractors: [
      'By executing every file',
      'With a regular expression only',
      'With a browser DOM parser',
    ],
    why: 'Static AST analysis lets the CLI extract names, paths, events and options reliably without running user code.',
  },
  {
    id: 'q086',
    prompt: 'Why are generated ambient types useful?',
    answer:
      'A machine or contract name resolves its full typing surface without an import chain',
    distractors: [
      'They remove the need for TypeScript',
      'They make runtime checks faster',
      'They replace `package.json` exports',
    ],
    why: 'The generated files augment the `Register` interface, so a name is enough to resolve events, context, tags and paths.',
  },
  {
    id: 'q087',
    prompt: 'What is the shape of a contract?',
    answer: '`{ config, types, descriptions, describe }`',
    distractors: [
      '`{ service, state, context }`',
      '`{ atoms, molecules, organisms }`',
      '`{ routes, loaders, components }`',
    ],
    why: 'The contract bundles the pure config, its types, and description metadata. It exposes no runtime.',
  },
  {
    id: 'q088',
    prompt: 'What is `describe` for?',
    answer: 'Attaching human- and agent-facing prose without polluting the config',
    distractors: [
      'Generating CSS',
      'Running validations',
      'Starting the interpreter',
    ],
    why: 'Descriptions are metadata. They make machine definitions more readable for people and AI agents while keeping config pure.',
  },
  {
    id: 'q089',
    prompt: 'Does `createOptions` need a machine instance?',
    answer: 'No, it builds from the contract alone',
    distractors: [
      'Yes, it requires `interpret`',
      'Only for sync machines',
      'Only for async machines',
    ],
    why: 'The contract carries the config and types, which is enough to build the options surface.',
  },
  {
    id: 'q090',
    prompt: 'When do a transition’s `actions` run?',
    answer: 'When the transition fires',
    distractors: [
      'When the state is entered',
      'When the machine is created',
      'After every event, even without a transition',
    ],
    why: 'Transition actions run once the transition is selected, between the `exit` and `entry` actions of the states it leaves and enters.',
  },
  {
    id: 'q091',
    prompt: 'How do `on` and `after` transitions differ?',
    answer: '`on` reacts to events; `after` reacts to elapsed time',
    distractors: [
      '`on` reacts to time; `after` reacts to events',
      'Both require an explicit event',
      '`after` only runs once per machine',
    ],
    why: '`on` is event-driven, while `after` schedules a transition after a given delay.',
  },
  {
    id: 'q092',
    prompt: 'What can `assign` accept as its first argument?',
    answer: 'A context key, or a function for the whole context',
    distractors: ['Only a context key', 'Only an event name', 'A CSS selector'],
    why: '`assign(key, fn)` writes one context path; `assign(fn)` merges the function result into the context.',
  },
  {
    id: 'q093',
    prompt: 'Which React hook selects state or a context slice?',
    answer: '`useState` from `@bemedev/app-reactjs`',
    distractors: [
      '`useReducer` from React',
      '`useMachineState`',
      '`useContextSlice`',
    ],
    why: '`useState(service, { selector })` subscribes to a selected slice and re-renders only when it changes.',
  },
  {
    id: 'q094',
    prompt: 'Which React hook checks whether an event can be accepted?',
    answer: '`useCan`',
    distractors: ['`useSend`', '`useEvent`', '`useGuard`'],
    why: "`useCan(service)('INCREMENT')` returns a reactive boolean, with `.and` and `.or` composition.",
  },
  {
    id: 'q095',
    prompt: 'Which React hook checks state hierarchy?',
    answer: '`useIsInside`',
    distractors: ['`useStateValue`', '`useTags`', '`useMachine`'],
    why: "`useIsInside(service)('authenticated')` asks whether the machine is inside a state path.",
  },
  {
    id: 'q096',
    prompt: 'Which Solid primitive creates the service helpers?',
    answer: '`createService`',
    distractors: ['`useService`', '`createMachine`', '`createStore`'],
    why: '`createService(service)` returns reactive `state`, `can` and `isInside` primitives.',
  },
  {
    id: 'q097',
    prompt: 'Which Solid primitive creates a reactive state accessor?',
    answer: '`createState`',
    distractors: ['`createSignal`', '`createEffect`', '`createMemo`'],
    why: '`createState(service, { selector })` returns an accessor that tracks the selected state.',
  },
  {
    id: 'q098',
    prompt: 'Which helper generates declarative Vitest sequences?',
    answer: '`constructTests`',
    distractors: ['`createTests`', '`testMachine`', '`useTests`'],
    why: '`constructTests(service)` returns spreadable tuples such as `start`, `send` and `useStateValue` for Vitest.',
  },
  {
    id: 'q099',
    prompt: 'Which function validates a machine config and throws on failure?',
    answer: '`validateMachine` (alias `validate`)',
    distractors: ['`checkMachine`', '`parseConfig`', '`createConfig`'],
    why: '`@bemedev/app-valibot` exports `validateMachine`; its `.safe` variant returns `{ success, issues }` instead of throwing.',
  },
  {
    id: 'q100',
    prompt: 'How many libraries are published in the `@bemedev/app*` family?',
    answer: 'Ten',
    distractors: ['Three', 'Seven', 'Twenty'],
    why: 'The family ships ten published libraries: core, contract, options, CLI, React, Solid, Valibot, Vitest, interval3 and shared helpers.',
  },
];

/** Fisher-Yates shuffle on a copy of the input. */
function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = copy[i];
    copy[i] = copy[j];
    copy[j] = current;
  }

  return copy;
}

/**
 * Builds one quiz session: a random sample of questions, each with its options
 * shuffled. The answer rank therefore changes on every page load, independently
 * of the order in the bank.
 *
 * The draw is without replacement and deduplicates by both `id` and `prompt`, so
 * a session can never contain the same question twice — even if the bank is
 * edited carelessly and gains a duplicate entry.
 */
export function createSession(size = SESSION_SIZE): SessionQuestion[] {
  const limit = Math.min(Math.max(size, 0), BANK_SIZE);
  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();
  const picked: QuestionSeed[] = [];

  for (const question of shuffle(QUESTIONS)) {
    if (seenIds.has(question.id) || seenPrompts.has(question.prompt)) continue;

    seenIds.add(question.id);
    seenPrompts.add(question.prompt);
    picked.push(question);

    if (picked.length >= limit) break;
  }

  return picked.map(question => {
    const options = shuffle([question.answer, ...question.distractors]);
    return { ...question, options, correct: options.indexOf(question.answer) };
  });
}
