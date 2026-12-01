import {
  Building2,
  Candy,
  ClipboardList,
  Coffee,
  Columns3,
  CreditCard,
  Lamp,
  LockKeyhole,
  Music,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Swords,
  Thermometer,
  Timer,
  TrafficCone,
  Truck,
  Warehouse,
  WashingMachine,
  Wifi,
  type LucideIcon,
} from 'lucide-react';

/**
 * Catalog of the twenty example machines shown under `/machines`.
 *
 * This file is intentionally metadata-only: it never imports a machine at
 * runtime, so the listing page stays cheap while each detail route injects
 * its own service into the TanStack Router context.
 */

export const MACHINE_FAMILIES = [
  'motion',
  'commerce',
  'domestic',
  'software',
  'play',
] as const;

export type MachineFamily = (typeof MACHINE_FAMILIES)[number];

export const FAMILY_META: Record<
  MachineFamily,
  { label: string; kicker: string; description: string }
> = {
  motion: {
    label: 'Motion & infrastructure',
    kicker: '// 01 — things that move',
    description:
      'Traffic, cabins, gates and flying machines. Their philosophy is timing, direction and physical preconditions.',
  },
  commerce: {
    label: 'Commerce',
    kicker: '// 02 — things that trade',
    description:
      'Credit, baskets and parcels. Each step has a price, a guard and a receipt that cannot be forged by a boolean.',
  },
  domestic: {
    label: 'Home & hardware',
    kicker: '// 03 — things at home',
    description:
      'Appliances and rooms. The interesting part is not the interface, it is the safe sequence hiding underneath.',
  },
  software: {
    label: 'Software',
    kicker: '// 04 — things that connect',
    description:
      'Sessions, sockets, players and forms. The machine is the protocol; the UI is only one projection of it.',
  },
  play: {
    label: 'Time & play',
    kicker: '// 05 — things that feel',
    description:
      'Timers and characters. Behaviour has rhythm, stamina and consequences — all expressed as states.',
  },
};

export type Accent = 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'purple';

export const ACCENT: Record<
  Accent,
  {
    text: string;
    border: string;
    bg: string;
    soft: string;
    gradient: string;
    ring: string;
  }
> = {
  red: {
    text: 'text-mono-red',
    border: 'border-mono-red/40',
    bg: 'bg-mono-red/10',
    soft: 'bg-mono-red/5',
    gradient: 'from-mono-red/25 via-mono-red/5 to-transparent',
    ring: 'shadow-mono-red/20',
  },
  orange: {
    text: 'text-mono-orange-light',
    border: 'border-mono-orange-light/40',
    bg: 'bg-mono-orange-light/10',
    soft: 'bg-mono-orange-light/5',
    gradient: 'from-mono-orange-light/25 via-mono-orange-light/5 to-transparent',
    ring: 'shadow-mono-orange-light/20',
  },
  yellow: {
    text: 'text-mono-yellow',
    border: 'border-mono-yellow/40',
    bg: 'bg-mono-yellow/10',
    soft: 'bg-mono-yellow/5',
    gradient: 'from-mono-yellow/25 via-mono-yellow/5 to-transparent',
    ring: 'shadow-mono-yellow/20',
  },
  green: {
    text: 'text-mono-green',
    border: 'border-mono-green/40',
    bg: 'bg-mono-green/10',
    soft: 'bg-mono-green/5',
    gradient: 'from-mono-green/25 via-mono-green/5 to-transparent',
    ring: 'shadow-mono-green/20',
  },
  cyan: {
    text: 'text-mono-cyan',
    border: 'border-mono-cyan/40',
    bg: 'bg-mono-cyan/10',
    soft: 'bg-mono-cyan/5',
    gradient: 'from-mono-cyan/25 via-mono-cyan/5 to-transparent',
    ring: 'shadow-mono-cyan/20',
  },
  purple: {
    text: 'text-mono-purple',
    border: 'border-mono-purple/40',
    bg: 'bg-mono-purple/10',
    soft: 'bg-mono-purple/5',
    gradient: 'from-mono-purple/25 via-mono-purple/5 to-transparent',
    ring: 'shadow-mono-purple/20',
  },
};

