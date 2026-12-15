import { useId, useState, type JSX, type KeyboardEvent } from 'react';

import { useLocale } from '#locale';

import { cn } from '../cn';
import { translate } from '../shared.i18n';
import { CodeBlock } from './CodeBlock';

export type PackageManager = 'pnpm' | 'bun' | 'npm' | 'yarn';

interface Manager {
  id: PackageManager;
  label: string;
  /** Command that initializes a new package in the current directory. */
  init: string;
  /** Command that adds dependencies. */
  add: string;
  /** Command that adds dev dependencies. */
  addDev: string;
}

const MANAGERS: readonly Manager[] = [
  {
    id: 'pnpm',
    label: 'pnpm',
    init: 'pnpm init',
    add: 'pnpm add',
    addDev: 'pnpm add -D',
  },
  {
    id: 'bun',
    label: 'bun',
    init: 'bun init -y',
    add: 'bun add',
    addDev: 'bun add -d',
  },
  {
    id: 'npm',
    label: 'npm',
    init: 'npm init -y',
    add: 'npm install',
    addDev: 'npm install -D',
  },
  {
    id: 'yarn',
    label: 'yarn',
    init: 'yarn init -y',
    add: 'yarn add',
    addDev: 'yarn add -D',
  },
];

const DEFAULT_PACKAGES = ['@bemedev/app', '@bemedev/app-reactjs'];

const PnpmMark = () => (
  <svg
    aria-hidden='true'
    viewBox='0 0 24 24'
    width='16'
    height='16'
    fill='currentColor'
    className='h-4 w-4 shrink-0 text-[#f9ad00]'
  >
    <path d='M0 0v7.5h7.5V0H0Zm8.25 0v7.5h7.498V0H8.25Zm8.25 0v7.5H24V0h-7.5ZM8.25 8.25v7.5h7.498v-7.5H8.25Zm8.25 0v7.5H24v-7.5h-7.5ZM0 16.5V24h7.5v-7.5H0Zm8.25 0V24h7.498v-7.5H8.25Zm8.25 0V24H24v-7.5h-7.5Z' />
  </svg>
);

const BunMark = () => (
  <svg
    aria-hidden='true'
    viewBox='0 0 24 24'
    width='16'
    height='16'
    fill='currentColor'
    className='h-4 w-4 shrink-0 text-[#fbf0df]'
  >
    <path d='M11.966 22.132c6.609 0 11.966-4.326 11.966-9.661 0-3.308-2.051-6.23-5.204-7.963-1.283-.713-2.291-1.353-3.13-1.885C14.018 1.619 13.043 1 11.966 1c-1.094 0-2.327.783-3.955 1.816a49.78 49.78 0 0 1-2.808 1.692C2.051 6.241 0 9.163 0 12.471c0 5.335 5.357 9.661 11.966 9.661Zm-1.397-17.83a5.885 5.885 0 0 0 .497-2.403c0-.144.201-.186.229-.028.656 2.775-.9 4.15-2.051 4.61-.124.048-.199-.12-.103-.208a5.747 5.747 0 0 0 1.428-1.971Zm2.052-.102a5.795 5.795 0 0 0-.78-2.3v-.015c-.068-.123.086-.263.185-.172 1.956 2.105 1.303 4.055.554 5.037-.082.102-.229-.003-.188-.126a5.837 5.837 0 0 0 .229-2.424Zm1.771-.559a5.709 5.709 0 0 0-1.607-1.801v-.014c-.112-.085-.024-.274.113-.218 2.588 1.084 2.766 3.171 2.452 4.395a.116.116 0 0 1-.13.09.11.11 0 0 1-.071-.045.118.118 0 0 1-.022-.083 5.863 5.863 0 0 0-.735-2.324ZM9.32 4.2c-.616.544-1.279.758-2.058.997-.116 0-.194-.078-.155-.18 1.747-.907 2.369-1.645 2.99-2.771 0 0 .155-.117.188.085 0 .303-.348 1.325-.965 1.869Zm4.931 11.205a2.95 2.95 0 0 1-.935 1.549 2.16 2.16 0 0 1-1.282.618 2.167 2.167 0 0 1-1.323-.618 2.95 2.95 0 0 1-.923-1.549.243.243 0 0 1 .064-.197.23.23 0 0 1 .192-.069h3.954a.227.227 0 0 1 .244.16c.01.035.014.07.009.106Zm-5.443-2.17a1.85 1.85 0 0 1-2.377-.244 1.969 1.969 0 0 1-.233-2.44c.207-.318.502-.565.846-.711a1.84 1.84 0 0 1 2.053.42c.264.27.443.616.515.99a1.98 1.98 0 0 1-.108 1.118c-.142.35-.384.653-.696.867Zm8.471.005a1.85 1.85 0 0 1-2.374-.252 1.956 1.956 0 0 1-.546-1.362c0-.383.11-.758.319-1.076.207-.318.502-.566.847-.711a1.84 1.84 0 0 1 1.09-.108c.366.076.702.261.965.533s.44.617.512.993a1.98 1.98 0 0 1-.113 1.118 1.922 1.922 0 0 1-.7.865Z' />
  </svg>
);

