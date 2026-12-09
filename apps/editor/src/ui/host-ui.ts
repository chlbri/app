import type { Contract } from '@bemedev/app-contract';

import type { CanvasView, EditorService } from '../canvas/CanvasView';
import { createId } from '../core/ids';
import { childrenOf, pathOf, stateById } from '../core/paths';
import { toMachineConfig } from '../core/toConfig';
import { toContract } from '../core/toContract';
import type {
  EditorContext,
  GraphState,
  GraphTransition,
  Selection,
} from '../core/types';
import type { SimulationEngine } from '../simulation/engine';

type HostOptions = {
  sourceContract: Contract;
  simulation: SimulationEngine;
  onChange?: (contract: ReturnType<typeof toContract>) => void;
};

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const button = (label: string, className: string): HTMLButtonElement => {
  const node = el('button', className, label);
  node.type = 'button';
  return node;
};

const uniqueName = (base: string, siblings: GraphState[]): string => {
  const names = new Set(siblings.map(s => s.name));
  if (!names.has(base)) return base;

  let index = 2;
  while (names.has(`${base}_${index}`)) index++;
  return `${base}_${index}`;
};

const splitList = (value: string): string[] =>
  value
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

const isSameSelection = (a: Selection, b: Selection): boolean =>
  a.stateIds.join('|') === b.stateIds.join('|') &&
  a.transitionIds.join('|') === b.transitionIds.join('|');

