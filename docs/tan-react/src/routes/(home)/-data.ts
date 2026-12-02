import { roadmapMachine, type RoadmapStage } from '#/machines/roadmap';

import { AUTO_DELAY_MS } from './-helpers';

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

/* -------------------------------------------------------------------------- */
/*  Roadmap                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Content of the six "contract → app" stages shown in the roadmap section
 * of the home page. The stage progression itself is driven by the live
 * roadmapMachine — this file only holds what each stage displays.
 */

export interface StageContent {
  title: string;
  lead: string;
  packages: string[];
  code: string;
  lang: 'ts' | 'tsx' | 'bash';
  file: string;
}

export const STAGES: Record<RoadmapStage, StageContent> = {
  contract: {
    title: 'The contract',
    lead: 'Pure data plus schemas. `createContract` freezes the machine config and its whole typing surface — no implementations, so it is shareable with API layers that never import the runtime.',
    packages: ['@bemedev/app-contract', '@bemedev/app-utils-bemedev'],
    file: 'auth.contract.ts',
    lang: 'ts',
    code: `import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';

export const authContract = createContract(
  {
    initial: 'idle',
    states: {
      idle: { on: { LOGIN: '/authenticated' } },
      authenticated: { initial: 'loading', states: { loading: {} } },
    },
  },
  {
    context: type({ count: 'number' }),
    eventsMap: type({ LOGIN: 'undefined' }),
  },
);`,
  },
  generate: {
    title: 'Code generation',
    lead: 'The CLI parses `*.contract.ts` files with its AST `parseTree` and writes `app.contract.gen.ts`, registering the name `auth` in the ambient `Register` interface. From now on the name resolves everywhere — no import chains.',
    packages: ['@bemedev/app-cli'],
    file: 'terminal',
    lang: 'bash',
    code: `# Contracts only, into app.contract.gen.ts
npx app-cli generate --contract

# Machines (default), into app.gen.ts
npx app-cli generate

# Regenerate on every change
npx app-cli watch --contract`,
  },
  options: {
    title: 'The options',
    lead: 'Implementations are built from the contract alone — `createOptions` needs no machine instance. Actions, guards, delays and actors are named exactly as the config references them.',
    packages: ['@bemedev/app-options', '@bemedev/app-plugins'],
    file: 'auth.options.ts',
    lang: 'ts',
    code: `import { createOptions } from '@bemedev/app-options';

const options = createOptions(authContract)(({ assign }) => ({
  actions: {
    login: assign('count', ({ context }) => context.count + 1),
  },
  guards: {
    canLogin: ({ context }) => context.count < 10,
  },
}));`,
  },
  machine: {
    title: 'The machine',
    lead: '`createMachine` accepts the contract directly and attaches the options. The result is a `SyncMachine` or an `AsyncMachine` depending on the `sync` flag — still inert, but now fully typed and fully wired.',
    packages: ['@bemedev/app', '@bemedev/interval3'],
    file: 'auth.machine.ts',
    lang: 'ts',
    code: `import { createMachine } from '@bemedev/app';
import { authContract } from './auth.contract';

export const authMachine = createMachine(authContract);

// …or the registered named form, resolved through Register
export const named = createMachine('auth', config, types);

authMachine.addOptions(() => options);`,
  },
  service: {
    title: 'The interpreter',
    lead: '`interpret` brings the machine to life: it owns the context, processes events, schedules `after` timers and activities, subscribes to actors and notifies listeners. One machine can back any number of services.',
    packages: ['@bemedev/app'],
    file: 'auth.service.ts',
    lang: 'ts',
    code: `import { interpret } from '@bemedev/app';
import { authMachine } from './auth.machine';

const service = interpret(authMachine, { context: { count: 0 } });

service.start();
await service.send('LOGIN');

service.value;    // → 'authenticated'
service.can('LOGIN'); // → guards evaluated, nothing fired

await service[Symbol.asyncDispose]();`,
  },
  app: {
    title: 'The app',
    lead: 'Framework bindings project the service into the render tree, and the same unmodified service feeds declarative Vitest sequences. The pipeline is complete: contract → app.',
    packages: [
      '@bemedev/app-reactjs',
      '@bemedev/app-solidjs',
      '@bemedev/app-vitest',
    ],
    file: 'LoginButton.tsx',
    lang: 'tsx',
    code: `import { useService } from '@bemedev/app-reactjs';

function LoginButton({ service }) {
  const hooks = useService(service);
  const value = hooks.state({ selector: s => s.value });
  const canLogin = hooks.can('LOGIN');

  return <button disabled={!canLogin}>Login ({value})</button>;
}

// The same service, unmodified, in the test suite:
import { constructTests } from '@bemedev/app-vitest';`,
  },
};

/* -------------------------------------------------------------------------- */
/*  The three layers                                                           */
/* -------------------------------------------------------------------------- */

export const LAYERS_CONTENT = [
  {
    title: 'Foundation',
    accent: 'text-mono-green',
    border: 'border-mono-green/30',
    packages: [
      ['@bemedev/app-contract', 'the config and every derived type'],
      ['@bemedev/app-utils-bemedev', 'type utilities, vendored inside the contract'],
      ['@bemedev/interval3', 'cancellable interval, recomputed on every pass'],
    ] as const,
  },
  {
    title: 'Core',
    accent: 'text-mono-orange-light',
    border: 'border-mono-orange-light/30',
    packages: [
      ['@bemedev/app', 'interprets machines — the runtime'],
      ['@bemedev/app-options', 'contract-driven option building'],
      ['@bemedev/app-plugins', 'plugin runtime and built-in addons'],
      ['@bemedev/app-bemedev-plugins', 'optional plugins, opted in with use'],
    ] as const,
  },
  {
    title: 'Tooling & integrations',
    accent: 'text-mono-cyan',
    border: 'border-mono-cyan/30',
    packages: [
      ['@bemedev/app-cli', 'ambient type generation'],
      ['@bemedev/app-valibot', 'config validation schemas'],
      ['@bemedev/app-vitest', 'declarative test sequences'],
      ['@bemedev/app-reactjs', 'React hooks binding'],
      ['@bemedev/app-solidjs', 'Solid signals binding'],
    ] as const,
  },
];

type MachineState = Extract<keyof typeof roadmapMachine.flat, string>;
type StripLeadingSlash<S extends string> = S extends `/${infer Name}` ? Name : S;
export type StageName = StripLeadingSlash<Exclude<MachineState, '/'>>;

/**
 * The machine states, without the leading `/` used by the flat map.
 * The root state (`'/'`) is not a stage.
 */
export const ROADMAP_STAGES = Object.keys(roadmapMachine.flat)
  .filter(key => key !== '/')
  .map(key => key.slice(1) as StageName);

/** Radius of the stage ring, as a percentage of its square container. */
export const NODE_RADIUS = 38;

const STAGE_COUNT = ROADMAP_STAGES.length;

/** Angular width of one stage segment, in degrees. */
export const STAGE_ANGLE = 360 / STAGE_COUNT;

/** Arc length of one stage segment, in `pathLength` units (normalized to 100). */
export const STAGE_ARC = 100 / STAGE_COUNT;
