import type { DocsService } from '#/machines/docs';
import {
  FAMILY,
  LAYERS,
  PHILOSOPHY,
  PLAYGROUND_CONFIG,
  QUICK_START,
} from '#/routes/-index.data';
import { cn } from '#/ui/cn';
import { CodeBlock } from '#/ui/components/CodeBlock';
import { useService } from '@bemedev/app-reactjs';
import { Link, createFileRoute } from '@tanstack/react-router';
import {
  ArrowRight,
  BookOpen,
  Boxes,
  CheckCircle2,
  Cpu,
  FileJson,
  GitBranch,
  Layers,
  Play,
  RotateCcw,
  Send,
  Timer,
  XCircle,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Badge } from '../ui/components/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/components/card';

export const Route = createFileRoute('/')({ component: HomePage });

/* -------------------------------------------------------------------------- */
/*  Section helpers                                                            */
/* -------------------------------------------------------------------------- */

const Kicker: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <div
    className={cn(
      'font-mono text-xs font-semibold tracking-widest text-mono-comment uppercase',
      className,
    )}
  >
    {children}
  </div>
);

const LayerDot: React.FC<{ layer: keyof typeof LAYERS }> = ({ layer }) => (
  <span
    className={cn('h-2 w-2 shrink-0 rounded-full', {
      'bg-mono-green': layer === 'foundation',
      'bg-mono-orange-light': layer === 'core',
      'bg-mono-cyan': layer === 'tooling',
    })}
  />
);

/* -------------------------------------------------------------------------- */
/*  Home page                                                                   */
/* -------------------------------------------------------------------------- */

