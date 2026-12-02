import { Link } from '@tanstack/react-router';

import { CodeBlock } from '#/ui/components/CodeBlock';
import { InstallTabs } from '#/ui/components/InstallTabs';

import { QUICK_START } from '../-data';
import { Kicker } from './Kicker';

const LINK_CLASS =
  'text-mono-orange-light font-semibold underline decoration-mono-orange-light/40 decoration-2 underline-offset-4 transition-colors hover:text-mono-yellow';

const STEPS = [
  'Declare the contract — pure data plus schemas.',
  'Create a machine and interpret it.',
  'Send events and read state — everything typed.',
  'Dispose cleanly with asyncDispose.',
];

export const QuickStartSection = () => {
  return (
    <section className='space-y-6'>
      <Kicker>// 02 — quick start</Kicker>
      <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
        A working machine in twenty-five lines
      </h2>

      <div className='flex flex-col gap-5 lg:flex-row lg:justify-evenly'>
        <div className='space-y-3'>
          <p className='text-mono-dim text-sm italic'>
            Install the runtime and its React bindings with your package manager :
          </p>
          <InstallTabs createProject />
        </div>
        <div className='space-y-3'>
          <p className='text-mono-dim text-sm italic'>
            Install the runtime and its Solidjs bindings with your package manager :
          </p>
          <InstallTabs
            createProject
            packages={['@bemedev/app', '@bemedev/solidjs']}
          />
        </div>
      </div>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]'>
        <CodeBlock code={QUICK_START} title='quickstart.ts' />

        <div className='space-y-4'>
          <ol role='list' className='list-none space-y-4 p-0'>
            {STEPS.map((step, i) => (
              <li
                key={i}
                className='border-mono-line bg-mono-panel/60 flex items-start gap-3 rounded-xl border p-4'
              >
                <span className='text-mono-orange-light font-mono text-sm font-bold'>
                  0{i + 1}
                </span>
                <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                  {step}
                </p>
              </li>
            ))}
          </ol>
          <div className='border-mono-line bg-mono-bg text-mono-comment rounded-xl border p-4 font-mono text-xs leading-relaxed'>
            <span className='text-mono-red'>await</span>{' '}
            <span className='text-mono-cyan'>service</span>.
            <span className='text-mono-yellow'>send</span>(
            <span className='text-mono-yellow'>'START'</span>) — events are the only
            way to trigger work.
          </div>
        </div>
      </div>

      <p className='text-mono-comment font-sans text-sm leading-relaxed'>
        This is the smallest machine the family can describe. To see the same four
        steps stretched into a full project — options, actors, delays, tests and
        framework bindings — follow the{' '}
        <Link to='/docs' className={LINK_CLASS}>
          handbook
        </Link>
        .
      </p>
    </section>
  );
};
