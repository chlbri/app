import { allGuideDocs } from 'content-collections';

import {
  FAMILY_META,
  MACHINE_FAMILIES,
  MACHINES,
  type MachineFamily,
  type MachineMeta,
} from '#/routes/machines/-data';

import type { GuideGroup, GuideHeading } from '../../content-collections';

export type { GuideGroup, GuideHeading };

/**
 * One markdown document of the structured guide under `/docs`.
 *
 * The collection is generated from `markdown/guide/**` by content-collections.
 * `_meta.path` is the extension-less path relative to that directory and is the
 * canonical identity of the document, e.g. `states` or `machines/traffic-light`.
 */
export type GuideEntry = (typeof allGuideDocs)[number];

/**
 * Human-facing metadata for each navigation group.
 */
export const GUIDE_GROUP_META: Record<
  GuideGroup,
  { label: string; kicker: string; description: string }
> = {
  start: {
    label: 'Getting started',
    kicker: '// start here',
    description: 'The idea, the install, and a first machine you can run.',
  },
  concepts: {
    label: 'Core concepts',
    kicker: '// concepts',
    description:
      'The pieces of the model — states, events, context, guards, actions and time.',
  },
  'action-helpers': {
    label: 'Action Helpers',
    kicker: '// helpers / actions',
    description:
      'The built-in helpers injected into the options callback to build actions.',
  },
  'guard-helpers': {
    label: 'Guard Helpers',
    kicker: '// helpers / guards',
    description:
      'The built-in helpers injected into the options callback to build guards.',
  },
  flows: {
    label: 'Flows',
    kicker: '// flows',
    description:
      'End-to-end tours of how a machine is authored, processed, scheduled and rendered.',
  },
  machines: {
    label: 'Machine walkthroughs',
    kicker: '// machines',
    description:
      'One deep explanation per example machine, mapped to the code that runs it.',
  },
};

/**
 * The order in which the navigation groups are displayed.
 */
export const GUIDE_GROUPS = [
  'start',
  'concepts',
  'action-helpers',
  'guard-helpers',
  'flows',
  'machines',
] as const satisfies readonly GuideGroup[];

/**
 * The helper reference groups nested inside the single `Helpers` navigation
 * group.
 */
export const HELPER_GROUPS = [
  'action-helpers',
  'guard-helpers',
] as const satisfies readonly GuideGroup[];

type HelperGroup = (typeof HELPER_GROUPS)[number];

/** Human-facing metadata of the parent `Helpers` navigation group. */
export const HELPERS_META = {
  label: 'Helpers',
  kicker: '// helpers',
  description:
    'The helper functions injected into the options callback, grouped by what they build.',
} as const;

/**
 * Checks whether a guide group belongs to the `Helpers` navigation group.
 *
 * @param group - Guide group to check.
 *
 * @returns `true` for the action and guard helper groups.
 */
export const isHelperGroup = (group: GuideGroup): group is HelperGroup =>
  (HELPER_GROUPS as readonly GuideGroup[]).includes(group);

const sortByOrder = (a: GuideEntry, b: GuideEntry) =>
  a.order - b.order || a.title.localeCompare(b.title, 'en');

/**
 * Every guide document, sorted by group order then by in-group order.
 */
export const GUIDE_ENTRIES: readonly GuideEntry[] = [...allGuideDocs].sort(
  sortByOrder,
);

/**
 * Returns every document of a navigation group, in display order.
 *
 * @param group - Navigation group to filter.
 *
 * @returns The matching documents.
 */
export const entriesOfGroup = (group: GuideGroup) =>
  GUIDE_ENTRIES.filter(entry => entry.group === group).sort(sortByOrder);

/**
 * Finds a guide document by its extension-less path.
 *
 * @param path - Canonical path such as `states` or `machines/atm`.
 *
 * @returns The matching document, if it exists.
 */
export const findGuide = (path: string) =>
  GUIDE_ENTRIES.find(entry => entry._meta.path === path);

/**
 * A group of machine walkthroughs, aligned with the `/machines` gallery.
 */
export interface MachineDocGroup {
  family: MachineFamily;
  meta: (typeof FAMILY_META)[MachineFamily];
  machines: readonly MachineMeta[];
}

/**
 * The machine catalog grouped by family for the documentation navigation.
 */