export interface MachineMeta {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  family: MachineFamily;
  accent: Accent;
  icon: LucideIcon;
  states: readonly string[];
  events: readonly string[];
  concepts: readonly string[];
}

export const MACHINES: readonly MachineMeta[] = [
  {
    slug: 'traffic-light',
    title: 'Traffic light',
    tagline: 'The clock owns the state.',
    description:
      'A four-phase intersection with delayed transitions, a blinking emergency branch and tags that describe right-of-way.',
    family: 'motion',
    accent: 'red',
    icon: TrafficCone,
    states: ['red', 'redAmber', 'green', 'amber', 'flashingOn', 'flashingOff'],
    events: ['NEXT', 'EMERGENCY', 'RECOVER'],
    concepts: ['after', 'tags', 'nested branch'],
  },
  {
    slug: 'vending',
    title: 'Vending machine',
    tagline: 'Money is context, purchase is a path.',
    description:
      'Coins accumulate through assign actions; a selection only dispenses when the price guard passes; the drop is a real delayed transition.',
    family: 'commerce',
    accent: 'purple',
    icon: Candy,
    states: ['idle', 'credited', 'dispensing', 'error'],
    events: ['INSERT', 'SELECT', 'CANCEL', 'ACK'],
    concepts: ['payloads', 'guards', 'assign'],
  },
  {
    slug: 'coffee',
    title: 'Coffee machine',
    tagline: 'A recipe is a nested journey.',
    description:
      'Brewing is compound: grinding, extracting, pouring. Cancelling leaves the parent, discards the journey and shakes the cup. Drinking retires the cup for three seconds before it returns empty.',
    family: 'domestic',
    accent: 'orange',
    icon: Coffee,
    states: ['off', 'ready', 'brewing', 'drinking', 'cleaning', 'maintenance'],
    events: ['POWER', 'ESPRESSO', 'LATTE', 'CLEAN', 'CANCEL', 'RESTOCK', 'DRINK'],
    concepts: ['nested states', 'after', 'guards'],
  },
  {
    slug: 'atm',
    title: 'ATM',
    tagline: 'Authorisation is a gate.',
    description:
      'A PIN payload opens the menu, three wrong attempts lock the card, and withdrawals pass a balance guard before the dispense delay.',
    family: 'commerce',
    accent: 'green',
    icon: CreditCard,
    states: ['idle', 'authenticating', 'menu', 'dispensing', 'locked'],
    events: [
      'INSERT_CARD',
      'PIN',
      'WITHDRAW',
      'DEPOSIT',
      'CANCEL',
      'EJECT',
      'RESET',
    ],
    concepts: ['payload guards', 'security path', 'after'],
  },
  {
    slug: 'elevator',
    title: 'Elevator',
    tagline: 'Direction is a state, not a sign.',
    description:
      'The cabin is moving up, moving down, waiting with open doors or idle. Calls are retargeted through context and arrivals are delayed.',
    family: 'motion',
    accent: 'cyan',
    icon: Building2,
    states: ['idle', 'movingUp', 'movingDown', 'doorsOpen', 'maintenance'],
    events: ['CALL', 'CLOSE', 'EMERGENCY', 'RESET'],
    concepts: ['direction guards', 'payloads', 'after'],
  },
  {
    slug: 'thermostat',
    title: 'Thermostat',
    tagline: 'Request and reality are two values.',
    description:
      'The target and the current temperature are separate context fields. Heating and cooling are states, and a delayed reach transition settles the room.',
    family: 'domestic',
    accent: 'red',
    icon: Thermometer,
    states: ['off', 'idle', 'heating', 'cooling', 'fan'],
    events: ['POWER', 'HEAT', 'COOL', 'WARMER', 'COOLER', 'FAN'],
    concepts: ['context', 'guards', 'after'],
  },
  {
    slug: 'garage-door',
    title: 'Garage door',
    tagline: 'Motion has a direction, and it can reverse.',
    description:
      'Opening and closing are distinct states, each followed by a delayed arrival. Pressing the opposite button mid-travel reverses the door instead of toggling a boolean.',
    family: 'motion',
    accent: 'green',
    icon: Warehouse,
    states: ['closed', 'opening', 'opened', 'closing'],
    events: ['OPEN', 'CLOSE'],
    concepts: ['after', 'reversal', 'tags'],
  },
  {
    slug: 'auth',
    title: 'Authentication',
    tagline: 'The network is an event source.',
    description:
      'Signing in waits for exactly one of success or failure. Retrying is a guarded loop with a finite budget.',
    family: 'software',
    accent: 'purple',
    icon: ShieldCheck,
    states: ['signedOut', 'signingIn', 'signedIn', 'error'],
    events: ['LOGIN', 'SUCCESS', 'FAILURE', 'RETRY', 'CANCEL', 'LOGOUT'],
    concepts: ['guarded retries', 'payloads', 'event source'],
  },
  {
    slug: 'checkout',
    title: 'Checkout',
    tagline: 'No skippable holes in a purchase.',
    description:
      'Cart, shipping, payment, processing. The cart cannot ship while empty, and processing waits for one external outcome.',
    family: 'commerce',
    accent: 'orange',
    icon: ShoppingBag,
    states: ['cart', 'shipping', 'payment', 'processing', 'success', 'failed'],
    events: ['ADD', 'NEXT', 'BACK', 'PAY', 'FAIL', 'RETRY', 'RESET'],
    concepts: ['funnel', 'guards', 'after'],
  },
  {
    slug: 'media-player',
    title: 'Media player',
    tagline: 'Transport is a state, metadata is context.',
    description:
      'Playing, paused and stopped are distinct states. The track index and volume ride in context and the queue advances by itself.',
    family: 'software',
    accent: 'purple',
    icon: Music,
    states: ['stopped', 'playing', 'paused'],
    events: [
      'PLAY',
      'PAUSE',
      'STOP',
      'NEXT_TRACK',
      'PREV_TRACK',
      'VOLUME_UP',
      'VOLUME_DOWN',
    ],
    concepts: ['root transitions', 'after', 'assign'],
  },
  {
    slug: 'rocket',
    title: 'Rocket launch',
    tagline: 'Countdown decrements itself.',
    description:
      'A T-minus counter is context in motion. An always guard watches for zero, and abort is only possible until ignition.',
    family: 'motion',
    accent: 'orange',
    icon: Rocket,
    states: ['grounded', 'preflight', 'countdown', 'launched', 'orbit', 'aborted'],
    events: ['PREFLIGHT', 'LAUNCH', 'ABORT', 'SEPARATE', 'RESET'],
    concepts: ['always', 'self transitions', 'guards'],
  },
  {
    slug: 'character',
    title: 'Game character',
    tagline: 'Being alive is a parent state.',
    description:
      'Idle, moving, jumping and attacking are children of alive; the shared hit transition lives on the parent and can kill the whole tree.',
    family: 'play',
    accent: 'green',
    icon: Swords,
    states: [
      'alive.idle',
      'alive.moving',
      'alive.jumping',
      'alive.attacking',
      'dead',
    ],
    events: [
      'MOVE',
      'RETURN',
      'JUMP',
      'LAND',
      'ATTACK',
      'REFILL',
      'HIT',
      'HEAL',
      'REVIVE',
    ],
    concepts: ['hierarchy', 'entry actions', 'guards'],
  },
  {
    slug: 'order',
    title: 'Order fulfilment',
    tagline: 'Progress is a chain of states.',
    description:
      'Placed, picking, packed, shipped, delivered. Every warehouse step exists only after the previous one, and time can drive it too.',
    family: 'commerce',
    accent: 'yellow',
    icon: Truck,
    states: ['placed', 'picking', 'packed', 'shipped', 'delivered'],
    events: ['ADVANCE', 'BACK', 'RETURN', 'RESET'],
    concepts: ['pipeline', 'after', 'context'],
  },
  {
    slug: 'pomodoro',
    title: 'Pomodoro',
    tagline: 'Time is data in motion.',
    description:
      'A real countdown through delayed transitions that re-enter the phase, an always phase switch, and pause as a state rather than a boolean.',
    family: 'play',
    accent: 'red',
    icon: Timer,
    states: ['idle', 'focus', 'shortBreak', 'longBreak', 'paused'],
    events: ['START', 'PAUSE', 'RESUME', 'SKIP', 'RESET'],
    concepts: ['delayed transitions', 'always', 'pause state'],
  },
  {
    slug: 'door-lock',
    title: 'Door lock',
    tagline: 'No partially open state.',
    description:
      'Locked, unlocked, open, alarm. A code is payload data, the guard compares it with the secret, and three failures trigger the alarm.',
    family: 'domestic',
    accent: 'yellow',
    icon: LockKeyhole,
    states: ['locked', 'unlocked', 'opened', 'alarm'],
    events: ['PRESS', 'CODE', 'OPEN', 'CLOSE', 'LOCK', 'RESET'],
    concepts: ['payload guards', 'branching', 'attempts', 'context buffer'],
  },
  {
    slug: 'network',
    title: 'Network handshake',
    tagline: 'A race between an event and a timeout.',
    description:
      'Connecting succeeds on success or fails on the delayed timeout transition. Leaving the state cancels the losing timer.',
    family: 'software',
    accent: 'green',
    icon: Wifi,
    states: ['offline', 'connecting', 'online', 'error'],
    events: ['CONNECT', 'SUCCESS', 'TIMEOUT', 'RETRY', 'DISCONNECT', 'PING'],
    concepts: ['after', 'retries', 'timers'],
  },
  {
    slug: 'washing',
    title: 'Washing machine',
    tagline: 'A program is a linear sequence.',
    description:
      'Wash, rinse, spin. The drum cannot skip a phase, and a door guard turns a boolean precondition into a structural rule.',
    family: 'domestic',
    accent: 'cyan',
    icon: WashingMachine,
    states: ['idle', 'washing', 'rinsing', 'spinning', 'done'],
    events: ['START', 'STOP', 'TOGGLE_DOOR', 'RESET'],
    concepts: ['sequence', 'guards', 'after'],
  },
  {
    slug: 'wizard',
    title: 'Form wizard',
    tagline: 'A step is a state, validation a guard.',
    description:
      'The form cannot skip ahead because NEXT is refused until the active step is valid. Submit exists only in review.',
    family: 'software',
    accent: 'cyan',
    icon: ClipboardList,
    states: ['step1', 'step2', 'step3', 'review', 'submitted'],
    events: ['SET_NAME', 'SET_EMAIL', 'SET_ROLE', 'NEXT', 'BACK', 'SUBMIT', 'RESET'],
    concepts: ['guards', 'payloads', 'linear flow'],
  },
  {
    slug: 'desk-lamp',
    title: 'Desk lamp',
    tagline: 'One switch, five brightness states.',
    description:
      'A single TOGGLE event cycles off, low, medium, high and max, while OFF is a direct escape from any lit position. Brightness is the state itself.',
    family: 'domestic',
    accent: 'yellow',
    icon: Lamp,
    states: ['off', 'low', 'medium', 'high', 'max'],
    events: ['TOGGLE', 'OFF'],
    concepts: ['cycle', 'tags', 'states'],
  },
  {
    slug: 'kanban',
    title: 'Kanban ticket',
    tagline: 'The board is the transition map.',
    description:
      'A card cannot jump from backlog to done. Blocking is a branch that only returns to progress, and review is a real gate.',
    family: 'software',
    accent: 'orange',
    icon: Columns3,
    states: ['backlog', 'inProgress', 'blocked', 'inReview', 'done'],
    events: ['START', 'BLOCK', 'UNBLOCK', 'REVIEW', 'APPROVE', 'REOPEN', 'RESET'],
    concepts: ['columns', 'branching', 'workflow'],
  },
];

export function getMachineMeta(slug: string) {
  return MACHINES.find(machine => machine.slug === slug);
}

export function getMachineNeighbours(slug: string) {
  const index = MACHINES.findIndex(machine => machine.slug === slug);
  if (index < 0) return { previous: undefined, next: undefined };
  const count = MACHINES.length;
  return {
    previous: MACHINES[(index - 1 + count) % count],
    next: MACHINES[(index + 1) % count],
  };
}

export function machinesOfFamily(family: MachineFamily) {
  return MACHINES.filter(machine => machine.family === family);
}
