import { AUTO_DELAY_MS } from './-components/helpers';

export const RING_RADIUS = 36;

export const NODES = [
  {
    name: 'idle',
    tag: 'ready',
    cls: 'text-mono-cyan',
    border: 'border-mono-cyan/50 bg-mono-cyan/10',
  },
  {
    name: 'loading',
    tag: 'busy',
    cls: 'text-mono-yellow',
    border: 'border-mono-yellow/50 bg-mono-yellow/10',
  },
  {
    name: 'success',
    tag: 'done',
    cls: 'text-mono-green',
    border: 'border-mono-green/50 bg-mono-green/10',
  },
  {
    name: 'error',
    tag: 'failed',
    cls: 'text-mono-red',
    border: 'border-mono-red/50 bg-mono-red/10',
  },
] as const;

/**
 * Static content of the home page: philosophy, quick start and the
 * @bemedev/app* family map. Pure data — the interactive parts of the page
 * come from the live machines in `src/machines`.
 */

export interface FamilyPackage {
  name: string;
  layer: 'foundation' | 'core' | 'tooling';
  role: string;
  support?: boolean;
  href?: string;
}

export const FAMILY: FamilyPackage[] = [
  {
    name: '@bemedev/app',
    layer: 'core',
    role: 'Core runtime — createMachine, interpret, actors, emitters, delays, guards. Re-exports the options and plugins APIs.',
    href: 'https://github.com/chlbri/app/tree/main/packages/app',
  },
  {
    name: '@bemedev/app-contract',
    layer: 'foundation',
    role: 'The contract — machine config plus its whole typing surface, no implementations. Self-contained and shareable with API layers.',
    href: 'https://github.com/chlbri/app/tree/main/packages/contract',
  },
  {
    name: '@bemedev/app-options',
    layer: 'core',
    role: 'createOptions(contract) — contract-driven option building without a machine instance.',
    href: 'https://github.com/chlbri/app/tree/main/packages/options',
  },
  {
    name: '@bemedev/app-plugins',
    layer: 'core',
    role: 'Plugin runtime and built-in addons (createUtilities, same). Plugins extend the utilities available to createOptions.',
    href: 'https://github.com/chlbri/app/tree/main/packages/plugins/core',
  },
  {
    name: '@bemedev/app-bemedev-plugins',
    layer: 'core',
    role: 'Optional plugins (currently swap), opted in explicitly with use.',
    href: 'https://github.com/chlbri/app/tree/main/packages/plugins/bemedev',
  },
  {
    name: '@bemedev/app-cli',
    layer: 'tooling',
    role: 'CLI and AST parseTree parser — generates app.gen.ts / app.contract.gen.ts and registers machines and contracts in ambient types.',
    href: 'https://github.com/chlbri/app/tree/main/packages/cli',
  },
  {
    name: '@bemedev/app-reactjs',
    layer: 'tooling',
    role: 'React hooks binding a service to the tree — useService, useState, useCan, useIsInside.',
    href: 'https://github.com/chlbri/app/tree/main/packages/reactjs',
  },
  {
    name: '@bemedev/app-solidjs',
    layer: 'tooling',
    role: 'Solid primitives mirroring the hooks as signals — createService, createState, createCan, createIsInside.',
    href: 'https://github.com/chlbri/app/tree/main/packages/solidjs',
  },
  {
    name: '@bemedev/app-valibot',
    layer: 'tooling',
    role: 'Valibot schemas validating machine configs (targets, node kinds, transitions, actions, guards, actors) before instantiation.',
    href: 'https://github.com/chlbri/app/tree/main/packages/valibot',
  },
  {
    name: '@bemedev/app-vitest',
    layer: 'tooling',
    role: 'Declarative test-sequence generator for Vitest (constructTests) — no manual await/tick/assert boilerplate.',
    href: 'https://github.com/chlbri/app/tree/main/packages/vitest',
  },
  {
    name: '@bemedev/app-utils-bemedev',
    layer: 'foundation',
    support: true,
    role: 'Internal type and utility kit (type helpers, partialCall, toArray, trueO, …) — bundled into the contract.',
    href: 'https://github.com/chlbri/app/tree/main/packages/utils/bemedev',
  },
  {
    name: '@bemedev/interval3',
    layer: 'foundation',
    support: true,
    role: 'Cancellable interval whose delay is recomputed on every pass — backs activities and delays in the interpreter.',
    href: 'https://github.com/chlbri/app/tree/main/packages/interval3',
  },
];