export const createHostUI = (
  service: EditorService,
  canvasView: CanvasView,
  options: HostOptions,
) => {
  const toolbar = document.querySelector<HTMLDivElement>('#toolbar');
  const sidebar = document.querySelector<HTMLElement>('#sidebar');
  const breadcrumb = document.querySelector<HTMLDivElement>('#breadcrumb');
  const status = document.querySelector<HTMLDivElement>('#status');
  if (!toolbar || !sidebar || !breadcrumb || !status) {
    throw new Error('Host UI containers are missing.');
  }

  let lastRevision = service.state.context.revision;
  let lastSelection = service.state.context.selection;
  let lastFocusPath = service.state.context.focusPath.join('>');
  let contract = toContract(service.state.context.document, options.sourceContract);

  const send = (event: any) => service.send(event);
  const simulationContainer = el('div');

  const addState = (kind: GraphState['kind'], asChild: boolean) => {
    const context = service.state.context;
    const selected = stateById(context.document, context.selection.stateIds[0]);
    const focus = stateById(context.document, context.focusId);
    const parent =
      asChild && selected && selected.kind !== 'atomic'
        ? selected
        : focus && focus.kind !== 'atomic'
          ? focus
          : stateById(context.document, focus?.parentId ?? 'root');

    if (!parent) return;
    const siblings = childrenOf(context.document, parent.id);
    const name = uniqueName(kind === 'atomic' ? 'state' : 'container', siblings);

    const state: GraphState = {
      id: createId('state'),
      name,
      parentId: parent.id,
      kind,
      entry: [],
      exit: [],
      tags: [],
    };

    send({ type: 'ADD_STATE', payload: state });
    send({ type: 'SELECT', payload: { stateIds: [state.id] } });
  };

  const deleteSelection = () => {
    const { stateIds, transitionIds } = service.state.context.selection;
    if (stateIds.length > 0) {
      send({ type: 'DELETE_STATES', payload: { stateIds } });
    }
    if (transitionIds.length > 0) {
      send({ type: 'DELETE_TRANSITIONS', payload: { transitionIds } });
    }
  };

  const exportConfig = () => {
    const config = toMachineConfig(service.state.context.document);
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${service.state.context.document.meta.name}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const toolbarButton = (
    label: string,
    onClick: () => void,
    className = 'flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-100',
  ) => {
    const node = button(label, className);
    node.addEventListener('click', onClick);
    return node;
  };

  const buildToolbar = () => {
    toolbar.replaceChildren();
    toolbar.append(
      toolbarButton('+ État', () => addState('atomic', false)),
      toolbarButton('+ Composé', () => addState('compound', false)),
      toolbarButton('+ Enfant', () => addState('atomic', true)),
      el('span', 'mx-1 h-5 w-px bg-slate-800'),
      toolbarButton('Suppr.', deleteSelection),
      toolbarButton('Fit', () => canvasView.fitView()),
      el('span', 'mx-1 h-5 w-px bg-slate-800'),
      toolbarButton('↶', () => send({ type: 'UNDO' })),
      toolbarButton('↷', () => send({ type: 'REDO' })),
      el('span', 'mx-1 h-5 w-px bg-slate-800'),
      toolbarButton('Export', exportConfig),
    );
  };

  const buildBreadcrumb = (context: EditorContext) => {
    breadcrumb.replaceChildren();

    const trail: GraphState[] = [];
    let current = stateById(context.document, context.focusId);
    while (current) {
      trail.unshift(current);
      current = current.parentId
        ? stateById(context.document, current.parentId)
        : undefined;
    }

    trail.forEach((state, index) => {
      const isCurrent = index === trail.length - 1;
      const node = button(
        state.id === 'root' ? 'root' : state.name,
        isCurrent
          ? 'rounded-md bg-blue-500/10 px-2 py-1 text-slate-100 transition'
          : 'rounded-md px-2 py-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100',
      );
      node.addEventListener('click', () => {
        send({ type: 'SET_FOCUS', payload: { stateId: state.id } });
      });
      breadcrumb.append(node);
      if (!isCurrent) breadcrumb.append(el('span', 'text-slate-600', '>'));
    });
  };

  const field = (
    label: string,
    control: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  ) => {
    const wrapper = el('div', 'mb-2.5 flex flex-col gap-1.5');
    wrapper.append(
      el(
        'label',
        'font-mono text-[10px] uppercase tracking-wide text-slate-500',
        label,
      ),
    );
    wrapper.append(control);
    return wrapper;
  };

  const input = (value: string, onCommit: (value: string) => void) => {
    const node = el(
      'input',
      'w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-100 outline-none transition focus:border-blue-500',
    );
    node.value = value;
    node.addEventListener('change', () => onCommit(node.value));
    return node;
  };

  const readonlyValue = (value: string) => {
    const node = el(
      'input',
      'w-full cursor-default rounded-lg border border-slate-800 bg-slate-900/60 px-2.5 py-2 font-mono text-xs text-slate-400 outline-none',
    );
    node.value = value;
    node.readOnly = true;
    return node;
  };

  const select = (
    value: string,
    values: Array<{ value: string; label: string; disabled?: boolean }>,
    onCommit: (value: string) => void,
  ) => {
    const node = el(
      'select',
      'w-full rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-100 outline-none transition focus:border-blue-500',
    );
    for (const item of values) {
      const option = el('option', undefined, item.label);
      option.value = item.value;
      option.disabled = item.disabled ?? false;
      node.append(option);
    }
    node.value = value;
    node.addEventListener('change', () => onCommit(node.value));
    return node;
  };

  const sectionTitle = (text: string) =>
    el(
      'h2',
      'mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500',
      text,
    );

  const buildStateInspector = (state: GraphState) => {
    const wrap = el('div');
    wrap.append(sectionTitle('État'));
    wrap.append(
      field(
        'Nom',
        input(state.name, value =>
          send({
            type: 'UPDATE_STATE',
            payload: { stateId: state.id, patch: { name: value.trim() } },
          }),
        ),
      ),
    );

    if (state.kind === 'compound') {
      const children = childrenOf(service.state.context.document, state.id);
      wrap.append(
        field(
          'Initial',
          select(
            state.initialChildId ?? children[0]?.id ?? '',
            children.map(child => ({ value: child.id, label: child.name })),
            value =>
              send({
                type: 'SET_INITIAL',
                payload: { parentId: state.id, childId: value },
              }),
          ),
        ),
      );
    }

    wrap.append(
      field(
        'Entry (virgules)',
        input(state.entry.join(', '), value =>
          send({
            type: 'UPDATE_STATE',
            payload: { stateId: state.id, patch: { entry: splitList(value) } },
          }),
        ),
      ),
    );

    wrap.append(
      field(
        'Exit (virgules)',
        input(state.exit.join(', '), value =>
          send({
            type: 'UPDATE_STATE',
            payload: { stateId: state.id, patch: { exit: splitList(value) } },
          }),
        ),
      ),
    );

    wrap.append(
      field(
        'Tags (virgules)',
        input(state.tags.join(', '), value =>
          send({
            type: 'UPDATE_STATE',
            payload: { stateId: state.id, patch: { tags: splitList(value) } },
          }),
        ),
      ),
    );

    const deleteButton = button(
      'Supprimer cet état',
      'w-full rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20',
    );
    deleteButton.addEventListener('click', () =>
      send({ type: 'DELETE_STATES', payload: { stateIds: [state.id] } }),
    );
    wrap.append(deleteButton);
    return wrap;
  };

  const buildTransitionInspector = (transition: GraphTransition) => {
    const context = service.state.context;
    const wrap = el('div');
    wrap.append(sectionTitle('Transition'));

    const stateOptions = context.document.states
      .filter(item => item.parentId !== null)
      .map(item => ({ value: item.id, label: pathOf(context.document, item.id) }));

    const sourceOptions = stateOptions.filter(
      option =>
        option.value !== transition.targetId || option.value === transition.sourceId,
    );

    wrap.append(
      field(
        'Source',
        select(transition.sourceId, sourceOptions, value =>
          send({
            type: 'UPDATE_TRANSITION',
            payload: { transitionId: transition.id, patch: { sourceId: value } },
          }),
        ),
      ),
    );

    if (transition.kind === 'on') {
      wrap.append(
        field(
          'Événement',
          input(transition.event ?? '', value =>
            send({
              type: 'UPDATE_TRANSITION',
              payload: { transitionId: transition.id, patch: { event: value } },
            }),
          ),
        ),
      );
    }

    if (transition.kind === 'after') {
      wrap.append(
        field(
          'Delay',
          input(transition.delay ?? '', value =>
            send({
              type: 'UPDATE_TRANSITION',
              payload: { transitionId: transition.id, patch: { delay: value } },
            }),
          ),
        ),
      );
    }

    const targets = stateOptions.filter(
      option =>
        option.value !== transition.sourceId || option.value === transition.targetId,
    );
    const targetOptions = transition.targetId
      ? targets
      : [{ value: '', label: '— cible requise —', disabled: true }, ...targets];

    wrap.append(
      field(
        'Cible',
        select(transition.targetId ?? '', targetOptions, value => {
          if (!value) return;
          send({
            type: 'UPDATE_TRANSITION',
            payload: { transitionId: transition.id, patch: { targetId: value } },
          });
        }),
      ),
    );

    wrap.append(
      field(
        'Gardes (virgules)',
        input(
          transition.guards
            .map(guard =>
              typeof guard === 'string' ? guard : JSON.stringify(guard),
            )
            .join(', '),
          value =>
            send({
              type: 'UPDATE_TRANSITION',
              payload: {
                transitionId: transition.id,
                patch: { guards: splitList(value) },
              },
            }),
        ),
      ),
    );

    wrap.append(
      field(
        'Actions (virgules)',
        input(transition.actions.join(', '), value =>
          send({
            type: 'UPDATE_TRANSITION',
            payload: {
              transitionId: transition.id,
              patch: { actions: splitList(value) },
            },
          }),
        ),
      ),
    );

    const deleteButton = button(
      'Supprimer cette transition',
      'w-full rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20',
    );
    deleteButton.addEventListener('click', () =>
      send({
        type: 'DELETE_TRANSITIONS',
        payload: { transitionIds: [transition.id] },
      }),
    );
    wrap.append(deleteButton);
    return wrap;
  };

  const buildEventCreationPanel = (transition: GraphTransition) => {
    const wrap = el(
      'div',
      'rounded-xl border border-blue-500/40 bg-blue-500/5 p-3 ring-1 ring-blue-500/20',
    );
    wrap.append(sectionTitle('Nouvel événement'));

    const source = stateById(service.state.context.document, transition.sourceId);
    wrap.append(
      field(
        'Source',
        readonlyValue(
          source
            ? pathOf(service.state.context.document, source.id)
            : transition.sourceId,
        ),
      ),
    );

    wrap.append(
      el(
        'p',
        'mb-2 text-xs leading-relaxed text-slate-400',
        'Transition créée. Nommez l’événement qui la déclenche.',
      ),
    );

    const eventInput = el(
      'input',
      'w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-100 outline-none transition focus:border-blue-500',
    );
    eventInput.placeholder = 'SUBMIT';

    const actions = el('div', 'mt-2 flex justify-end gap-2');
    const cancel = button(
      'Annuler',
      'rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-400 transition hover:bg-slate-800 hover:text-slate-100',
    );
    const confirm = button(
      'Créer',
      'rounded-lg border border-blue-500/30 bg-blue-500/20 px-2.5 py-1.5 text-xs font-medium text-blue-200 transition hover:bg-blue-500/30',
    );

    const commit = () => {
      const value = eventInput.value.trim();
      if (!value) {
        eventInput.classList.add('border-rose-500');
        eventInput.focus();
        return;
      }
      send({
        type: 'UPDATE_TRANSITION',
        payload: { transitionId: transition.id, patch: { event: value } },
      });
    };

    const cancelDraft = () => {
      send({
        type: 'DELETE_TRANSITIONS',
        payload: { transitionIds: [transition.id] },
      });
    };

    confirm.addEventListener('click', commit);
    cancel.addEventListener('click', cancelDraft);
    eventInput.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commit();
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        cancelDraft();
      }
    });

    actions.append(cancel, confirm);
    wrap.append(
      eventInput,
      actions,
      el(
        'p',
        'mt-2 font-mono text-[10px] text-slate-500',
        'Entrée pour valider · Échap pour annuler',
      ),
    );

    requestAnimationFrame(() => {
      sidebar.scrollTop = 0;
      eventInput.focus();
      eventInput.select();
    });

    return wrap;
  };

  const buildSidebar = (context: EditorContext) => {
    sidebar.replaceChildren();

    const state = stateById(context.document, context.selection.stateIds[0]);
    const transition = context.document.transitions.find(
      item => item.id === context.selection.transitionIds[0],
    );

    if (transition?.event === 'EVENT_1') {
      sidebar.append(buildEventCreationPanel(transition));
    } else if (state) {
      sidebar.append(buildStateInspector(state));
    } else if (transition) {
      sidebar.append(buildTransitionInspector(transition));
    } else {
      sidebar.append(
        el(
          'div',
          'rounded-xl border border-dashed border-slate-800 p-4 text-center text-xs leading-relaxed text-slate-500',
          'Sélectionnez un état ou une transition. Double-cliquez un état composé pour entrer dedans.',
        ),
      );
    }

    const diagnostics = el('div');
    diagnostics.append(sectionTitle('Diagnostics'));
    if (context.diagnostics.length === 0) {
      diagnostics.append(
        el(
          'div',
          'rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 font-mono text-[11px] text-emerald-400',
          'Aucun diagnostic.',
        ),
      );
    } else {
      for (const diagnostic of context.diagnostics) {
        diagnostics.append(
          el(
            'div',
            diagnostic.severity === 'error'
              ? 'mb-1.5 rounded-lg border border-slate-800 border-l-2 border-l-rose-400 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-slate-400'
              : 'mb-1.5 rounded-lg border border-slate-800 border-l-2 border-l-amber-400 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-slate-400',
            `${diagnostic.code} — ${diagnostic.message}`,
          ),
        );
      }
    }
    sidebar.append(diagnostics);
    sidebar.append(simulationContainer);
  };

  const renderSimulation = () => {
    const snapshot = options.simulation.getSnapshot();
    simulationContainer.replaceChildren();
    simulationContainer.append(sectionTitle('Simulation'));

    const actions = el('div', 'mb-2 flex gap-2');
    const toggle = button(
      snapshot.running ? 'Stop' : 'Run',
      snapshot.running
        ? 'rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20'
        : 'rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 py-2 text-xs font-medium text-blue-300 transition hover:bg-blue-500/20',
    );
    toggle.addEventListener('click', () => {
      if (options.simulation.getSnapshot().running) {
        options.simulation.stop();
      } else {
        options.simulation.start(service.state.context.document);
      }
    });
    actions.append(toggle);
    simulationContainer.append(actions);

    if (snapshot.error) {
      simulationContainer.append(
        el(
          'div',
          'mb-2 rounded-lg border border-rose-500/20 bg-rose-500/10 px-2.5 py-2 font-mono text-[11px] text-rose-300',
          snapshot.error,
        ),
      );
    }

    if (snapshot.running) {
      simulationContainer.append(
        el(
          'div',
          'mb-2 font-mono text-[11px] leading-relaxed text-slate-400',
          `Actif : ${snapshot.activePaths.join(', ') || '/'}`,
        ),
      );

      const events = el('div', 'mb-2');
      for (const event of snapshot.possibleEvents) {
        const eventButton = button(
          event,
          'mr-1 mb-1 inline-flex rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-200 transition hover:border-blue-500',
        );
        eventButton.addEventListener('click', () => options.simulation.send(event));
        events.append(eventButton);
      }
      simulationContainer.append(events);

      const log = el(
        'div',
        'flex flex-col gap-1 font-mono text-[10px] text-slate-500',
      );
      for (const line of snapshot.log) log.append(el('div', undefined, line));
      simulationContainer.append(log);
    }
  };

  const render = (context: EditorContext) => {
    const focusKey = context.focusPath.join('>');
    if (focusKey !== lastFocusPath) {
      lastFocusPath = focusKey;
      buildBreadcrumb(context);
    }

    const documentChanged = context.revision !== lastRevision;
    const selectionChanged = !isSameSelection(context.selection, lastSelection);

    if (documentChanged || selectionChanged) {
      lastRevision = context.revision;
      lastSelection = context.selection;
      buildSidebar(context);
    }

    if (documentChanged) {
      contract = toContract(context.document, options.sourceContract);
      options.onChange?.(contract);
      status.textContent = `Saved · ${context.document.meta.name}`;

      if (options.simulation.getSnapshot().running) {
        options.simulation.start(context.document);
      }
    }
  };

  buildToolbar();
  buildBreadcrumb(service.state.context);
  buildSidebar(service.state.context);
  renderSimulation();

  const subscription = service.subscribe(state => render(state.context));
  const simulationSubscription = options.simulation.subscribe(() => {
    renderSimulation();
  });

  return {
    destroy() {
      subscription.unsubscribe();
      simulationSubscription.unsubscribe();
    },
    get contract() {
      return contract;
    },
  };
};
