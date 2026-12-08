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
  id: string;
  name: string;
  layer: 'foundation' | 'core' | 'tooling';
  support?: boolean;
  href?: string;
}

export const FAMILY = [
  {
    id: 'app',
    name: '@bemedev/app',
    layer: 'core',
    href: 'https://github.com/chlbri/app/tree/main/packages/app',
  },
  {
    id: 'contract',
    name: '@bemedev/app-contract',
    layer: 'foundation',
    href: 'https://github.com/chlbri/app/tree/main/packages/contract',
  },
  {
    id: 'options',
    name: '@bemedev/app-options',
    layer: 'core',
    href: 'https://github.com/chlbri/app/tree/main/packages/options',
  },
  {
    id: 'plugins',
    name: '@bemedev/app-plugins',
    layer: 'core',
    href: 'https://github.com/chlbri/app/tree/main/packages/plugins/core',
  },
  {
    id: 'bemedevPlugins',
    name: '@bemedev/app-bemedev-plugins',
    layer: 'core',
    href: 'https://github.com/chlbri/app/tree/main/packages/plugins/bemedev',
  },
  {
    id: 'cli',
    name: '@bemedev/app-cli',
    layer: 'tooling',
    href: 'https://github.com/chlbri/app/tree/main/packages/cli',
  },
  {
    id: 'reactjs',
    name: '@bemedev/app-reactjs',
    layer: 'tooling',
    href: 'https://github.com/chlbri/app/tree/main/packages/reactjs',
  },
  {
    id: 'solidjs',
    name: '@bemedev/app-solidjs',
    layer: 'tooling',
    href: 'https://github.com/chlbri/app/tree/main/packages/solidjs',
  },
  {
    id: 'valibot',
    name: '@bemedev/app-valibot',
    layer: 'tooling',
    href: 'https://github.com/chlbri/app/tree/main/packages/valibot',
  },
  {
    id: 'vitest',
    name: '@bemedev/app-vitest',
    layer: 'tooling',
    href: 'https://github.com/chlbri/app/tree/main/packages/vitest',
  },
  {
    id: 'utils',
    name: '@bemedev/app-utils-bemedev',
    layer: 'foundation',
    support: true,
    href: 'https://github.com/chlbri/app/tree/main/packages/utils/bemedev',
  },
  {
    id: 'interval3',
    name: '@bemedev/interval3',
    layer: 'foundation',
    support: true,
    href: 'https://github.com/chlbri/app/tree/main/packages/interval3',
  },
] as const satisfies readonly FamilyPackage[];

export const LAYERS: Record<
  FamilyPackage['layer'],
  { badge: 'default' | 'active' | 'purple' | 'blue' }
> = {
  foundation: { badge: 'active' },
  core: { badge: 'default' },
  tooling: { badge: 'blue' },
};

export interface Philosophy {
  id: string;
  accent: 'text-mono-green' | 'text-mono-cyan' | 'text-mono-orange-light';
}

export const PHILOSOPHY = [
  { id: 'defines', accent: 'text-mono-green' },
  { id: 'names', accent: 'text-mono-cyan' },
  { id: 'contract', accent: 'text-mono-orange-light' },
] as const satisfies readonly Philosophy[];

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
  packages: string[];
  code: string;
  lang: 'ts' | 'tsx' | 'bash';
  file: string;
}

export const STAGES: Record<RoadmapStage, StageContent> = {
  contract: {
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
    id: 'foundation',
    accent: 'text-mono-green',
    border: 'border-mono-green/30',
    packages: [
      '@bemedev/app-contract',
      '@bemedev/app-utils-bemedev',
      '@bemedev/interval3',
    ],
  },
  {
    id: 'core',
    accent: 'text-mono-orange-light',
    border: 'border-mono-orange-light/30',
    packages: [
      '@bemedev/app',
      '@bemedev/app-options',
      '@bemedev/app-plugins',
      '@bemedev/app-bemedev-plugins',
    ],
  },
  {
    id: 'tooling',
    accent: 'text-mono-cyan',
    border: 'border-mono-cyan/30',
    packages: [
      '@bemedev/app-cli',
      '@bemedev/app-valibot',
      '@bemedev/app-vitest',
      '@bemedev/app-reactjs',
      '@bemedev/app-solidjs',
    ],
  },
] as const;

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