const NpmMark = () => (
  <svg
    aria-hidden='true'
    viewBox='0 0 24 24'
    width='16'
    height='16'
    fill='currentColor'
    className='h-4 w-4 shrink-0 text-[#cb3837]'
  >
    <path d='M1.76 0h20.48a1.76 1.76 0 0 1 1.76 1.76v20.48a1.76 1.76 0 0 1-1.76 1.76H1.76A1.76 1.76 0 0 1 0 22.24V1.76A1.76 1.76 0 0 1 1.76 0zM5.11 19.16h6.93V8.8h3.47v10.36h3.47V5.34H5.13v13.82z' />
  </svg>
);

const YarnMark = () => (
  <svg
    aria-hidden='true'
    viewBox='0 0 24 24'
    width='16'
    height='16'
    fill='currentColor'
    className='h-4 w-4 shrink-0 text-[#2e8bc0]'
  >
    <path d='M6.729 21.545L6.729 21.545Q6.393 21.377 6.225 21.041L6.225 21.041Q6.099 20.915 6.078 20.915Q6.057 20.915 5.973 21.041Q5.889 21.167 5.826 21.419Q5.763 21.671 5.679 21.839L5.679 21.839Q5.385 22.805 4.839 23.141Q4.293 23.477 3.327 23.267L3.327 23.267Q3.075 23.267 2.529 23.015L2.529 23.015Q1.731 22.595 2.151 21.839L2.151 21.839Q2.151 21.755 2.214 21.629Q2.277 21.503 2.277 21.419L2.277 21.419Q1.563 21.419 1.353 20.789L1.353 20.789Q0.849 19.445 1.017 18.416Q1.185 17.387 2.151 16.421L2.151 16.421L2.235 16.253Q2.403 15.959 2.403 15.791L2.403 15.791Q2.403 14.363 2.697 13.313L2.697 13.313Q3.033 12.053 3.831 11.045L3.831 11.045Q4.503 10.163 5.427 9.617L5.427 9.617Q5.595 9.533 5.616 9.407Q5.637 9.281 5.553 9.071L5.553 9.071Q4.839 8.189 4.629 6.971L4.629 6.971Q4.545 6.635 4.671 6.215L4.671 6.215Q4.755 5.921 5.007 5.417L5.007 5.417L5.175 5.039Q5.427 4.745 5.553 4.745L5.553 4.745Q5.931 4.661 6.561 4.199L6.561 4.199L6.855 3.989Q8.157 2.645 10.131 2.645L10.131 2.645Q10.341 2.645 10.446 2.582Q10.551 2.519 10.551 2.393L10.551 2.393Q10.719 1.595 11.307 0.839L11.307 0.839L11.727 0.419Q11.937 0.209 12.168 0.230Q12.399 0.251 12.525 0.545L12.525 0.545Q12.777 1.007 13.155 1.847L13.155 1.847L13.407 2.393Q13.617 2.729 13.827 2.519L13.827 2.519Q14.331 2.309 14.499 2.288Q14.667 2.267 14.751 2.393Q14.835 2.519 15.003 3.065L15.003 3.065Q16.011 7.265 13.701 10.919L13.701 10.919Q13.617 11.045 13.428 11.318Q13.239 11.591 13.155 11.759Q13.071 11.927 13.092 12.053Q13.113 12.179 13.281 12.389L13.281 12.389Q14.163 13.145 14.751 14.195Q15.339 15.245 15.507 16.421L15.507 16.421Q15.717 17.891 15.507 19.319L15.507 19.319Q15.423 19.697 15.507 19.760Q15.591 19.823 15.927 19.739L15.927 19.739Q17.397 19.277 18.531 18.521L18.531 18.521L18.867 18.353Q19.623 17.891 20.043 17.723L20.043 17.723Q20.673 17.429 21.303 17.345L21.303 17.345L21.681 17.345Q22.101 17.261 22.374 17.366Q22.647 17.471 22.836 17.723Q23.025 17.975 23.025 18.269L23.025 18.269Q23.025 18.857 22.353 19.067L22.353 19.067Q20.631 19.403 18.804 20.726Q16.977 22.049 14.457 22.721L14.457 22.721Q14.373 22.721 14.205 22.805Q14.037 22.889 13.953 23.015L13.953 23.015Q13.659 23.225 13.323 23.309L13.323 23.309Q13.113 23.393 12.651 23.435L12.651 23.435L12.231 23.519L11.895 23.561Q9.375 23.771 8.031 23.771L8.031 23.771Q7.275 23.771 6.729 23.645L6.729 23.645Q5.973 23.393 5.805 22.889L5.805 22.889Q5.595 22.091 6.225 21.671L6.225 21.671Q6.351 21.671 6.519 21.608Q6.687 21.545 6.729 21.545Z' />
  </svg>
);

