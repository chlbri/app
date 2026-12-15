import { cn } from 'cn';

import type { machine } from '../-i18n/quiz.i18n';

export const SESSION_SIZE = 15;

export const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-mono-cyan';

export const BUTTON_BASE =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-[0.85rem] border border-transparent px-[1.15rem] py-[0.7rem] text-center text-base font-bold leading-[1.2] no-underline transition-[transform,background-color,border-color,color] duration-150 active:translate-y-px motion-reduce:transition-none';

export const BUTTON_PRIMARY = cn(
  BUTTON_BASE,
  FOCUS_RING,
  'bg-mono-orange-light text-[#272822] shadow-[0_8px_24px_rgb(255_184_108/0.16)] hover:bg-[#ffc98f] hover:text-[#272822]',
);

export const BUTTON_SECONDARY = cn(
  BUTTON_BASE,
  FOCUS_RING,
  'border-mono-line bg-mono-raise text-mono-fg hover:bg-[#4a4940]',
);

export const BUTTON_GHOST = cn(
  BUTTON_BASE,
  FOCUS_RING,
  'border-mono-line bg-transparent text-mono-dim hover:bg-mono-raise/50 hover:text-mono-fg',
);

export const BUTTON_WIDE = cn(
  BUTTON_PRIMARY,
  'min-h-14 w-full max-w-[22rem] text-[1.05rem]',
);

export const BUTTON_ICON = 'h-[1.15em] w-[1.15em] shrink-0';

export const INLINE_LINK = cn(
  FOCUS_RING,
  'text-mono-orange-light font-semibold underline decoration-mono-orange-light/40 decoration-2 underline-offset-4 transition-colors hover:text-mono-yellow',
);

type TierId = keyof NonNullable<typeof machine.translations.en.tiers>;
export type Tier = { min: number; id: TierId };

export const TIERS: readonly Tier[] = [
  { min: SESSION_SIZE, id: 'architect' },
  { min: 12, id: 'engineer' },
  { min: 8, id: 'apprentice' },
  { min: 0, id: 'refugee' },
];
