import { interpret } from '@bemedev/app';

import { docsMachine } from './machines/docs';
import { localeMachine } from './machines/locale';
import { roadmapMachine } from './machines/roadmap';

export const createDocsService = () =>
  interpret(docsMachine, { context: { attempts: 0, result: '', startedAt: '' } });

export const createRoadmapService = () =>
  interpret(roadmapMachine, { context: { ticks: 0 } });

export const createLocaleService = () => interpret(localeMachine);

export type RootRouterContext = {
  docsService?: ReturnType<typeof createDocsService>;
  roadmapService?: ReturnType<typeof createRoadmapService>;
  localeService?: ReturnType<typeof createLocaleService>;
};