const MANAGER_MARKS: Record<PackageManager, () => JSX.Element> = {
  pnpm: PnpmMark,
  bun: BunMark,
  npm: NpmMark,
  yarn: YarnMark,
};

const commandFor = (
  manager: Manager,
  packages: readonly string[],
  createProject: boolean,
  dev: boolean,
) => {
  const install =
    `${dev ? manager.addDev : manager.add} ${packages.join(' ')}`.trim();

  if (!createProject) return install;
  return `mkdir my-app && cd my-app && ${manager.init}\n${install}`;
};

export interface InstallTabsProps {
  /** Packages to install. Defaults to the runtime and its React bindings. */
  packages?: readonly string[];
  /** Install the packages as dev dependencies. */
  dev?: boolean;
  /** Prefix the command with creating and initializing a new project. */
  createProject?: boolean;
  className?: string;
}

/**
 * Package-manager switcher for the installation snippets.
 *
 * The component keeps the terminal layout of the documentation: a tab list for
 * pnpm, bun, npm and yarn, and the matching command in a code block. The
 * initial tab is always pnpm, so server and client render the same markup.
 */
export const InstallTabs = ({
  packages = DEFAULT_PACKAGES,
  dev = false,
  createProject = false,
  className,
}: InstallTabsProps) => {
  const [active, setActive] = useState<PackageManager>('pnpm');
  const { Locale: LocaleC } = useLocale();
  const id = useId();
  const panelId = `${id}-panel`;
  const tabId = (manager: PackageManager) => `${id}-${manager}-tab`;

  const current = MANAGERS.find(manager => manager.id === active) ?? MANAGERS[0];

  const select = (manager: PackageManager) => {
    setActive(manager);
    document.getElementById(tabId(manager))?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      select(event.key === 'Home' ? MANAGERS[0].id : MANAGERS.at(-1)!.id);
      return;
    }

    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;

    event.preventDefault();
    const offset = event.key === 'ArrowRight' ? 1 : -1;
    const next = MANAGERS[(index + offset + MANAGERS.length) % MANAGERS.length];
    select(next.id);
  };

  return (
    <LocaleC>
      {locale => (
        <div
          className={cn(
            'border-mono-line bg-mono-panel/40 overflow-hidden rounded-xl border',
            className,
          )}
        >
          <div
            role='tablist'
            aria-label={translate('install.packageManager').to(locale)}
            className='border-mono-line flex items-center gap-1 overflow-x-auto border-b px-2'
          >
            {MANAGERS.map((manager, index) => {
              const selected = manager.id === active;
              const Mark = MANAGER_MARKS[manager.id];

              return (
                <button
                  key={manager.id}
                  id={tabId(manager.id)}
                  type='button'
                  role='tab'
                  aria-selected={selected}
                  aria-controls={panelId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(manager.id)}
                  onKeyDown={event => onKeyDown(event, index)}
                  className={cn(
                    'relative inline-flex items-center gap-2 px-3 py-2.5 font-mono text-xs transition-colors cursor-pointer',
                    selected
                      ? 'text-mono-fg'
                      : 'text-mono-comment hover:text-mono-dim',
                  )}
                >
                  <Mark />
                  {manager.label}
                  <span
                    aria-hidden='true'
                    className={cn(
                      'absolute inset-x-2 -bottom-px h-0.5 rounded-full',
                      selected ? 'bg-mono-orange-light' : 'bg-transparent',
                    )}
                  />
                </button>
              );
            })}
          </div>

          <div role='tabpanel' id={panelId} aria-labelledby={tabId(active)}>
            <CodeBlock
              code={commandFor(current, packages, createProject, dev)}
              lang='bash'
              title={`install-${active}.sh`}
              lineNumbers={false}
              className='rounded-none border-0 text-xs shadow-none lg:text-sm'
            />
          </div>
        </div>
      )}
    </LocaleC>
  );
};
