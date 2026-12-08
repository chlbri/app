import { interpret } from '@bemedev/app';

import { docsMachine } from './machines/docs';
import { DEFAULT_LOCALE, localeMachine, type Locale } from './machines/locale';
import { roadmapMachine } from './machines/roadmap';

export const createDocsService = () =>
  interpret(docsMachine, { context: { attempts: 0, result: '', startedAt: '' } });

export const createRoadmapService = () =>
  interpret(roadmapMachine, { context: { ticks: 0 } });

export const createLocaleService = (locale: Locale = DEFAULT_LOCALE) =>
  interpret(localeMachine, { context: locale });

export type RootRouterContext = {
  docsService?: ReturnType<typeof createDocsService>;
  roadmapService?: ReturnType<typeof createRoadmapService>;
  localeService?: ReturnType<typeof createLocaleService>;
};
