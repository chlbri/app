import { roadmapMachine, type RoadmapStage } from '#/machines/docs/roadmap';

/**
 * Content of the six "contract → app" stages shown on the roadmap page.
 * The stage progression itself is driven by the live roadmapMachine —
 * this file only holds what each stage displays.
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
