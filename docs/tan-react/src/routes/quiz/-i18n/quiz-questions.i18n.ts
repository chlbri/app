import { create } from '@bemedev/i18n';

/**
 * Quiz bank, questions `q001` to `q100` — English, French and Spanish.
 *
 * The base config (`en`) mirrors `-questions.ts`; the other locales keep the
 * same key tree, the same three distractors and every backticked code fragment
 * untouched.
 *
 * Braces are reserved for message placeholders by `@bemedev/i18n`, so code
 * samples that would contain `{ ... }` are expressed as prose here.
 */
export const machine = create(
  'quiz-questions',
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
        why: '`@bemedev/app` is the core runtime. It also re-exports the options API, so most projects need only this dependency.',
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
        prompt: 'How does a machine handle asynchronous work?',
        answer: 'With a promise actor declared on the state',
        distractors: [
          'By returning a promise from `send`',
          'With an `AsyncOptions` object',
          'With `sync: true`',
        ],
        why: 'There is a single synchronous runtime; async work is declared as a promise actor whose source lives in `actors.promises` and whose `then`/`catch` transitions run when it settles.',
      },
      q025: {
        prompt: 'What does `send(event)` return?',
        answer: '`void`; state updates synchronously',
        distractors: [
          'A Promise of the next state',
          'A new machine instance',
          'A boolean',
        ],
        why: '`send` is synchronous in the unified runtime; state and subscribers update before it returns.',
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
          'A list of event handlers',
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
        why: 'Configs carry names only. Implementations are wired separately, which keeps configs serialisable and replaceable.',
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

      q051: {
        prompt: 'What does `batch` do?',
        answer: 'Runs several actions as one grouped action',
        distractors: [
          'Runs several machines at once',
          'Batches HTTP requests',
          'Merges two contexts permanently',
        ],
        why: '`batch` groups actions so they are applied together as a single option entry.',
      },
      q052: {
        prompt: 'What are `_for`, `_while` and `_doWhile`?',
        answer: 'Loop helpers for actions',
        distractors: ['State node types', 'Delay bounds', 'CLI flags'],
        why: 'They provide bounded loop constructs inside the action helper surface.',
      },
      q053: {
        prompt: 'What do `filter` and `erase` operate on?',
        answer: 'Context data',
        distractors: ['The route tree', 'The active state path', 'The event queue'],
        why: 'They are context helpers: `filter` keeps matching entries and `erase` removes them.',
      },
      q054: {
        prompt: 'What does `pauseActivity` need to identify an activity?',
        answer: 'The activity path, such as `/polling::POLL`',
        distractors: [
          'Only the activity name, such as `POLL`',
          "The machine's version number",
          'The event payload',
        ],
        why: 'Activity lifecycle actions take the `state::activity` path to target the right schedule.',
      },
      q055: {
        prompt: 'What is `guardBatch` used for?',
        answer: 'Composing guards with logical operators',
        distractors: [
          'Running guards in parallel threads',
          'Replacing the context',
          'Creating a new contract',
        ],
        why: '`guardBatch` builds `and`/`or` combinations while keeping guards as pure predicates.',
      },
      q056: {
        prompt: 'Which of these is a built-in guard helper?',
        answer: '`isDefined`',
        distractors: ['`isOnline`', '`isMounted`', '`isAuthenticated`'],
        why: 'The default guard helpers include `isValue`, `isNotValue`, `isDefined` and `isNotDefined`. Others are custom.',
      },
      q057: {
        prompt: 'Do guards mutate context?',
        answer: 'No, guards are pure predicates',
        distractors: [
          'Yes, guards assign context',
          'Only async guards do',
          'Only guards in `always` do',
        ],
        why: 'Guards answer a question; actions perform effects. Keeping that separation makes transitions predictable.',
      },
      q058: {
        prompt: 'If two guarded candidates exist for one event, which runs?',
        answer: 'The first one, top-to-bottom, whose guards pass',
        distractors: [
          'The one with the most actions',
          'Both, in parallel',
          'The one declared last',
        ],
        why: 'Order is semantic. Put specific guards first and a fallback without guards last.',
      },
      q059: {
        prompt: "What does `service.can('LOGIN')` check?",
        answer: 'Whether the active state declares a `LOGIN` transition',
        distractors: [
          'Whether every guard for `LOGIN` passes',
          'Whether `LOGIN` was sent before',
          'Whether the context is valid',
        ],
        why: '`can` covers the structural half. Guards are evaluated only when the event is actually sent.',
      },
      q060: {
        prompt: 'What happens when an event has no matching transition?',
        answer: 'It is ignored, with no crash and no side effect',
        distractors: [
          'It throws in every mode',
          'It restarts the machine',
          'It is automatically re-sent',
        ],
        why: 'Unmatched events are dropped. `can` lets you check beforehand.',
      },
      q061: {
        prompt: 'How should context be updated?',
        answer: 'Through `assign` actions',
        distractors: [
          'By mutating `service.context` directly',
          'By editing the contract object',
          'By sending a context event',
        ],
        why: "`assign` is the supported write path. Direct mutation bypasses the machine's update and notification flow.",
      },
      q062: {
        prompt: 'What is `pContext`?',
        answer: 'Private context, often mapped from a child actor',
        distractors: [
          "The parent's public context",
          'A list of event handlers',
          'A deprecated config option',
        ],
        why: "`pContext` is the private side of context. Child public context can be mapped into the parent's `pContext`.",
      },
      q063: {
        prompt: "What does `assign('logs', …)` do with per-event handlers?",
        answer: 'Dispatches on the received event, with an `else` fallback',
        distractors: [
          'Assigns an array of logs only',
          'Creates a new state named `logs`',
          'Runs the action only once',
        ],
        why: 'The object form maps event types to updaters and uses `else` for unmatched events.',
      },
      q064: {
        prompt: 'How do you declare asynchronous work in a state?',
        answer:
          '`actors` with a `load` entry holding `then`, `catch` and `finally`, with the source in `actors.promises`',
        distractors: [
          '`AsyncOptions` on `assign`/`action`/`sendTo`',
          '`sync: true` in the types',
          'An `async` action function',
        ],
        why: 'Async work moved to promise actors; action and guard helpers are synchronous and no longer take `AsyncOptions`.',
      },
      q065: {
        prompt: 'What is a self-transition?',
        answer: 'A transition whose target is the same state',
        distractors: [
          'A transition with no target',
          'A transition guarded by `always`',
          'A transition that stops the service',
        ],
        why: 'A self-transition leaves and re-enters the same state, so its `exit` and `entry` actions run again.',
      },
      q066: {
        prompt: 'With several `after` delays, which one wins?',
        answer: 'The shortest delay whose guard passes',
        distractors: [
          'The longest delay',
          'The first declared delay, regardless of guards',
          'All of them, in order',
        ],
        why: '`after` candidates are evaluated by time and guards; the earliest passing candidate fires.',
      },
      q067: {
        prompt: 'What happens with a circular `always` chain, A → B → A?',
        answer: 'It is treated as a no-op',
        distractors: [
          'It throws a stack overflow',
          'It loops forever',
          'It stops the service permanently',
        ],
        why: 'The interpreter detects circular eventless transitions and avoids an infinite loop.',
      },
      q068: {
        prompt: 'Which package backs activity intervals?',
        answer: '`@bemedev/interval3`',
        distractors: [
          '`@bemedev/app-cli`',
          '`@bemedev/sleep`',
          '`@bemedev/app-valibot`',
        ],
        why: '`interval3` is a cancellable interval whose delay is recomputed on every pass, enabling dynamic cadence.',
      },
      q069: {
        prompt: 'When is a dynamic activity delay re-evaluated?',
        answer: 'Before every pass',
        distractors: [
          'Only once at machine creation',
          'Only when the service starts',
          'Only after an error',
        ],
        why: 'Because the delay is read again before each tick, context changes such as backoff are honored.',
      },
      q070: {
        prompt: 'What happens when an activity delay is below the minimum?',
        answer: 'The activity is paused and a warning is recorded',
        distractors: [
          'The delay is clamped silently',
          'The service throws and exits',
          'The activity runs immediately in a tight loop',
        ],
        why: 'Out-of-range delays are rejected; the activity pauses and the warning is collected instead of arming a bad timer.',
      },
      q071: {
        prompt: 'What happens when an activity delay exceeds the maximum?',
        answer: 'The activity is paused and a warning is recorded',
        distractors: [
          'The delay is truncated to one hour',
          'The activity becomes an emitter',
          'The service restarts',
        ],
        why: 'The same bounds check applies at the top end. The activity does not arm an invalid timer.',
      },
      q072: {
        prompt: 'What is the identifier format for an activity?',
        answer: '`/<state>::<activity>`',
        distractors: [
          '`<activity>@<state>`',
          '`<state>.<activity>`',
          '`<activity>#<state>`',
        ],
        why: 'Lifecycle actions target activities by the state path plus `::` plus the activity name, for example `/polling::POLL`.',
      },
      q073: {
        prompt: "What is an emitter's lifecycle tied to?",
        answer: 'The state that declares it',
        distractors: [
          'The whole process lifetime',
          'The React component tree',
          'The package installation',
        ],
        why: 'State-scoped emitters subscribe on entry and unsubscribe on exit, so streams do not leak.',
      },
      q074: {
        prompt: 'When does a state-scoped emitter start?',
        answer: 'When its state is entered',
        distractors: [
          'When the module is imported',
          'When the service is disposed',
          'When a guard fails',
        ],
        why: "Emitter startup follows the state's lifetime. Entering starts the source; exiting stops it.",
      },
      q075: {
        prompt: 'How are emitter notifications handled?',
        answer: 'Like events, through `next`, `error` and `complete` handlers',
        distractors: [
          'By mutating the config directly',
          'By restarting the interpreter',
          'By throwing an exception',
        ],
        why: "Emitter output is mapped into the machine's event handling, keeping the runtime model uniform.",
      },
      q076: {
        prompt: 'Which methods does `Pausable<T>` expose?',
        answer: '`subscribe`, `start`, `stop`, `pause` and `resume`',
        distractors: [
          '`then`, `catch` and `finally`',
          '`open`, `close` and `flush`',
          '`get`, `set` and `delete`',
        ],
        why: '`Pausable` is the framework-agnostic contract for emitter sources, including buffering while paused.',
      },
      q077: {
        prompt: 'What does pausing an emitter do with incoming values?',
        answer: 'Buffers them until resume',
        distractors: [
          'Drops them',
          'Sends them to the parent as errors',
          'Converts them into activities',
        ],
        why: "Pause stops delivery but keeps the source's values buffered; resume replays the buffer and continues.",
      },
      q078: {
        prompt: "How can a child's public context reach the parent?",
        answer:
          "Through the child's `contexts` mapping into the parent's `pContext`",
        distractors: [
          "By reading the child's DOM",
          'By writing to `localStorage`',
          'Only by re-creating the child',
        ],
        why: "The `contexts` mapping projects child context into the parent's private context, giving a typed communication channel.",
      },
      q079: {
        prompt: 'What is `sendTo` used for?',
        answer: 'Sending an event to a child actor',
        distractors: [
          'Sending an email',
          'Sending context to `localStorage`',
          'Sending a transition to a guard',
        ],
        why: 'It is the parent-to-child event API. Child events can be declared in `actorsMap` for typing.',
      },
      q080: {
        prompt: 'Where are actor implementations attached?',
        answer: 'In the options `actors` section',
        distractors: [
          "In the config's `states`",
          'In the `package.json` scripts',
          'In the generated route tree',
        ],
        why: 'The config declares actor names and handlers; the options attach the actual emitter or child source.',
      },
      q081: {
        prompt: 'Which files does the CLI scan for machines by default?',
        answer: '`*.machine.ts` and `*.fsm.ts`',
        distractors: [
          '`*.contract.ts` only',
          '`*.component.tsx`',
          '`*.test.ts` only',
        ],
        why: 'Machine generation is the default pass and discovers `*.machine.ts` and `*.fsm.ts` files.',
      },
      q082: {
        prompt: 'What does `app-cli generate --contract` produce?',
        answer: '`app.contract.gen.ts` from `*.contract.ts` files',
        distractors: [
          '`app.gen.ts` from machine files',
          'A new `package.json`',
          'A compiled JavaScript bundle',
        ],
        why: 'The `--contract` flag switches to the contract-only pass and writes contract types.',
      },
      q083: {
        prompt: 'What is the default output of `app-cli generate`?',
        answer: '`app.gen.ts`',
        distractors: ['`app.contract.gen.ts`', '`index.html`', '`tsconfig.json`'],
        why: 'Machine registrations go to `app.gen.ts`; contract registrations use the opt-in `--contract` pass.',
      },
      q084: {
        prompt: 'Which command is an alias for `app-cli watch`?',
        answer: '`app-cli dev`',
        distractors: ['`app-cli serve`', '`app-cli start`', '`app-cli build`'],
        why: '`dev` is the watch alias, useful during development.',
      },
      q085: {
        prompt: 'How does the CLI parse machine files?',
        answer: 'With an AST, through `parseTree` and `ts-morph`',
        distractors: [
          'By executing every file',
          'With a regular expression only',
          'With a browser DOM parser',
        ],
        why: 'Static AST analysis lets the CLI extract names, paths, events and options reliably without running user code.',
      },
      q086: {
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
      q087: {
        prompt: 'What is the shape of a contract?',
        answer: 'The keys `config`, `types`, `descriptions` and `describe`',
        distractors: [
          'The keys `service`, `state` and `context`',
          'The keys `atoms`, `molecules` and `organisms`',
          'The keys `routes`, `loaders` and `components`',
        ],
        why: 'The contract bundles the pure config, its types, and description metadata. It exposes no runtime.',
      },
      q088: {
        prompt: 'What is `describe` for?',
        answer:
          'Attaching human- and agent-facing prose without polluting the config',
        distractors: [
          'Generating CSS',
          'Running validations',
          'Starting the interpreter',
        ],
        why: 'Descriptions are metadata. They make machine definitions more readable for people and AI agents while keeping config pure.',
      },
      q089: {
        prompt: 'Does `createOptions` need a machine instance?',
        answer: 'No, it builds from the contract alone',
        distractors: [
          'Yes, it requires `interpret`',
          'Only for sync machines',
          'Only for async machines',
        ],
        why: 'The contract carries the config and types, which is enough to build the options surface.',
      },
      q090: {
        prompt: 'When do a transition’s `actions` run?',
        answer: 'When the transition fires',
        distractors: [
          'When the state is entered',
          'When the machine is created',
          'After every event, even without a transition',
        ],
        why: 'Transition actions run once the transition is selected, between the `exit` and `entry` actions of the states it leaves and enters.',
      },
      q091: {
        prompt: 'How do `on` and `after` transitions differ?',
        answer: '`on` reacts to events; `after` reacts to elapsed time',
        distractors: [
          '`on` reacts to time; `after` reacts to events',
          'Both require an explicit event',
          '`after` only runs once per machine',
        ],
        why: '`on` is event-driven, while `after` schedules a transition after a given delay.',
      },
      q092: {
        prompt: 'What can `assign` accept as its first argument?',
        answer: 'A context key, or a function for the whole context',
        distractors: ['Only a context key', 'Only an event name', 'A CSS selector'],
        why: '`assign(key, fn)` writes one context path; `assign(fn)` merges the function result into the context.',
      },
      q093: {
        prompt: 'Which React hook selects state or a context slice?',
        answer: '`useState` from `@bemedev/app-reactjs`',
        distractors: [
          '`useReducer` from React',
          '`useMachineState`',
          '`useContextSlice`',
        ],
        why: 'The React `useState` hook takes the service and a selector, and re-renders only when the selected slice changes.',
      },
      q094: {
        prompt: 'Which React hook checks whether an event can be accepted?',
        answer: '`useCan`',
        distractors: ['`useSend`', '`useEvent`', '`useGuard`'],
        why: "`useCan(service)('INCREMENT')` returns a reactive boolean, with `.and` and `.or` composition.",
      },
      q095: {
        prompt: 'Which React hook checks state hierarchy?',
        answer: '`useIsInside`',
        distractors: ['`useStateValue`', '`useTags`', '`useMachine`'],
        why: "`useIsInside(service)('authenticated')` asks whether the machine is inside a state path.",
      },
      q096: {
        prompt: 'Which Solid primitive creates the service helpers?',
        answer: '`createService`',
        distractors: ['`useService`', '`createMachine`', '`createStore`'],
        why: '`createService(service)` returns reactive `state`, `can` and `isInside` primitives.',
      },
      q097: {
        prompt: 'Which Solid primitive creates a reactive state accessor?',
        answer: '`createState`',
        distractors: ['`createSignal`', '`createEffect`', '`createMemo`'],
        why: 'The Solid `createState` primitive takes the service and a selector and returns an accessor that tracks the selected state.',
      },
      q098: {
        prompt: 'Which helper generates declarative Vitest sequences?',
        answer: '`constructTests`',
        distractors: ['`createTests`', '`testMachine`', '`useTests`'],
        why: '`constructTests(service)` returns spreadable tuples such as `start`, `send` and `useStateValue` for Vitest.',
      },
      q099: {
        prompt: 'Which function validates a machine config and throws on failure?',
        answer: '`validateMachine` (alias `validate`)',
        distractors: ['`checkMachine`', '`parseConfig`', '`createConfig`'],
        why: '`@bemedev/app-valibot` exports `validateMachine`; its `.safe` variant returns a success/issues result instead of throwing.',
      },
      q100: {
        prompt: 'How many libraries are published in the `@bemedev/app*` family?',
        answer: 'Nine',
        distractors: ['Seven', 'Eight', 'Ten'],
        why: 'The family ships nine published libraries: core, contract, options, CLI, React, Solid, Valibot, Vitest and `@bemedev/machines`. `@bemedev/interval3` and `@bemedev/app-utils-bemedev` stay internal.',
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
        why: '`@bemedev/app` est le runtime principal. Il réexporte aussi l’API d’options, si bien que la plupart des projets n’ont besoin que de cette dépendance.',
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
        prompt: 'Comment une machine gère-t-elle le travail asynchrone ?',
        answer: 'Avec un acteur promesse déclaré sur l’état',
        distractors: [
          'En renvoyant une promesse depuis `send`',
          'Avec un objet `AsyncOptions`',
          'Avec `sync: true`',
        ],
        why: 'Il existe un seul runtime synchrone ; le travail asynchrone se déclare comme un acteur promesse dont la source vit dans `actors.promises` et dont les transitions `then`/`catch` s’exécutent à la résolution.',
      },
      q025: {
        prompt: 'Que renvoie `send(event)` ?',
        answer: '`void` ; l’état est mis à jour de façon synchrone',
        distractors: [
          'Une Promise de l’état suivant',
          'Une nouvelle instance de machine',
          'Un booléen',
        ],
        why: '`send` est synchrone dans le runtime unifié ; l’état et les abonnés sont mis à jour avant son retour.',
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
          'Une liste de gestionnaires d’événements',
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
        why: '`assign` est l’action principale pour écrire les clés du contexte. Les changements d’état se font par les transitions, pas par les affectations.',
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

      q051: {
        prompt: 'Que fait `batch` ?',
        answer: 'Exécute plusieurs actions comme une seule action groupée',
        distractors: [
          'Lance plusieurs machines en même temps',
          'Regroupe les requêtes HTTP',
          'Fusionne définitivement deux contextes',
        ],
        why: '`batch` regroupe des actions pour qu’elles soient appliquées ensemble, comme une seule entrée d’options.',
      },
      q052: {
        prompt: 'Que sont `_for`, `_while` et `_doWhile` ?',
        answer: 'Des assistants de boucle pour les actions',
        distractors: [
          'Des types de nœuds d’état',
          'Des bornes de délai',
          'Des options de la CLI',
        ],
        why: 'Ils fournissent des constructions de boucle bornées au sein de la surface d’assistants d’actions.',
      },
      q053: {
        prompt: 'Sur quoi opèrent `filter` et `erase` ?',
        answer: 'Les données du contexte',
        distractors: [
          'L’arbre de routes',
          'Le chemin de l’état actif',
          'La file d’événements',
        ],
        why: 'Ce sont des assistants de contexte : `filter` conserve les entrées correspondantes et `erase` les supprime.',
      },
      q054: {
        prompt:
          'De quoi `pauseActivity` a-t-il besoin pour identifier une activité ?',
        answer: 'Le chemin de l’activité, par exemple `/polling::POLL`',
        distractors: [
          'Uniquement le nom de l’activité, par exemple `POLL`',
          'Le numéro de version de la machine',
          'La charge utile de l’événement',
        ],
        why: 'Les actions de cycle de vie d’activité prennent le chemin `state::activity` pour cibler la bonne planification.',
      },
      q055: {
        prompt: 'À quoi sert `guardBatch` ?',
        answer: 'À composer des gardes avec des opérateurs logiques',
        distractors: [
          'À exécuter des gardes dans des threads parallèles',
          'À remplacer le contexte',
          'À créer un nouveau contrat',
        ],
        why: '`guardBatch` construit des combinaisons `and`/`or` tout en gardant les gardes comme des prédicats purs.',
      },
      q056: {
        prompt: 'Lequel de ces éléments est un assistant de garde intégré ?',
        answer: '`isDefined`',
        distractors: ['`isOnline`', '`isMounted`', '`isAuthenticated`'],
        why: 'Les assistants de garde par défaut incluent `isValue`, `isNotValue`, `isDefined` et `isNotDefined`. Les autres sont personnalisés.',
      },
      q057: {
        prompt: 'Les gardes modifient-elles le contexte ?',
        answer: 'Non, les gardes sont des prédicats purs',
        distractors: [
          'Oui, les gardes affectent le contexte',
          'Seules les gardes asynchrones le font',
          'Seules les gardes dans `always` le font',
        ],
        why: 'Les gardes répondent à une question ; les actions produisent des effets. Cette séparation rend les transitions prévisibles.',
      },
      q058: {
        prompt:
          'Si deux candidats gardés existent pour un même événement, lequel s’exécute ?',
        answer: 'Le premier, de haut en bas, dont les gardes passent',
        distractors: [
          'Celui qui a le plus d’actions',
          'Les deux, en parallèle',
          'Celui déclaré en dernier',
        ],
        why: 'L’ordre est sémantique. Placez les gardes spécifiques en premier et un repli sans garde en dernier.',
      },
      q059: {
        prompt: "Que vérifie `service.can('LOGIN')` ?",
        answer: 'Si l’état actif déclare une transition `LOGIN`',
        distractors: [
          'Si toutes les gardes de `LOGIN` passent',
          'Si `LOGIN` a déjà été envoyé',
          'Si le contexte est valide',
        ],
        why: '`can` couvre la moitié structurelle. Les gardes ne sont évaluées que lorsque l’événement est réellement envoyé.',
      },
      q060: {
        prompt:
          'Que se passe-t-il lorsqu’un événement n’a aucune transition correspondante ?',
        answer: 'Il est ignoré, sans plantage ni effet de bord',
        distractors: [
          'Il lève une erreur dans tous les modes',
          'Il redémarre la machine',
          'Il est renvoyé automatiquement',
        ],
        why: 'Les événements sans correspondance sont écartés. `can` vous permet de vérifier au préalable.',
      },
      q061: {
        prompt: 'Comment le contexte doit-il être mis à jour ?',
        answer: 'Par des actions `assign`',
        distractors: [
          'En mutant directement `service.context`',
          'En modifiant l’objet de contrat',
          'En envoyant un événement de contexte',
        ],
        why: '`assign` est le chemin d’écriture pris en charge. La mutation directe contourne le flux de mise à jour et de notification de la machine.',
      },
      q062: {
        prompt: 'Qu’est-ce que `pContext` ?',
        answer: 'Le contexte privé, souvent projeté depuis un acteur enfant',
        distractors: [
          'Le contexte public du parent',
          'Une liste de gestionnaires d’événements',
          'Une option de configuration obsolète',
        ],
        why: '`pContext` est le côté privé du contexte. Le contexte public d’un enfant peut être projeté dans le `pContext` du parent.',
      },
      q063: {
        prompt:
          "Que fait `assign('logs', …)` avec des gestionnaires par événement ?",
        answer: 'Il dispatche sur l’événement reçu, avec un repli `else`',
        distractors: [
          'Il affecte uniquement un tableau de journaux',
          'Il crée un nouvel état nommé `logs`',
          'Il exécute l’action une seule fois',
        ],
        why: 'La forme objet associe les types d’événements à des mises à jour et utilise `else` pour les événements sans correspondance.',
      },
      q064: {
        prompt: 'Comment déclarer un travail asynchrone dans un état ?',
        answer:
          '`actors` avec une entrée `load` contenant `then`, `catch` et `finally`, avec la source dans `actors.promises`',
        distractors: [
          '`AsyncOptions` sur `assign`/`action`/`sendTo`',
          '`sync: true` dans les types',
          'Une fonction d’action `async`',
        ],
        why: 'Le travail asynchrone est passé aux acteurs promesse ; les helpers d’action et de garde sont synchrones et ne prennent plus `AsyncOptions`.',
      },
      q065: {
        prompt: 'Qu’est-ce qu’une transition réflexive ?',
        answer: 'Une transition dont la cible est le même état',
        distractors: [
          'Une transition sans cible',
          'Une transition gardée par `always`',
          'Une transition qui arrête le service',
        ],
        why: 'Une transition réflexive quitte puis réentre dans le même état, donc ses actions `exit` et `entry` sont rejouées.',
      },
      q066: {
        prompt: 'Avec plusieurs délais `after`, lequel l’emporte ?',
        answer: 'Le délai le plus court dont la garde passe',
        distractors: [
          'Le délai le plus long',
          'Le premier délai déclaré, quelles que soient les gardes',
          'Tous, dans l’ordre',
        ],
        why: 'Les candidats `after` sont évalués selon le temps et les gardes ; le candidat valide le plus précoce se déclenche.',
      },
      q067: {
        prompt: 'Que se passe-t-il avec une chaîne `always` circulaire, A → B → A ?',
        answer: 'Elle est traitée comme une absence d’opération',
        distractors: [
          'Elle provoque un débordement de pile',
          'Elle boucle indéfiniment',
          'Elle arrête définitivement le service',
        ],
        why: 'L’interpréteur détecte les transitions circulaires sans événement et évite une boucle infinie.',
      },
      q068: {
        prompt: 'Quel paquet sous-tend les intervalles d’activité ?',
        answer: '`@bemedev/interval3`',
        distractors: [
          '`@bemedev/app-cli`',
          '`@bemedev/sleep`',
          '`@bemedev/app-valibot`',
        ],
        why: '`interval3` est un intervalle annulable dont le délai est recalculé à chaque passe, ce qui permet une cadence dynamique.',
      },
      q069: {
        prompt: 'Quand le délai d’une activité dynamique est-il réévalué ?',
        answer: 'Avant chaque passage',
        distractors: [
          'Une seule fois à la création de la machine',
          'Uniquement au démarrage du service',
          'Uniquement après une erreur',
        ],
        why: 'Comme le délai est relu avant chaque tick, les changements de contexte tels que le backoff sont respectés.',
      },
      q070: {
        prompt:
          'Que se passe-t-il lorsqu’un délai d’activité est inférieur au minimum ?',
        answer: 'L’activité est mise en pause et un avertissement est enregistré',
        distractors: [
          'Le délai est silencieusement ramené dans les bornes',
          'Le service lève une erreur et quitte',
          'L’activité s’exécute immédiatement en boucle serrée',
        ],
        why: 'Les délais hors limites sont rejetés ; l’activité se met en pause et l’avertissement est collecté au lieu d’armer un minuteur invalide.',
      },
      q071: {
        prompt: 'Que se passe-t-il lorsqu’un délai d’activité dépasse le maximum ?',
        answer: 'L’activité est mise en pause et un avertissement est enregistré',
        distractors: [
          'Le délai est tronqué à une heure',
          'L’activité devient un émetteur',
          'Le service redémarre',
        ],
        why: 'Le même contrôle de bornes s’applique à la limite haute. L’activité n’arme pas de minuteur invalide.',
      },
      q072: {
        prompt: 'Quel est le format d’identifiant d’une activité ?',
        answer: '`/<state>::<activity>`',
        distractors: [
          '`<activity>@<state>`',
          '`<state>.<activity>`',
          '`<activity>#<state>`',
        ],
        why: 'Les actions de cycle de vie ciblent les activités par le chemin d’état, puis `::`, puis le nom de l’activité, par exemple `/polling::POLL`.',
      },
      q073: {
        prompt: 'À quoi est lié le cycle de vie d’un émetteur ?',
        answer: 'À l’état qui le déclare',
        distractors: [
          'À toute la durée de vie du processus',
          'À l’arbre de composants React',
          'À l’installation du paquet',
        ],
        why: 'Les émetteurs liés à un état s’abonnent à l’entrée et se désabonnent à la sortie, de sorte que les flux ne fuient pas.',
      },
      q074: {
        prompt: 'Quand un émetteur lié à un état démarre-t-il ?',
        answer: 'Lorsque son état est entré',
        distractors: [
          'Lorsque le module est importé',
          'Lorsque le service est libéré',
          'Lorsqu’une garde échoue',
        ],
        why: 'Le démarrage de l’émetteur suit la durée de vie de l’état. Entrer démarre la source ; sortir l’arrête.',
      },
      q075: {
        prompt: 'Comment les notifications d’émetteur sont-elles gérées ?',
        answer:
          'Comme des événements, via les gestionnaires `next`, `error` et `complete`',
        distractors: [
          'En mutant directement la configuration',
          'En redémarrant l’interpréteur',
          'En lançant une exception',
        ],
        why: 'La sortie de l’émetteur est projetée dans la gestion des événements de la machine, ce qui garde le modèle d’exécution uniforme.',
      },
      q076: {
        prompt: 'Quelles méthodes `Pausable<T>` expose-t-il ?',
        answer: '`subscribe`, `start`, `stop`, `pause` et `resume`',
        distractors: [
          '`then`, `catch` et `finally`',
          '`open`, `close` et `flush`',
          '`get`, `set` et `delete`',
        ],
        why: '`Pausable` est le contrat indépendant du framework pour les sources d’émetteurs, y compris la mise en tampon pendant la pause.',
      },
      q077: {
        prompt: 'Que fait la mise en pause d’un émetteur des valeurs entrantes ?',
        answer: 'Elle les met en tampon jusqu’à la reprise',
        distractors: [
          'Elle les ignore',
          'Elle les envoie au parent comme erreurs',
          'Elle les convertit en activités',
        ],
        why: 'La pause arrête la livraison mais conserve les valeurs de la source en tampon ; la reprise rejoue le tampon et continue.',
      },
      q078: {
        prompt:
          'Comment le contexte public d’un enfant peut-il atteindre le parent ?',
        answer:
          'Via la projection `contexts` de l’enfant vers le `pContext` du parent',
        distractors: [
          'En lisant le DOM de l’enfant',
          'En écrivant dans `localStorage`',
          'Uniquement en recréant l’enfant',
        ],
        why: 'La projection `contexts` projette le contexte de l’enfant dans le contexte privé du parent, offrant un canal de communication typé.',
      },
      q079: {
        prompt: 'À quoi sert `sendTo` ?',
        answer: 'À envoyer un événement à un acteur enfant',
        distractors: [
          'À envoyer un e-mail',
          'À envoyer le contexte à `localStorage`',
          'À envoyer une transition à une garde',
        ],
        why: 'C’est l’API d’événements du parent vers l’enfant. Les événements de l’enfant peuvent être déclarés dans `actorsMap` pour le typage.',
      },
      q080: {
        prompt: 'Où les implémentations d’acteurs sont-elles attachées ?',
        answer: 'Dans la section `actors` des options',
        distractors: [
          'Dans les `states` de la configuration',
          'Dans les scripts de `package.json`',
          'Dans l’arbre de routes généré',
        ],
        why: 'La configuration déclare les noms d’acteurs et les gestionnaires ; les options attachent l’émetteur ou la source enfant réelle.',
      },
      q081: {
        prompt:
          'Quels fichiers la CLI analyse-t-elle pour les machines par défaut ?',
        answer: '`*.machine.ts` et `*.fsm.ts`',
        distractors: [
          '`*.contract.ts` uniquement',
          '`*.component.tsx`',
          '`*.test.ts` uniquement',
        ],
        why: 'La génération de machines est la passe par défaut et découvre les fichiers `*.machine.ts` et `*.fsm.ts`.',
      },
      q082: {
        prompt: 'Que produit `app-cli generate --contract` ?',
        answer: '`app.contract.gen.ts` à partir des fichiers `*.contract.ts`',
        distractors: [
          '`app.gen.ts` à partir des fichiers machines',
          'Un nouveau `package.json`',
          'Un bundle JavaScript compilé',
        ],
        why: 'L’option `--contract` bascule sur la passe dédiée aux contrats et écrit les types de contrats.',
      },
      q083: {
        prompt: 'Quelle est la sortie par défaut de `app-cli generate` ?',
        answer: '`app.gen.ts`',
        distractors: ['`app.contract.gen.ts`', '`index.html`', '`tsconfig.json`'],
        why: 'Les enregistrements de machines vont dans `app.gen.ts` ; les enregistrements de contrats utilisent la passe `--contract`, à activer explicitement.',
      },
      q084: {
        prompt: 'Quelle commande est un alias de `app-cli watch` ?',
        answer: '`app-cli dev`',
        distractors: ['`app-cli serve`', '`app-cli start`', '`app-cli build`'],
        why: '`dev` est l’alias de watch, utile pendant le développement.',
      },
      q085: {
        prompt: 'Comment la CLI analyse-t-elle les fichiers de machines ?',
        answer: 'Avec un AST, via `parseTree` et `ts-morph`',
        distractors: [
          'En exécutant chaque fichier',
          'Avec une expression régulière uniquement',
          'Avec un analyseur DOM de navigateur',
        ],
        why: 'L’analyse statique par AST permet à la CLI d’extraire les noms, chemins, événements et options de manière fiable, sans exécuter le code utilisateur.',
      },
      q086: {
        prompt: 'Pourquoi les types ambiants générés sont-ils utiles ?',
        answer:
          'Un nom de machine ou de contrat résout toute sa surface de typage sans chaîne d’imports',
        distractors: [
          'Ils suppriment le besoin de TypeScript',
          'Ils accélèrent les vérifications à l’exécution',
          'Ils remplacent les exports de `package.json`',
        ],
        why: 'Les fichiers générés enrichissent l’interface `Register`, de sorte qu’un nom suffit à résoudre les événements, le contexte, les tags et les chemins.',
      },
      q087: {
        prompt: 'Quelle est la forme d’un contrat ?',
        answer: 'Les clés `config`, `types`, `descriptions` et `describe`',
        distractors: [
          'Les clés `service`, `state` et `context`',
          'Les clés `atoms`, `molecules` et `organisms`',
          'Les clés `routes`, `loaders` et `components`',
        ],
        why: 'Le contrat regroupe la configuration pure, ses types et les métadonnées de description. Il n’expose aucun runtime.',
      },
      q088: {
        prompt: 'À quoi sert `describe` ?',
        answer:
          'À attacher une prose destinée aux humains et aux agents sans polluer la configuration',
        distractors: [
          'À générer du CSS',
          'À exécuter des validations',
          'À démarrer l’interpréteur',
        ],
        why: 'Les descriptions sont des métadonnées. Elles rendent les définitions de machines plus lisibles pour les personnes et les agents IA tout en gardant la configuration pure.',
      },
      q089: {
        prompt: '`createOptions` a-t-il besoin d’une instance de machine ?',
        answer: 'Non, il se construit à partir du contrat seul',
        distractors: [
          'Oui, il exige `interpret`',
          'Uniquement pour les machines synchrones',
          'Uniquement pour les machines asynchrones',
        ],
        why: 'Le contrat porte la configuration et les types, ce qui suffit pour construire la surface des options.',
      },
      q090: {
        prompt: 'Quand les `actions` d’une transition s’exécutent-elles ?',
        answer: 'Lorsque la transition se déclenche',
        distractors: [
          'Lorsque l’état est entré',
          'Lorsque la machine est créée',
          'Après chaque événement, même sans transition',
        ],
        why: 'Les actions de transition s’exécutent une fois la transition sélectionnée, entre les actions `exit` et `entry` des états quittés et entrés.',
      },
      q091: {
        prompt: 'Quelle est la différence entre les transitions `on` et `after` ?',
        answer: '`on` réagit aux événements ; `after` réagit au temps écoulé',
        distractors: [
          '`on` réagit au temps ; `after` réagit aux événements',
          'Les deux exigent un événement explicite',
          '`after` ne s’exécute qu’une fois par machine',
        ],
        why: '`on` est piloté par les événements, tandis que `after` planifie une transition après un délai donné.',
      },
      q092: {
        prompt: 'Que peut accepter `assign` comme premier argument ?',
        answer: 'Une clé de contexte, ou une fonction pour tout le contexte',
        distractors: [
          'Uniquement une clé de contexte',
          'Uniquement un nom d’événement',
          'Un sélecteur CSS',
        ],
        why: '`assign(key, fn)` écrit un chemin du contexte ; `assign(fn)` fusionne le résultat de la fonction dans le contexte.',
      },
      q093: {
        prompt: 'Quel hook React sélectionne l’état ou une tranche de contexte ?',
        answer: '`useState` de `@bemedev/app-reactjs`',
        distractors: [
          '`useReducer` de React',
          '`useMachineState`',
          '`useContextSlice`',
        ],
        why: 'Le hook React `useState` prend le service et un sélecteur, et ne se re-rend que lorsque la tranche sélectionnée change.',
      },
      q094: {
        prompt: 'Quel hook React vérifie si un événement peut être accepté ?',
        answer: '`useCan`',
        distractors: ['`useSend`', '`useEvent`', '`useGuard`'],
        why: "`useCan(service)('INCREMENT')` renvoie un booléen réactif, avec la composition `.and` et `.or`.",
      },
      q095: {
        prompt: 'Quel hook React vérifie la hiérarchie des états ?',
        answer: '`useIsInside`',
        distractors: ['`useStateValue`', '`useTags`', '`useMachine`'],
        why: "`useIsInside(service)('authenticated')` demande si la machine se trouve dans un chemin d’état.",
      },
      q096: {
        prompt: 'Quelle primitive Solid crée les assistants de service ?',
        answer: '`createService`',
        distractors: ['`useService`', '`createMachine`', '`createStore`'],
        why: '`createService(service)` renvoie les primitives réactives `state`, `can` et `isInside`.',
      },
      q097: {
        prompt: 'Quelle primitive Solid crée un accesseur d’état réactif ?',
        answer: '`createState`',
        distractors: ['`createSignal`', '`createEffect`', '`createMemo`'],
        why: 'La primitive Solid `createState` prend le service et un sélecteur et renvoie un accesseur qui suit l’état sélectionné.',
      },
      q098: {
        prompt: 'Quel assistant génère des séquences Vitest déclaratives ?',
        answer: '`constructTests`',
        distractors: ['`createTests`', '`testMachine`', '`useTests`'],
        why: '`constructTests(service)` renvoie des tuples dépliables tels que `start`, `send` et `useStateValue` pour Vitest.',
      },
      q099: {
        prompt:
          'Quelle fonction valide une configuration de machine et lève une erreur en cas d’échec ?',
        answer: '`validateMachine` (alias `validate`)',
        distractors: ['`checkMachine`', '`parseConfig`', '`createConfig`'],
        why: '`@bemedev/app-valibot` exporte `validateMachine` ; sa variante `.safe` renvoie un résultat succès/problèmes au lieu de lever une erreur.',
      },
      q100: {
        prompt:
          'Combien de bibliothèques sont publiées dans la famille `@bemedev/app*` ?',
        answer: 'Neuf',
        distractors: ['Sept', 'Huit', 'Dix'],
        why: 'La famille fournit neuf bibliothèques publiées : core, contract, options, CLI, React, Solid, Valibot, Vitest et `@bemedev/machines`. `@bemedev/interval3` et `@bemedev/app-utils-bemedev` restent internes.',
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
        why: '`@bemedev/app` es el runtime principal. También reexporta la API de opciones, por lo que la mayoría de los proyectos solo necesitan esta dependencia.',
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
        prompt: '¿Cómo gestiona una máquina el trabajo asíncrono?',
        answer: 'Con un actor promesa declarado en el estado',
        distractors: [
          'Devolviendo una promesa desde `send`',
          'Con un objeto `AsyncOptions`',
          'Con `sync: true`',
        ],
        why: 'Existe un único runtime síncrono; el trabajo asíncrono se declara como un actor promesa cuya fuente vive en `actors.promises` y cuyas transiciones `then`/`catch` se ejecutan al asentarse.',
      },
      q025: {
        prompt: '¿Qué devuelve `send(event)`?',
        answer: '`void`; el estado se actualiza de forma síncrona',
        distractors: [
          'Una Promise del siguiente estado',
          'Una nueva instancia de máquina',
          'Un booleano',
        ],
        why: '`send` es síncrono en el runtime unificado; el estado y los suscriptores se actualizan antes de que retorne.',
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
          'Una lista de manejadores de eventos',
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

      q051: {
        prompt: '¿Qué hace `batch`?',
        answer: 'Ejecuta varias acciones como una sola acción agrupada',
        distractors: [
          'Ejecuta varias máquinas a la vez',
          'Agrupa solicitudes HTTP',
          'Fusiona dos contextos de forma permanente',
        ],
        why: '`batch` agrupa acciones para que se apliquen juntas como una única entrada de opciones.',
      },
      q052: {
        prompt: '¿Qué son `_for`, `_while` y `_doWhile`?',
        answer: 'Ayudantes de bucle para acciones',
        distractors: [
          'Tipos de nodo de estado',
          'Límites de retardo',
          'Opciones de la CLI',
        ],
        why: 'Proporcionan construcciones de bucle acotadas dentro de la superficie de ayudantes de acciones.',
      },
      q053: {
        prompt: '¿Sobre qué operan `filter` y `erase`?',
        answer: 'Los datos del contexto',
        distractors: [
          'El árbol de rutas',
          'La ruta de estado activa',
          'La cola de eventos',
        ],
        why: 'Son ayudantes de contexto: `filter` conserva las entradas que coinciden y `erase` las elimina.',
      },
      q054: {
        prompt: '¿Qué necesita `pauseActivity` para identificar una actividad?',
        answer: 'La ruta de la actividad, como `/polling::POLL`',
        distractors: [
          'Solo el nombre de la actividad, como `POLL`',
          'El número de versión de la máquina',
          'La carga útil del evento',
        ],
        why: 'Las acciones del ciclo de vida de la actividad toman la ruta `state::activity` para apuntar a la programación correcta.',
      },
      q055: {
        prompt: '¿Para qué sirve `guardBatch`?',
        answer: 'Para componer guardas con operadores lógicos',
        distractors: [
          'Para ejecutar guardas en hilos paralelos',
          'Para reemplazar el contexto',
          'Para crear un nuevo contrato',
        ],
        why: '`guardBatch` construye combinaciones `and`/`or` manteniendo las guardas como predicados puros.',
      },
      q056: {
        prompt: '¿Cuál de estos es un ayudante de guarda integrado?',
        answer: '`isDefined`',
        distractors: ['`isOnline`', '`isMounted`', '`isAuthenticated`'],
        why: 'Los ayudantes de guarda por defecto incluyen `isValue`, `isNotValue`, `isDefined` e `isNotDefined`. Los demás son personalizados.',
      },
      q057: {
        prompt: '¿Modifican las guardas el contexto?',
        answer: 'No, las guardas son predicados puros',
        distractors: [
          'Sí, las guardas asignan el contexto',
          'Solo lo hacen las guardas asíncronas',
          'Solo las guardas en `always`',
        ],
        why: 'Las guardas responden a una pregunta; las acciones producen efectos. Mantener esa separación hace que las transiciones sean predecibles.',
      },
      q058: {
        prompt:
          'Si existen dos candidatos con guardas para un mismo evento, ¿cuál se ejecuta?',
        answer: 'El primero, de arriba abajo, cuyas guardas pasan',
        distractors: [
          'El que tiene más acciones',
          'Ambos, en paralelo',
          'El declarado al final',
        ],
        why: 'El orden es semántico. Pon las guardas específicas primero y un respaldo sin guardas al final.',
      },
      q059: {
        prompt: "¿Qué comprueba `service.can('LOGIN')`?",
        answer: 'Si el estado activo declara una transición `LOGIN`',
        distractors: [
          'Si todas las guardas de `LOGIN` pasan',
          'Si `LOGIN` se envió antes',
          'Si el contexto es válido',
        ],
        why: '`can` cubre la mitad estructural. Las guardas solo se evalúan cuando el evento se envía realmente.',
      },
      q060: {
        prompt: '¿Qué ocurre cuando un evento no tiene transición correspondiente?',
        answer: 'Se ignora, sin fallos ni efectos secundarios',
        distractors: [
          'Lanza un error en todos los modos',
          'Reinicia la máquina',
          'Se reenvía automáticamente',
        ],
        why: 'Los eventos sin coincidencia se descartan. `can` te permite comprobarlo de antemano.',
      },
      q061: {
        prompt: '¿Cómo debería actualizarse el contexto?',
        answer: 'Mediante acciones `assign`',
        distractors: [
          'Mutando `service.context` directamente',
          'Editando el objeto de contrato',
          'Enviando un evento de contexto',
        ],
        why: '`assign` es la vía de escritura admitida. La mutación directa omite el flujo de actualización y notificación de la máquina.',
      },
      q062: {
        prompt: '¿Qué es `pContext`?',
        answer: 'El contexto privado, a menudo mapeado desde un actor hijo',
        distractors: [
          'El contexto público del padre',
          'Una lista de manejadores de eventos',
          'Una opción de configuración obsoleta',
        ],
        why: '`pContext` es el lado privado del contexto. El contexto público del hijo puede mapearse en el `pContext` del padre.',
      },
      q063: {
        prompt: "¿Qué hace `assign('logs', …)` con manejadores por evento?",
        answer: 'Despacha según el evento recibido, con un respaldo `else`',
        distractors: [
          'Asigna solo un array de registros',
          'Crea un nuevo estado llamado `logs`',
          'Ejecuta la acción una sola vez',
        ],
        why: 'La forma de objeto asigna tipos de evento a actualizadores y usa `else` para los eventos sin coincidencia.',
      },
      q064: {
        prompt: '¿Cómo declarar trabajo asíncrono en un estado?',
        answer:
          '`actors` con una entrada `load` que contiene `then`, `catch` y `finally`, con la fuente en `actors.promises`',
        distractors: [
          '`AsyncOptions` en `assign`/`action`/`sendTo`',
          '`sync: true` en los tipos',
          'Una función de acción `async`',
        ],
        why: 'El trabajo asíncrono pasó a los actores promesa; los helpers de acción y guarda son síncronos y ya no aceptan `AsyncOptions`.',
      },
      q065: {
        prompt: '¿Qué es una transición reflexiva?',
        answer: 'Una transición cuyo destino es el mismo estado',
        distractors: [
          'Una transición sin destino',
          'Una transición protegida por `always`',
          'Una transición que detiene el servicio',
        ],
        why: 'Una transición reflexiva sale y vuelve a entrar en el mismo estado, por lo que sus acciones `exit` y `entry` se ejecutan de nuevo.',
      },
      q066: {
        prompt: 'Con varios retardos `after`, ¿cuál gana?',
        answer: 'El retardo más corto cuya guarda pasa',
        distractors: [
          'El retardo más largo',
          'El primer retardo declarado, independientemente de las guardas',
          'Todos, en orden',
        ],
        why: 'Los candidatos `after` se evalúan por tiempo y guardas; el candidato válido más temprano se dispara.',
      },
      q067: {
        prompt: '¿Qué ocurre con una cadena `always` circular, A → B → A?',
        answer: 'Se trata como una operación nula',
        distractors: [
          'Provoca un desbordamiento de pila',
          'Se repite para siempre',
          'Detiene el servicio de forma permanente',
        ],
        why: 'El intérprete detecta las transiciones circulares sin evento y evita un bucle infinito.',
      },
      q068: {
        prompt: '¿Qué paquete respalda los intervalos de actividad?',
        answer: '`@bemedev/interval3`',
        distractors: [
          '`@bemedev/app-cli`',
          '`@bemedev/sleep`',
          '`@bemedev/app-valibot`',
        ],
        why: '`interval3` es un intervalo cancelable cuyo retardo se recalcula en cada pasada, lo que permite una cadencia dinámica.',
      },
      q069: {
        prompt: '¿Cuándo se reevalúa el retardo de una actividad dinámica?',
        answer: 'Antes de cada pasada',
        distractors: [
          'Solo una vez al crear la máquina',
          'Solo cuando arranca el servicio',
          'Solo después de un error',
        ],
        why: 'Como el retardo se vuelve a leer antes de cada tick, se respetan los cambios de contexto como el backoff.',
      },
      q070: {
        prompt:
          '¿Qué ocurre cuando el retardo de una actividad está por debajo del mínimo?',
        answer: 'La actividad se pausa y se registra una advertencia',
        distractors: [
          'El retardo se ajusta en silencio',
          'El servicio lanza un error y termina',
          'La actividad se ejecuta de inmediato en un bucle cerrado',
        ],
        why: 'Los retardos fuera de rango se rechazan; la actividad se pausa y la advertencia se recopila en lugar de armar un temporizador inválido.',
      },
      q071: {
        prompt: '¿Qué ocurre cuando el retardo de una actividad supera el máximo?',
        answer: 'La actividad se pausa y se registra una advertencia',
        distractors: [
          'El retardo se trunca a una hora',
          'La actividad se convierte en un emisor',
          'El servicio se reinicia',
        ],
        why: 'La misma comprobación de límites se aplica al extremo superior. La actividad no arma un temporizador no válido.',
      },
      q072: {
        prompt: '¿Cuál es el formato del identificador de una actividad?',
        answer: '`/<state>::<activity>`',
        distractors: [
          '`<activity>@<state>`',
          '`<state>.<activity>`',
          '`<activity>#<state>`',
        ],
        why: 'Las acciones del ciclo de vida apuntan a las actividades mediante la ruta de estado más `::` más el nombre de la actividad, por ejemplo `/polling::POLL`.',
      },
      q073: {
        prompt: '¿A qué está ligado el ciclo de vida de un emisor?',
        answer: 'Al estado que lo declara',
        distractors: [
          'A toda la vida del proceso',
          'Al árbol de componentes de React',
          'A la instalación del paquete',
        ],
        why: 'Los emisores con alcance de estado se suscriben al entrar y se desuscriben al salir, para que los flujos no se filtren.',
      },
      q074: {
        prompt: '¿Cuándo arranca un emisor con alcance de estado?',
        answer: 'Cuando se entra en su estado',
        distractors: [
          'Cuando se importa el módulo',
          'Cuando se libera el servicio',
          'Cuando falla una guarda',
        ],
        why: 'El arranque del emisor sigue la vida del estado. Entrar inicia la fuente; salir la detiene.',
      },
      q075: {
        prompt: '¿Cómo se gestionan las notificaciones del emisor?',
        answer:
          'Como eventos, mediante los manejadores `next`, `error` y `complete`',
        distractors: [
          'Mutando la configuración directamente',
          'Reiniciando el intérprete',
          'Lanzando una excepción',
        ],
        why: 'La salida del emisor se mapea en el manejo de eventos de la máquina, lo que mantiene uniforme el modelo de ejecución.',
      },
      q076: {
        prompt: '¿Qué métodos expone `Pausable<T>`?',
        answer: '`subscribe`, `start`, `stop`, `pause` y `resume`',
        distractors: [
          '`then`, `catch` y `finally`',
          '`open`, `close` y `flush`',
          '`get`, `set` y `delete`',
        ],
        why: '`Pausable` es el contrato independiente del framework para las fuentes de emisores, incluido el almacenamiento en búfer durante la pausa.',
      },
      q077: {
        prompt: '¿Qué hace la pausa de un emisor con los valores entrantes?',
        answer: 'Los almacena en búfer hasta la reanudación',
        distractors: [
          'Los descarta',
          'Los envía al padre como errores',
          'Los convierte en actividades',
        ],
        why: 'La pausa detiene la entrega pero mantiene en búfer los valores de la fuente; la reanudación reproduce el búfer y continúa.',
      },
      q078: {
        prompt: '¿Cómo puede el contexto público de un hijo llegar al padre?',
        answer:
          'Mediante el mapeo `contexts` del hijo hacia el `pContext` del padre',
        distractors: [
          'Leyendo el DOM del hijo',
          'Escribiendo en `localStorage`',
          'Solo recreando el hijo',
        ],
        why: 'El mapeo `contexts` proyecta el contexto del hijo en el contexto privado del padre, lo que ofrece un canal de comunicación tipado.',
      },
      q079: {
        prompt: '¿Para qué se usa `sendTo`?',
        answer: 'Para enviar un evento a un actor hijo',
        distractors: [
          'Para enviar un correo electrónico',
          'Para enviar el contexto a `localStorage`',
          'Para enviar una transición a una guarda',
        ],
        why: 'Es la API de eventos del padre al hijo. Los eventos del hijo pueden declararse en `actorsMap` para el tipado.',
      },
      q080: {
        prompt: '¿Dónde se conectan las implementaciones de actores?',
        answer: 'En la sección `actors` de las opciones',
        distractors: [
          'En los `states` de la configuración',
          'En los scripts de `package.json`',
          'En el árbol de rutas generado',
        ],
        why: 'La configuración declara los nombres de los actores y los manejadores; las opciones conectan el emisor o la fuente hija real.',
      },
      q081: {
        prompt:
          '¿Qué archivos analiza la CLI para las máquinas de forma predeterminada?',
        answer: '`*.machine.ts` y `*.fsm.ts`',
        distractors: [
          'Solo `*.contract.ts`',
          '`*.component.tsx`',
          'Solo `*.test.ts`',
        ],
        why: 'La generación de máquinas es la pasada predeterminada y descubre los archivos `*.machine.ts` y `*.fsm.ts`.',
      },
      q082: {
        prompt: '¿Qué produce `app-cli generate --contract`?',
        answer: '`app.contract.gen.ts` a partir de los archivos `*.contract.ts`',
        distractors: [
          '`app.gen.ts` a partir de los archivos de máquina',
          'Un nuevo `package.json`',
          'Un paquete JavaScript compilado',
        ],
        why: 'La opción `--contract` cambia a la pasada solo de contratos y escribe los tipos de contrato.',
      },
      q083: {
        prompt: '¿Cuál es la salida predeterminada de `app-cli generate`?',
        answer: '`app.gen.ts`',
        distractors: ['`app.contract.gen.ts`', '`index.html`', '`tsconfig.json`'],
        why: 'Los registros de máquinas van a `app.gen.ts`; los registros de contratos usan la pasada `--contract`, que es opcional.',
      },
      q084: {
        prompt: '¿Qué comando es un alias de `app-cli watch`?',
        answer: '`app-cli dev`',
        distractors: ['`app-cli serve`', '`app-cli start`', '`app-cli build`'],
        why: '`dev` es el alias de watch, útil durante el desarrollo.',
      },
      q085: {
        prompt: '¿Cómo analiza la CLI los archivos de máquina?',
        answer: 'Con un AST, mediante `parseTree` y `ts-morph`',
        distractors: [
          'Ejecutando cada archivo',
          'Solo con una expresión regular',
          'Con un analizador DOM de navegador',
        ],
        why: 'El análisis estático mediante AST permite a la CLI extraer nombres, rutas, eventos y opciones de forma fiable sin ejecutar el código del usuario.',
      },
      q086: {
        prompt: '¿Por qué son útiles los tipos ambientales generados?',
        answer:
          'Un nombre de máquina o de contrato resuelve toda su superficie de tipado sin una cadena de importaciones',
        distractors: [
          'Eliminan la necesidad de TypeScript',
          'Hacen más rápidas las comprobaciones en tiempo de ejecución',
          'Reemplazan las exportaciones de `package.json`',
        ],
        why: 'Los archivos generados amplían la interfaz `Register`, así que un nombre basta para resolver eventos, contexto, etiquetas y rutas.',
      },
      q087: {
        prompt: '¿Cuál es la forma de un contrato?',
        answer: 'Las claves `config`, `types`, `descriptions` y `describe`',
        distractors: [
          'Las claves `service`, `state` y `context`',
          'Las claves `atoms`, `molecules` y `organisms`',
          'Las claves `routes`, `loaders` y `components`',
        ],
        why: 'El contrato agrupa la configuración pura, sus tipos y los metadatos de descripción. No expone ningún runtime.',
      },
      q088: {
        prompt: '¿Para qué sirve `describe`?',
        answer:
          'Para adjuntar texto dirigido a personas y agentes sin contaminar la configuración',
        distractors: [
          'Para generar CSS',
          'Para ejecutar validaciones',
          'Para arrancar el intérprete',
        ],
        why: 'Las descripciones son metadatos. Hacen que las definiciones de máquina sean más legibles para las personas y los agentes de IA mientras mantienen pura la configuración.',
      },
      q089: {
        prompt: '¿Necesita `createOptions` una instancia de máquina?',
        answer: 'No, se construye solo a partir del contrato',
        distractors: [
          'Sí, requiere `interpret`',
          'Solo para máquinas síncronas',
          'Solo para máquinas asíncronas',
        ],
        why: 'El contrato contiene la configuración y los tipos, lo que basta para construir la superficie de opciones.',
      },
      q090: {
        prompt: '¿Cuándo se ejecutan las `actions` de una transición?',
        answer: 'Cuando la transición se dispara',
        distractors: [
          'Cuando se entra en el estado',
          'Cuando se crea la máquina',
          'Después de cada evento, incluso sin transición',
        ],
        why: 'Las acciones de transición se ejecutan una vez seleccionada la transición, entre las acciones `exit` y `entry` de los estados que se abandonan y se entran.',
      },
      q091: {
        prompt: '¿En qué se diferencian las transiciones `on` y `after`?',
        answer: '`on` reacciona a eventos; `after` reacciona al tiempo transcurrido',
        distractors: [
          '`on` reacciona al tiempo; `after` reacciona a los eventos',
          'Ambas requieren un evento explícito',
          '`after` solo se ejecuta una vez por máquina',
        ],
        why: '`on` está impulsado por eventos, mientras que `after` programa una transición tras un retardo dado.',
      },
      q092: {
        prompt: '¿Qué puede aceptar `assign` como primer argumento?',
        answer: 'Una clave de contexto, o una función para todo el contexto',
        distractors: [
          'Solo una clave de contexto',
          'Solo un nombre de evento',
          'Un selector de CSS',
        ],
        why: '`assign(key, fn)` escribe una ruta del contexto; `assign(fn)` fusiona el resultado de la función en el contexto.',
      },
      q093: {
        prompt:
          '¿Qué hook de React selecciona el estado o una porción del contexto?',
        answer: '`useState` de `@bemedev/app-reactjs`',
        distractors: [
          '`useReducer` de React',
          '`useMachineState`',
          '`useContextSlice`',
        ],
        why: 'El hook React `useState` recibe el servicio y un selector, y solo se vuelve a renderizar cuando cambia la porción seleccionada.',
      },
      q094: {
        prompt: '¿Qué hook de React comprueba si se puede aceptar un evento?',
        answer: '`useCan`',
        distractors: ['`useSend`', '`useEvent`', '`useGuard`'],
        why: "`useCan(service)('INCREMENT')` devuelve un booleano reactivo, con composición `.and` y `.or`.",
      },
      q095: {
        prompt: '¿Qué hook de React comprueba la jerarquía de estados?',
        answer: '`useIsInside`',
        distractors: ['`useStateValue`', '`useTags`', '`useMachine`'],
        why: "`useIsInside(service)('authenticated')` pregunta si la máquina está dentro de una ruta de estado.",
      },
      q096: {
        prompt: '¿Qué primitiva de Solid crea los ayudantes de servicio?',
        answer: '`createService`',
        distractors: ['`useService`', '`createMachine`', '`createStore`'],
        why: '`createService(service)` devuelve las primitivas reactivas `state`, `can` e `isInside`.',
      },
      q097: {
        prompt: '¿Qué primitiva de Solid crea un accesor de estado reactivo?',
        answer: '`createState`',
        distractors: ['`createSignal`', '`createEffect`', '`createMemo`'],
        why: 'La primitiva Solid `createState` recibe el servicio y un selector y devuelve un accesor que rastrea el estado seleccionado.',
      },
      q098: {
        prompt: '¿Qué ayudante genera secuencias declarativas de Vitest?',
        answer: '`constructTests`',
        distractors: ['`createTests`', '`testMachine`', '`useTests`'],
        why: '`constructTests(service)` devuelve tuplas expandibles como `start`, `send` y `useStateValue` para Vitest.',
      },
      q099: {
        prompt:
          '¿Qué función valida una configuración de máquina y lanza un error si falla?',
        answer: '`validateMachine` (alias `validate`)',
        distractors: ['`checkMachine`', '`parseConfig`', '`createConfig`'],
        why: '`@bemedev/app-valibot` exporta `validateMachine`; su variante `.safe` devuelve un resultado de éxito/problemas en lugar de lanzar un error.',
      },
      q100: {
        prompt: '¿Cuántas bibliotecas se publican en la familia `@bemedev/app*`?',
        answer: 'Nueve',
        distractors: ['Siete', 'Ocho', 'Diez'],
        why: 'La familia incluye nueve bibliotecas publicadas: core, contract, options, CLI, React, Solid, Valibot, Vitest y `@bemedev/machines`. `@bemedev/interval3` y `@bemedev/app-utils-bemedev` siguen siendo internos.',
      },
    },
  }));

export const { translate } = machine;
