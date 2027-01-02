import { createMachine, interpret } from '@bemedev/app';

import { pathOf } from '../core/paths';
import { toMachineConfig } from '../core/toConfig';
import type {
  MachineDocument,
  SimulationRuntime,
  SimulationService,
  SimulationSnapshot,
} from '../core/types';

const MAX_LOG = 200;

/**
 * Creates the empty simulation snapshot used before a run starts.
 *
 * @returns An inactive {@linkcode SimulationSnapshot}.
 */
export const emptySimulationSnapshot = (): SimulationSnapshot => ({
  running: false,
  activePaths: [],
  activeStateIds: [],
  activeTransitionIds: [],
  possibleEvents: [],
  log: [],
});

/**
 * Creates a fresh private simulation runtime.
 *
 * The runtime is stored in the machine `pContext` so the interpreter and the
 * previous active paths survive between actions.
 *
 * @returns An empty {@linkcode SimulationRuntime}.
 */
export const createSimulationRuntime = (): SimulationRuntime => ({
  previousPaths: [],
  // unsubscribe: null,
  snapshot: emptySimulationSnapshot(),
});

/**
 * Flattens a state value object into the list of active state paths.
 *
 * @param value - State value emitted by an interpreter.
 * @param prefix - Current path prefix.
 *
 * @returns Every active path, including compound ancestors.
 */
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

/**
 * Builds a path -> state id index for the document.
 *
 * @param document - Document being simulated.
 *
 * @returns Map of state paths to state identifiers.
 */
const pathIndex = (document: MachineDocument): Map<string, string> => {
  const index = new Map<string, string>();
  for (const state of document.states) {
    if (state.parentId !== undefined)
      index.set(pathOf(document, state.id), state.id);
  }
  return index;
};

/**
 * Resolves the active state ids matching a list of paths.
 *
 * @param document - Document being simulated.
 * @param paths - Active state paths.
 *
 * @returns Unique active state identifiers.
 */
const stateIdsOf = (document: MachineDocument, paths: string[]): string[] => {
  const index = pathIndex(document);
  const ids = paths
    .map(path => index.get(path))
    .filter((id): id is string => Boolean(id));
  return [...new Set(ids)];
};

/**
 * Computes the transitions highlighted by the last simulated event.
 *
 * @param document - Document being simulated.
 * @param previousPaths - Paths active before the transition.
 * @param nextPaths - Paths active after the transition.
 * @param eventType - Event that triggered the transition.
 *
 * @returns Active transition identifiers.
 */
const activeTransitionIdsOf = (
  document: MachineDocument,
  previousPaths: string[],
  nextPaths: string[],
  eventType?: string,
): string[] => {
  const before = new Set(previousPaths);
  const next = new Set(nextPaths);

  return document.transitions
    .filter(item => item.kind === 'on' && item.event === eventType)
    .filter(item => {
      // Only highlight the transition that actually fired: its source must
      // have been active before the event, and its target must be active
      // afterwards. Matching on the event name alone would also light up
      // same-named transitions nested in inactive branches (for example the
      // RETRY inside `authenticating` when RETRY was fired from `error`).
      if (!before.has(pathOf(document, item.sourceId))) return false;
      if (!item.targetId) return true;
      return next.has(pathOf(document, item.targetId));
    })
    .map(item => item.id);
};

/**
 * Builds and starts a disposable interpreter for the document.
 *
 * @param document - Document to simulate.
 *
 * @returns Started simulation service.
 */
const buildService = (document: MachineDocument): SimulationService => {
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

  const machine = createMachine(toMachineConfig(document) as any, {}).provideOptions(
    (({ action }: any) => ({
      actions: Object.fromEntries(
        [...actions].map(name => [name, action(() => undefined)]),
      ),
      guards: Object.fromEntries([...guards].map(name => [name, () => true])),
      delays: Object.fromEntries([...delays].map(name => [name, 800])),
    })) as any,
  );

  return interpret(machine as any) as unknown as SimulationService;
};