export const MACHINE_DOC_GROUPS: readonly MachineDocGroup[] = MACHINE_FAMILIES.map(
  family => ({
    family,
    meta: FAMILY_META[family],
    machines: MACHINES.filter(machine => machine.family === family),
  }),
);

/**
 * Resolves the guide document path from a browser pathname.
 *
 * @param pathname - Current location pathname.
 *
 * @returns The canonical guide path, or `undefined` outside `/docs`.
 */
export const guidePathFromPathname = (pathname: string) => {
  const clean = pathname.replace(/\/+$/, '');

  if (clean === '/docs') return 'index';

  if (!clean.startsWith('/docs/')) return undefined;

  const rest = clean.slice('/docs/'.length);
  return rest === 'machines' ? 'machines' : rest;
};

/**
 * Resolves the active guide document from a browser pathname.
 *
 * @param pathname - Current location pathname.
 *
 * @returns The active document, if the pathname matches one.
 */
export const findGuideByPathname = (pathname: string) => {
  const path = guidePathFromPathname(pathname);
  return path ? findGuide(path) : undefined;
};

/**
 * Builds the public URL of a guide document.
 *
 * @param entry - Guide document.
 *
 * @returns The `/docs` URL, with the index document collapsed to `/docs`.
 */
export const guideHref = (entry: GuideEntry) => {
  if (entry._meta.path === 'index') return '/docs';
  if (entry._meta.path === 'machines') return '/docs/machines';

  return `/docs/${entry._meta.path}`;
};

/**
 * Returns the machine metadata attached to a guide document.
 *
 * @param entry - Guide document.
 *
 * @returns The matching machine, or `undefined` for non-machine documents.
 */
export const machineOfGuide = (entry: GuideEntry) =>
  MACHINES.find(machine => machine.slug === entry.machine);

/**
 * Returns the guide document of a machine.
 *
 * @param slug - Machine slug.
 *
 * @returns The machine walkthrough, if it exists.
 */
export const machineGuide = (slug: string) => findGuide(`machines/${slug}`);

/**
 * The flat reading order used by the previous/next footer.
 *
 * Helper reference pages are excluded on purpose: they form an isolated island
 * (see `HELPER_READING_ORDER`), so the footer of a concept or flow chapter
 * never jumps into the helper reference.
 *
 * Machine walkthroughs follow the gallery order so the documentation and the
 * live gallery walk the same path.
 */
export const GUIDE_READING_ORDER: readonly GuideEntry[] = [
  ...entriesOfGroup('start'),
  ...entriesOfGroup('concepts'),
  ...entriesOfGroup('flows'),
  ...(findGuide('machines') ? [findGuide('machines')!] : []),
  ...MACHINES.map(machine => machineGuide(machine.slug)).filter(
    (entry): entry is GuideEntry => Boolean(entry),
  ),
];

/**
 * The reading order of the helper reference pages.
 *
 * The action and guard helpers chain together. The island is bounded by the
 * last core concept on the left and the first flow on the right, so a helper
 * page still connects back to the surrounding guide.
 */
export const HELPER_READING_ORDER: readonly GuideEntry[] = [
  ...entriesOfGroup('action-helpers'),
  ...entriesOfGroup('guard-helpers'),
];

/**
 * Returns the documents before and after the current one in reading order.
 *
 * @param entry - Current guide document.
 *
 * @returns The neighbouring documents, when they exist.
 */
export const guideNeighbours = (entry: GuideEntry) => {
  const isHelper = isHelperGroup(entry.group);
  const order = isHelper ? HELPER_READING_ORDER : GUIDE_READING_ORDER;

  const index = order.findIndex(
    candidate => candidate._meta.path === entry._meta.path,
  );

  const previous = index > 0 ? order[index - 1] : undefined;
  const next = index >= 0 && index < order.length - 1 ? order[index + 1] : undefined;
  if (!isHelper) return { previous, next };

  const concepts = entriesOfGroup('concepts');
  const flows = entriesOfGroup('flows');

  return {
    previous: previous ?? concepts[concepts.length - 1],
    next: next ?? flows[0],
  };
};

/**
 * Rough reading time of a markdown source, at 200 words per minute.
 *
 * @param text - Raw markdown content.
 *
 * @returns A rounded number of minutes, at least one.
 */
export const guideReadingTime = (text: string) =>
  Math.max(1, Math.round(text.trim().split(/\s+/).filter(Boolean).length / 200));
