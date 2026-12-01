import { interpret } from '@bemedev/app';

import { docsMachine } from './machines/docs/docs';
import { roadmapMachine } from './machines/docs/roadmap';

export const createDocsService = () =>
  interpret(docsMachine, { context: { attempts: 0, result: '', startedAt: '' } });

export const createRoadmapService = () =>
  interpret(roadmapMachine, { context: { ticks: 0 } });

export type RootRouterContext = {
  docsService?: ReturnType<typeof createDocsService>;
  roadmapService?: ReturnType<typeof createRoadmapService>;
};