/**
 * Stops and clears the current simulation runtime.
 *
 * @param runtime - Private simulation runtime.
 *
 * @returns The empty snapshot.
 */
export const stopSimulationRuntime = (
  runtime: SimulationRuntime,
): SimulationSnapshot => {
  runtime.unsubscribe?.();
  runtime.unsubscribe = undefined;

  try {
    runtime.service?.stop();
    runtime.service?.dispose?.();
  } catch {
    // Ignore disposal errors.
  }

  runtime.service = undefined;
  runtime.document = undefined;
  runtime.previousPaths = [];
  runtime.snapshot = emptySimulationSnapshot();
  return runtime.snapshot;
};

/**
 * Starts the simulation for a document.
 *
 * @param document - Document to simulate.
 * @param runtime - Private simulation runtime.
 *
 * @returns The initial simulation snapshot.
 */
export const startSimulationRuntime = (
  document: MachineDocument,
  runtime: SimulationRuntime,
): SimulationSnapshot => {
  stopSimulationRuntime(runtime);

  try {
    const service = buildService(document);
    service.start();
    runtime.document = document;
    runtime.service = service;
    runtime.previousPaths = flattenValue(service.value);

    const snapshot: SimulationSnapshot = {
      running: true,
      activePaths: runtime.previousPaths,
      activeStateIds: stateIdsOf(document, runtime.previousPaths),
      activeTransitionIds: [],
      possibleEvents: [...service.possibleEvents],
      log: ['Simulation started'],
    };

    runtime.snapshot = snapshot;

    const subscription = service.subscribe(state => {
      const nextPaths = flattenValue(state.value);
      const current = runtime.snapshot;
      const samePaths = nextPaths.join('|') === current.activePaths.join('|');
      const sameEvents =
        service.possibleEvents.join('|') === current.possibleEvents.join('|');
      if (samePaths && sameEvents && current.running) return;

      const eventType = state.event?.type as string | undefined;
      const entry = `${eventType ?? 'START'} → ${nextPaths.join(', ') || '/'}`;

      const nextSnapshot: SimulationSnapshot = {
        running: true,
        activePaths: nextPaths,
        activeStateIds: stateIdsOf(document, nextPaths),
        activeTransitionIds: activeTransitionIdsOf(
          document,
          runtime.previousPaths,
          nextPaths,
          eventType,
        ),
        possibleEvents: [...service.possibleEvents],
        log:
          current.log[0] === entry
            ? current.log
            : [entry, ...current.log].slice(0, MAX_LOG),
      };

      runtime.previousPaths = nextPaths;
      runtime.snapshot = nextSnapshot;
      runtime.notify?.(nextSnapshot);
    });

    runtime.unsubscribe = () => subscription.unsubscribe();
    return snapshot;
  } catch (error) {
    const snapshot: SimulationSnapshot = {
      ...emptySimulationSnapshot(),
      error: error instanceof Error ? error.message : String(error),
    };
    runtime.snapshot = snapshot;
    return snapshot;
  }
};

/**
 * Sends an event to the running simulation.
 *
 * @param runtime - Private simulation runtime.
 * @param event - Event name to send.
 *
 * @returns The updated simulation snapshot.
 */
export const sendSimulationRuntime = (
  runtime: SimulationRuntime,
  event: string,
): SimulationSnapshot => {
  if (!runtime.service) return runtime.snapshot;

  try {
    runtime.service.send(event);
    return runtime.snapshot;
  } catch (error) {
    const snapshot: SimulationSnapshot = {
      ...runtime.snapshot,
      error: error instanceof Error ? error.message : String(error),
    };
    runtime.snapshot = snapshot;
    return snapshot;
  }
};

/**
 * Restarts the simulation from the current document.
 *
 * @param document - Document to simulate.
 * @param runtime - Private simulation runtime.
 *
 * @returns The new initial simulation snapshot.
 */
export const restartSimulationRuntime = (
  document: MachineDocument,
  runtime: SimulationRuntime,
): SimulationSnapshot => startSimulationRuntime(document, runtime);
