import { createMachine, interpret } from '@bemedev/app';

import { pathOf } from '../core/paths';
import { toMachineConfig } from '../core/toConfig';
import type { MachineDocument } from '../core/types';

export type SimulationSnapshot = {
  running: boolean;
  activePaths: string[];
  activeStateIds: string[];
  activeTransitionIds: string[];
  possibleEvents: string[];
  log: string[];
  error?: string;
};

const emptySnapshot = (): SimulationSnapshot => ({
  running: false,
  activePaths: [],
  activeStateIds: [],
  activeTransitionIds: [],
  possibleEvents: [],
  log: [],
});

const flattenValue = (value: unknown, prefix = ''): string[] => {
  if (typeof value === 'string') return [`${prefix}/${value}`];
  if (!value || typeof value !== 'object') return [prefix || '/'];

  const out: string[] = [];
  for (const [key, child] of Object.entries(value)) {
    const path = `${prefix}/${key}`;
    out.push(path);
    out.push(...flattenValue(child, path));
  }
  return out;
};

export class SimulationEngine {
  private service: any = null;
  private document: MachineDocument | null = null;
  private listeners = new Set<(snapshot: SimulationSnapshot) => void>();
  private snapshot: SimulationSnapshot = emptySnapshot();
  private previousPaths: string[] = [];

  getSnapshot = (): SimulationSnapshot => this.snapshot;

  subscribe = (listener: (snapshot: SimulationSnapshot) => void) => {
    this.listeners.add(listener);
    listener(this.snapshot);
    return {
      unsubscribe: () => {
        this.listeners.delete(listener);
      },
    };
  };

  private notify() {
    for (const listener of this.listeners) listener(this.snapshot);
  }

  start(document: MachineDocument) {
    this.stop();
    this.document = document;

    const actions = new Set(document.transitions.flatMap(item => item.actions));
    const guards = new Set(
      document.transitions.flatMap(item =>
        item.guards.flatMap(guard =>
          typeof guard === 'string'
            ? [guard]
            : Object.values(guard).flatMap(values => values as string[]),
        ),
      ),
    );
    const delays = new Set(
      document.transitions
        .filter(item => item.kind === 'after' && item.delay)
        .map(item => item.delay as string),
    );

    try {
      const machine = createMachine(toMachineConfig(document) as any, {
        sync: true,
      }).provideOptions((({ action }: any) => ({
        actions: Object.fromEntries(
          [...actions].map(name => [name, action(() => undefined)]),
        ),
        guards: Object.fromEntries([...guards].map(name => [name, () => true])),
        delays: Object.fromEntries([...delays].map(name => [name, 800])),
      })) as any);

      const service = interpret(machine as any) as any;
      service.start();
      this.service = service;

      const paths = flattenValue(service.value);
      this.previousPaths = paths;

      service.subscribe((state: any) => {
        const nextPaths = flattenValue(state.value);
        const pathIndex = new Map<string, string>();
        for (const item of document.states) {
          if (item.parentId !== null)
            pathIndex.set(pathOf(document, item.id), item.id);
        }

        const activeStateIds = nextPaths
          .map(path => pathIndex.get(path))
          .filter((id): id is string => Boolean(id));

        const eventType = state.event?.type;
        const samePaths =
          nextPaths.join('|') === this.snapshot.activePaths.join('|');
        const sameEvents =
          service.possibleEvents.join('|') ===
          this.snapshot.possibleEvents.join('|');
        if (samePaths && sameEvents && this.snapshot.running) return;

        const before = new Set(this.previousPaths);
        const next = new Set(nextPaths);
        const activeTransitionIds = document.transitions
          .filter(item => item.kind === 'on' && item.event === eventType)
          .filter(item => {
            const sourcePath = pathOf(document, item.sourceId);
            const targetPath = item.targetId
              ? pathOf(document, item.targetId)
              : undefined;
            return before.has(sourcePath) || (targetPath && next.has(targetPath));
          })
          .map(item => item.id);

        this.previousPaths = nextPaths;
        const entry = `${eventType ?? 'START'} → ${nextPaths.join(', ') || '/'}`;
        this.snapshot = {
          running: true,
          activePaths: nextPaths,
          activeStateIds: [...new Set(activeStateIds)],
          activeTransitionIds,
          possibleEvents: [...service.possibleEvents],
          log:
            this.snapshot.log[0] === entry
              ? this.snapshot.log
              : [entry, ...this.snapshot.log].slice(0, 10),
        };
        this.notify();
      });

      this.snapshot = {
        running: true,
        activePaths: paths,
        activeStateIds: paths
          .map(path => {
            const state = document.states.find(
              item => item.parentId !== null && pathOf(document, item.id) === path,
            );
            return state?.id;
          })
          .filter((id): id is string => Boolean(id)),
        activeTransitionIds: [],
        possibleEvents: [...service.possibleEvents],
        log: ['Simulation started'],
      };
      this.notify();
    } catch (error) {
      this.snapshot = {
        ...emptySnapshot(),
        error: error instanceof Error ? error.message : String(error),
      };
      this.notify();
    }
  }

  restart() {
    if (!this.document) return;
    const document = this.document;
    this.start(document);
  }

  send(event: string) {
    if (!this.service) return;
    try {
      this.service.send(event);
    } catch (error) {
      this.snapshot = {
        ...this.snapshot,
        error: error instanceof Error ? error.message : String(error),
      };
      this.notify();
    }
  }

  stop() {
    if (this.service) {
      try {
        this.service.stop();
        this.service.dispose?.();
      } catch {
        // Ignore disposal errors.
      }
    }
    this.service = null;
    this.document = null;
    this.previousPaths = [];
    this.snapshot = emptySnapshot();
    this.notify();
  }
}