function HomePage() {
  const service = Route.useRouteContext({ select: s => s.docsService });

  return (
    <div className='px-4 py-8 sm:px-8'>
      <div className='mx-auto max-w-7xl space-y-20'>
        <Hero />
        <PhilosophySection />
        <QuickStartSection />
        <FamilySection />
        {service ? <PlaygroundSection service={service} /> : null}
        <RoadmapCta />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hero                                                                       */
/* -------------------------------------------------------------------------- */

function Hero() {
  return (
    <section className='border-mono-line from-mono-panel to-mono-bg relative overflow-hidden rounded-3xl border bg-linear-to-b p-8 shadow-2xl sm:p-12'>
      <div className='bg-mono-orange-light/10 absolute top-0 right-0 -mt-24 -mr-24 h-72 w-72 rounded-full blur-3xl' />
      <div className='bg-mono-green/10 absolute bottom-0 left-1/4 -mb-24 h-72 w-72 rounded-full blur-3xl' />

      <div className='rise-in relative z-10 space-y-6'>
        <div className='flex flex-wrap items-center gap-2'>
          <Badge variant='blue'>
            <Cpu className='h-3.5 w-3.5' /> TypeScript ≥ 6.0
          </Badge>
          <Badge variant='purple'>Node ≥ 24</Badge>
          <Badge variant='secondary'>ESM-only</Badge>
          <Badge variant='active'>MIT</Badge>
        </div>

        <h1 className='max-w-4xl font-sans text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl'>
          <span className='text-mono-fg'>State machines, written as </span>
          <span className='text-mono-red'>pure data</span>
          <span className='text-mono-fg'>, typed by a </span>
          <span className='text-mono-orange-light'>single contract</span>
          <span className='text-mono-fg'>.</span>
        </h1>

        <p className='text-mono-dim max-w-2xl font-sans text-base leading-relaxed'>
          The official documentation of the{' '}
          <code className='text-mono-green font-mono'>bemedev/app*</code> family — a
          fully type-safe, declarative TypeScript state machine library. The machine
          defines <em className='text-mono-fg'>what can happen</em>, the interpreter{' '}
          <em className='text-mono-fg'>makes it happen</em>, and every type is
          derived from the contract, never redeclared.
        </p>

        <div className='flex flex-wrap items-center gap-3'>
          <Link
            to='/roadmap'
            className='from-mono-orange to-mono-orange-light text-mono-bg shadow-mono-orange-light/25 inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r px-6 text-base font-bold shadow-lg transition hover:brightness-110'
          >
            <GitBranch className='h-5 w-5' />
            From contract to app
            <ArrowRight className='h-5 w-5' />
          </Link>

          <a
            href='https://github.com/chlbri/app/tree/main/docs/markdown'
            target='_blank'
            rel='noreferrer'
            className='border-mono-line bg-mono-panel/60 text-mono-dim hover:bg-mono-raise hover:text-mono-fg inline-flex h-12 items-center gap-2 rounded-xl border px-6 text-base font-medium transition'
          >
            <BookOpen className='h-5 w-5' />
            Written docs
          </a>

          <a
            href='https://github.com/chlbri/app'
            target='_blank'
            rel='noreferrer'
            className='text-mono-comment hover:bg-mono-raise hover:text-mono-fg inline-flex h-12 items-center gap-2 rounded-xl px-4 text-base font-medium transition'
          >
            <svg
              viewBox='0 0 16 16'
              aria-hidden='true'
              className='h-5 w-5 fill-current'
            >
              <path d='M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z' />
            </svg>
            Repository
          </a>
        </div>

        <p className='text-mono-comment font-mono text-xs'>
          <span className='text-mono-orange-light'>@bemedev/app</span> ·{' '}
          <span className='text-mono-orange-light'>@bemedev/app-contract</span> ·{' '}
          <span className='text-mono-orange-light'>@bemedev/app-cli</span> ·{' '}
          <span className='text-mono-orange-light'>+ 7 more libraries</span>
        </p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Philosophy                                                                 */
/* -------------------------------------------------------------------------- */

function PhilosophySection() {
  return (
    <section className='space-y-6'>
      <Kicker>// 01 — the philosophy</Kicker>
      <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
        Three rules the whole family follows
      </h2>

      <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
        {PHILOSOPHY.map(item => (
          <Card key={item.title}>
            <CardHeader>
              <CardTitle className={cn('font-mono text-base', item.accent)}>
                {item.title}
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <p className='text-mono-orange-light font-sans text-sm font-semibold'>
                {item.lead}
              </p>
              <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                {item.body}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Quick start                                                                */
/* -------------------------------------------------------------------------- */

const STEPS = [
  'Declare the contract — pure data plus schemas.',
  'Create a machine and interpret it.',
  'Send events and read state — everything typed.',
  'Dispose cleanly with asyncDispose.',
];

function QuickStartSection() {
  return (
    <section className='space-y-6'>
      <Kicker>// 02 — quick start</Kicker>
      <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
        A working machine in twenty lines
      </h2>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]'>
        <CodeBlock code={QUICK_START} title='quickstart.ts' />

        <div className='space-y-4'>
          {STEPS.map((step, i) => (
            <div
              key={i}
              className='border-mono-line bg-mono-panel/60 flex items-start gap-3 rounded-xl border p-4'
            >
              <span className='text-mono-orange-light font-mono text-sm font-bold'>
                0{i + 1}
              </span>
              <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                {step}
              </p>
            </div>
          ))}
          <div className='border-mono-line bg-mono-bg text-mono-comment rounded-xl border p-4 font-mono text-xs leading-relaxed'>
            <span className='text-mono-red'>await</span>{' '}
            <span className='text-mono-cyan'>service</span>.
            <span className='text-mono-yellow'>send</span>(
            <span className='text-mono-yellow'>'START'</span>) — events are the only
            way to trigger work.
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Family                                                                     */
/* -------------------------------------------------------------------------- */

function FamilySection() {
  return (
    <section className='space-y-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='space-y-2'>
          <Kicker>// 03 — the family</Kicker>
          <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
            Ten published libraries, three layers
          </h2>
        </div>

        <div className='flex flex-wrap gap-2'>
          {(Object.keys(LAYERS) as (keyof typeof LAYERS)[]).map(layer => (
            <Badge key={layer} variant={LAYERS[layer].badge} className='font-sans'>
              <LayerDot layer={layer} />
              {LAYERS[layer].title}
            </Badge>
          ))}
        </div>
      </div>

      <div className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
        {FAMILY.map(pkg => (
          <a
            key={pkg.name}
            href={pkg.href}
            target='_blank'
            rel='noreferrer'
            className={cn(
              'group rounded-2xl border border-mono-line bg-mono-panel/70 p-5 no-underline transition-all hover:-translate-y-0.5',
              {
                'hover:border-mono-green/50': pkg.layer === 'foundation',
                'hover:border-mono-orange-light/50': pkg.layer === 'core',
                'hover:border-mono-cyan/50': pkg.layer === 'tooling',
              },
            )}
          >
            <div className='flex items-center gap-2'>
              <LayerDot layer={pkg.layer} />
              <span className='text-mono-fg group-hover:text-mono-orange-light font-mono text-sm font-bold'>
                {pkg.name}
              </span>
              {pkg.support && (
                <span className='border-mono-line text-mono-comment ml-auto rounded-full border px-2 py-0.5 font-mono text-[10px]'>
                  internal
                </span>
              )}
            </div>

            <p className='text-mono-dim mt-3 font-sans text-sm leading-relaxed'>
              {pkg.role}
            </p>
          </a>
        ))}
      </div>

      <p className='text-mono-comment font-mono text-xs'>
        Read bottom-up: <span className='text-mono-green'>foundation</span> →{' '}
        <span className='text-mono-orange-light'>core</span> →{' '}
        <span className='text-mono-cyan'>tooling</span>. The two{' '}
        <span className='text-mono-comment'>internal</span> packages support the ten
        published ones.
      </p>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Live playground                                                            */
/* -------------------------------------------------------------------------- */

const NODES = [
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

function PlaygroundSection({ service }: { service: DocsService }) {
  return (
    <section className='space-y-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='space-y-2'>
          <Kicker>// 04 — live playground</Kicker>
          <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
            Watch a machine think
          </h2>
        </div>
        <Badge variant='active'>
          <Zap className='h-3.5 w-3.5' /> a real interpreter, no mock state
        </Badge>
      </div>

      <Playground service={service} />
    </section>
  );
}

function Playground({ service }: { service: DocsService }) {
  const hooks = useService(service);

  const value = hooks.state({ selector: s => s.value });
  const attempts = hooks.state({ selector: s => s.context.attempts });
  const result = hooks.state({ selector: s => s.context.result });
  const startedAt = hooks.state({ selector: s => s.context.startedAt });
  const status = hooks.state({ selector: s => s.status });
  const tags = hooks.state({ selector: s => s.tags });

  const isReady = status !== 'idle' && status !== 'stopped';
  const canFetch = hooks.can('FETCH');
  const canCancel = hooks.can('CANCEL');
  const canFail = hooks.can('FAIL');
  const canRetry = hooks.can('RETRY');
  const canReset = hooks.can('RESET');

  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    if (service.status === 'idle') service.start();
  }, [service]);

  useEffect(() => {
    setLog(entries =>
      [`${new Date().toLocaleTimeString()} — state: ${value}`, ...entries].slice(
        0,
        6,
      ),
    );
  }, [value]);

  const contextJson = JSON.stringify({ attempts, result, startedAt }, null, 2);

  return (
    <div className='grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_1fr]'>
      {/* Live machine panel */}
      <Card className='space-y-6'>
        <CardHeader>
          <CardTitle className='justify-between'>
            <span className='flex items-center gap-2'>
              <Boxes className='text-mono-orange-light h-5 w-5' /> docsMachine
            </span>

            <span className='flex items-center gap-2 font-mono text-xs font-medium'>
              <span
                className={cn(
                  'h-2.5 w-2.5 rounded-full',
                  isReady
                    ? 'animate-pulse bg-mono-green shadow-lg shadow-mono-green/40'
                    : 'bg-mono-comment',
                )}
              />
              <span className='text-mono-comment'>status:</span>
              <span className='text-mono-fg'>{String(status)}</span>
            </span>
          </CardTitle>
        </CardHeader>

        <CardContent className='space-y-6'>
          {/* State nodes */}
          <div className='flex flex-wrap items-stretch justify-center gap-2'>
            {NODES.map((node, i) => {
              const active = value === node.name;
              return (
                <React.Fragment key={node.name}>
                  {i > 0 && (
                    <div
                      className='flow-dash h-px w-8 self-center'
                      aria-hidden='true'
                    />
                  )}

                  <div
                    className={cn(
                      'w-28 rounded-xl border p-3 text-center transition-all',
                      active
                        ? cn('glow-pulse', node.border)
                        : 'border-mono-line bg-mono-bg/60 opacity-60',
                    )}
                  >
                    <div className={cn('font-mono text-sm font-bold', node.cls)}>
                      {node.name}
                    </div>
                    <div className='text-mono-comment mt-1 font-mono text-[10px]'>
                      #{node.tag}
                    </div>
                    {active && (
                      <div className='mt-1.5 flex flex-wrap justify-center gap-1'>
                        {tags.map(tag => (
                          <span
                            key={tag}
                            className='border-mono-line text-mono-dim rounded-full border px-1.5 font-mono text-[9px]'
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {value === 'loading' && (
            <div className='border-mono-yellow/30 bg-mono-yellow/5 text-mono-yellow flex items-center justify-center gap-2 rounded-xl border p-3 font-mono text-xs'>
              <Timer className='h-4 w-4 animate-pulse' />
              after RESOLVE → /success in 1.6s — leave now and the timer is discarded
            </div>
          )}

          {/* Controls */}
          <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
            <ControlButton
              label='FETCH'
              hint='guarded transition'
              disabled={!isReady || !canFetch}
              onClick={() => service.send('FETCH')}
            />
            <ControlButton
              label='CANCEL'
              hint='exits loading — timer discarded'
              variant='outline'
              disabled={!isReady || !canCancel}
              onClick={() => service.send('CANCEL')}
            />
            <ControlButton
              label='FAIL'
              hint='manual error path'
              variant='destructive'
              disabled={!isReady || !canFail}
              onClick={() => service.send('FAIL')}
            />
            <ControlButton
              label='RETRY'
              hint='error → loading'
              variant='secondary'
              disabled={!isReady || !canRetry}
              onClick={() => service.send('RETRY')}
            />
            <ControlButton
              label='RESET'
              hint='assign clears the context'
              variant='outline'
              disabled={!isReady || !canReset}
              onClick={() => service.send('RESET')}
            />
          </div>

          {/* Context + log */}
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <div className='border-mono-line bg-mono-bg rounded-xl border p-4'>
              <div className='text-mono-comment mb-2 flex items-center gap-1.5 font-mono text-xs'>
                <FileJson className='h-3.5 w-3.5' /> context (assign only)
              </div>
              <pre className='text-mono-fg overflow-x-auto font-mono text-xs leading-relaxed'>
                {contextJson}
              </pre>
            </div>

            <div className='border-mono-line bg-mono-bg rounded-xl border p-4'>
              <div className='text-mono-comment mb-2 flex items-center gap-1.5 font-mono text-xs'>
                <Layers className='h-3.5 w-3.5' /> transitions observed
              </div>
              <div className='space-y-1 font-mono text-xs leading-relaxed'>
                {log.length === 0 && (
                  <span className='text-mono-comment'>waiting for events…</span>
                )}
                {log.map((entry, i) => (
                  <div
                    key={`${entry}-${i}`}
                    className={cn(
                      'truncate',
                      i === 0 ? 'text-mono-orange-light' : 'text-mono-comment',
                    )}
                  >
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Declared config panel */}
      <div className='space-y-4'>
        <div className='text-mono-dim flex items-center gap-2 font-sans text-sm'>
          <Play className='text-mono-orange-light h-4 w-4' />
          The panel on the left is driven by this exact declaration — config (data) +
          options (implementations) + interpreter (runtime):
        </div>
        <CodeBlock code={PLAYGROUND_CONFIG} title='docs.machine.ts' />

        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
          <LearnCard
            icon={<CheckCircle2 className='text-mono-green h-4 w-4' />}
            title='Impossible by construction'
            body='idle and loading can never be true at once — the state is one value, not a set of flags.'
          />
          <LearnCard
            icon={<XCircle className='text-mono-red h-4 w-4' />}
            title='Guards decide silently'
            body='can(FETCH) stays true — it is structural. After 3 attempts the guard refuses the event: nothing changes, no action runs, no crash.'
          />
          <LearnCard
            icon={<Timer className='text-mono-yellow h-4 w-4' />}
            title='Delays are transitions'
            body='after RESOLVE fires by itself; CANCEL or FAIL leaving loading discards the timer.'
          />
          <LearnCard
            icon={<RotateCcw className='text-mono-cyan h-4 w-4' />}
            title='Context is assigned'
            body='attempts, result and startedAt change only through assign actions — never mutated.'
          />
        </div>
      </div>
    </div>
  );
}

const ControlButton: React.FC<{
  label: string;
  hint: string;
  variant?: 'default' | 'outline' | 'destructive' | 'secondary';
  disabled?: boolean;
  onClick: () => void;
}> = ({ label, hint, variant = 'default', disabled, onClick }) => (
  <button
    type='button'
    disabled={disabled}
    onClick={onClick}
    className={cn(
      'flex cursor-pointer flex-col items-center gap-1 rounded-xl border p-3 transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40',
      {
        'border-mono-orange-light/50 bg-mono-orange-light/10 hover:bg-mono-orange-light/20':
          variant === 'default',
        'border-mono-line bg-mono-panel/60 hover:bg-mono-raise':
          variant === 'outline',
        'border-mono-red/40 bg-mono-red/10 hover:bg-mono-red/20':
          variant === 'destructive',
        'border-mono-line bg-mono-raise/60 hover:bg-mono-line':
          variant === 'secondary',
      },
    )}
  >
    <span className='text-mono-fg font-mono text-sm font-bold'>{label}</span>
    <span className='text-mono-comment font-mono text-[10px] leading-tight'>
      {hint}
    </span>
  </button>
);

const LearnCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  body: string;
}> = ({ icon, title, body }) => (
  <div className='border-mono-line bg-mono-panel/60 rounded-xl border p-4'>
    <div className='flex items-center gap-2'>
      {icon}
      <span className='text-mono-fg font-sans text-sm font-semibold'>{title}</span>
    </div>
    <p className='text-mono-dim mt-2 font-sans text-xs leading-relaxed'>{body}</p>
  </div>
);

/* -------------------------------------------------------------------------- */
/*  CTA                                                                        */
/* -------------------------------------------------------------------------- */

function RoadmapCta() {
  return (
    <section className='border-mono-orange-light/30 from-mono-panel to-mono-bg relative overflow-hidden rounded-3xl border bg-linear-to-r p-8 sm:p-12'>
      <div className='bg-mono-orange-light/15 absolute top-0 left-1/3 -mt-20 h-56 w-56 rounded-full blur-3xl' />

      <div className='relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center'>
        <div className='space-y-3'>
          <Kicker className='text-mono-orange-light'>// next step</Kicker>
          <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight'>
            See how the whole pipeline is structured
          </h2>
          <p className='text-mono-dim max-w-xl font-sans text-sm leading-relaxed'>
            The roadmap page walks the six stages from{' '}
            <code className='text-mono-orange-light font-mono'>contract</code> to{' '}
            <code className='text-mono-orange-light font-mono'>app</code> — and the
            walk itself is powered by a live machine, auto-advancing through delayed
            transitions.
          </p>
        </div>

        <Link
          to='/roadmap'
          className='from-mono-orange to-mono-orange-light text-mono-bg shadow-mono-orange-light/25 inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r px-6 font-bold shadow-lg transition hover:brightness-110'
        >
          <Send className='h-5 w-5' />
          Open the roadmap
          <ArrowRight className='h-5 w-5' />
        </Link>
      </div>
    </section>
  );
}