export const LAYERS: Record<
  FamilyPackage['layer'],
  { title: string; badge: 'default' | 'active' | 'purple' | 'blue'; note: string }
> = {
  foundation: {
    title: 'Foundation',
    badge: 'active',
    note: 'config + derived types + scheduling primitive',
  },
  core: {
    title: 'Core',
    badge: 'default',
    note: 'the runtime and its option builders',
  },
  tooling: {
    title: 'Tooling & integrations',
    badge: 'blue',
    note: 'codegen, validation, tests, bindings',
  },
};

export interface Philosophy {
  title: string;
  lead: string;
  body: string;
  accent: 'text-mono-green' | 'text-mono-cyan' | 'text-mono-orange-light';
}

export const PHILOSOPHY: Philosophy[] = [
  {
    title: 'The machine defines what can happen',
    lead: 'The interpreter makes it happen.',
    body: 'A machine is purely declarative: state names, transitions, guard names, action names — plain data, serialisable and testable in isolation. The interpreter receives the machine and brings it to life at runtime.',
    accent: 'text-mono-green',
  },
  {
    title: 'Names, not references',
    lead: 'Configs stay JSON-friendly.',
    body: 'Actions, guards, delays and actors are referenced by string names. Implementations are swappable without touching the config, and the CLI extracts every name statically to generate precise types.',
    accent: 'text-mono-cyan',
  },
  {
    title: 'The contract is the single source of truth',
    lead: 'Every type is derived, never redeclared.',
    body: 'A contract carries the config and its inferred typing surface — context, private context, events map, actors, tags, paths, options. Every machine and interpreter is parameterized by the contract only.',
    accent: 'text-mono-orange-light',
  },
];

export const QUICK_START = `import { createContract, createMachine, interpret, type } from '@bemedev/app';

// 1. Declare the machine contract (pure data + schemas)
const contract = createContract(
  {
    initial: 'idle',
    states: {
      idle: { on: { START: '/running' } },
      running: { on: { STOP: '/idle' } },
    },
  },
  { eventsMap: type({ START: 'never', STOP: 'never' }) },
);

// 2. Create and start an interpreter
const service = interpret(createMachine(contract));
service.start();

// 3. Send events and read state
console.log(service.value); // 'idle'
await service.send('START');
console.log(service.value); // 'running'

// 4. Dispose cleanly
await service[Symbol.asyncDispose]();`;

export const PLAYGROUND_CONFIG = `const docsMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['ready'],
        on: {
          FETCH: { guards: 'canFetch', target: '/loading', actions: ['tick'] },
        },
      },
      loading: {
        tags: ['busy'],
        after: { RESOLVE: { target: '/success', actions: ['setResult'] } },
        on: {
          CANCEL: { target: '/idle' },
          FAIL: { target: '/error', actions: ['markError'] },
        },
      },
      success: { tags: ['done'], on: { RESET: '/idle' } },
      error: { tags: ['failed'], on: { RETRY: '/loading', RESET: '/idle' } },
    },
  },
  { context: type({ attempts: 'number' }), sync: true },
).provideOptions(({ assign }) => ({
  actions: { tick: assign('attempts', ({ context }) => context.attempts + 1) },
  guards: { canFetch: ({ context }) => context.attempts < 3 },
  delays: { RESOLVE: ${AUTO_DELAY_MS} },
}));`;

export const CONTROLS = [
  { event: 'FETCH', hint: 'guarded transition', variant: 'default' },
  { event: 'CANCEL', hint: 'exits loading — timer discarded', variant: 'outline' },
  { event: 'FAIL', hint: 'manual error path', variant: 'destructive' },
  { event: 'RETRY', hint: 'error → loading', variant: 'secondary' },
  { event: 'RESET', hint: 'assign clears the context', variant: 'outline' },
] as const;

export const CONTROL_VARIANTS = {
  default:
    'border-mono-orange-light/50 bg-mono-orange-light/10 hover:bg-mono-orange-light/20',
  outline: 'border-mono-line bg-mono-panel/60 hover:bg-mono-raise',
  destructive: 'border-mono-red/40 bg-mono-red/10 hover:bg-mono-red/20',
  secondary: 'border-mono-line bg-mono-raise/60 hover:bg-mono-line',
} as const;

export type ControlVariant = keyof typeof CONTROL_VARIANTS;
