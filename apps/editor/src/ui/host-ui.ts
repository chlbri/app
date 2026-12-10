import type { Contract } from '@bemedev/app-contract';

import type { CanvasView, EditorService } from '../canvas/CanvasView';
import { createChildState } from '../core/factory';
import { childrenOf, pathOf, stateById } from '../core/paths';
import { toMachineConfig } from '../core/toConfig';
import { toContract } from '../core/toContract';
import type {
  EditorContext,
  GraphState,
  GraphTransition,
  Selection,
} from '../core/types';

type HostOptions = {
  sourceContract: Contract;
  onChange?: (contract: ReturnType<typeof toContract>) => void;
};

const PLAY_ICON =
  '<svg viewBox="0 0 24 24" fill="currentColor" class="size-4" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.14-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z"/></svg>';

const STOP_ICON =
  '<svg viewBox="0 0 24 24" fill="currentColor" class="size-4" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>';

const CHEVRON_DOWN_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-3.5" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

const TRASH_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="size-3.5" aria-hidden="true"><path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/></svg>';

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
  let runButton: HTMLButtonElement | undefined;
  let exportMenuCleanup: (() => void) | undefined;
  let lastLog: string[] = [];
  let lastSimulationSignature = '';

  const countNewLogEntries = (previous: string[], next: string[]) => {
    // Entries are prepended and the log is truncated from the tail, so the
    // shared part is a prefix of the previous log, offset by the new entries.
    for (let added = 0; added <= next.length; added += 1) {
      const shared = next.slice(added);
      if (shared.length > previous.length) continue;

      let same = true;
      for (let index = 0; index < shared.length; index += 1) {
        if (shared[index] !== previous[index]) {
          same = false;
          break;
        }
      }
      if (same) return added;
    }
    return next.length;
  };

  const send = (event: any) => service.send(event);
  const simulationContainer = el('div', 'flex min-h-0 flex-1 flex-col');
  const eventsOverlay = el(
    'div',
    'absolute top-full left-1/2 z-40 mt-[7px] hidden max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-col items-center gap-1.5 rounded-2xl border border-slate-700/70 bg-gray-900/90 p-3 shadow-2xl backdrop-blur-xl',
  );
  eventsOverlay.setAttribute('role', 'group');
  eventsOverlay.setAttribute('aria-label', 'Événements disponibles');

  const addState = () => {
    const context = service.state.context;
    const focus = stateById(context.document, context.focusId);
    const parent =
      focus && focus.kind !== 'atomic'
        ? focus
        : stateById(context.document, focus?.parentId ?? 'root');

    if (!parent) return;
    const state = createChildState(context.document, parent.id, 'atomic');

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

  const configJson = () =>
    JSON.stringify(toMachineConfig(service.state.context.document), null, 2);

  const flashStatus = (message: string) => {
    status.textContent = message;
    window.setTimeout(() => {
      status.textContent = `Saved · ${service.state.context.document.meta.name}`;
    }, 1800);
  };

  const downloadConfig = () => {
    const blob = new Blob([configJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${service.state.context.document.meta.name}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const copyConfig = async () => {
    const text = configJson();

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(text);
      flashStatus('JSON copié dans le presse-papiers');
    } catch {
      const area = el('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      document.execCommand('copy');
      area.remove();
      flashStatus('JSON copié dans le presse-papiers');
    }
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

  const updateRunButton = (simulating: boolean) => {
    if (!runButton) return;
    const label = simulating ? 'STOP' : 'RUN';
    runButton.innerHTML = `<span>${label}</span>${simulating ? STOP_ICON : PLAY_ICON}`;
    runButton.title = simulating ? 'Arrêter la simulation' : 'Lancer la simulation';
    runButton.setAttribute('aria-label', runButton.title);
    runButton.className = `flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition ${
      simulating
        ? 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
        : 'bg-blue-500/15 text-blue-300 hover:bg-blue-500/25'
    }`;
  };

  const buildToolbar = () => {
    toolbar.replaceChildren();
    exportMenuCleanup?.();
    exportMenuCleanup = undefined;

    runButton = toolbarButton(
      '',
      () => {
        const simulating = service.state.value === 'simulation';
        send(
          simulating ? { type: 'STOP_SIMULATION' } : { type: 'START_SIMULATION' },
        );
      },
      'flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition',
    );
    updateRunButton(service.state.value === 'simulation');

    const exportGroup = el(
      'div',
      'relative flex items-stretch rounded-xl border border-slate-800 bg-slate-950/60',
    );
    const mainExport = button(
      'Export',
      'flex items-center gap-1.5 rounded-l-xl px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-slate-100',
    );
    mainExport.title = 'Copier le JSON dans le presse-papiers';

    const chevron = button(
      '',
      'grid place-items-center rounded-r-xl border-l border-slate-800 px-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100',
    );
    chevron.innerHTML = CHEVRON_DOWN_ICON;
    chevron.title = "Options d'export";
    chevron.setAttribute('aria-haspopup', 'menu');
    chevron.setAttribute('aria-expanded', 'false');

    const menu = el(
      'div',
      'absolute top-full right-0 z-50 mt-2 hidden w-48 flex-col rounded-xl border border-slate-800 bg-slate-900 p-1 shadow-2xl',
    );
    menu.setAttribute('role', 'menu');

    const closeMenu = () => {
      menu.classList.add('hidden');
      menu.classList.remove('flex');
      chevron.setAttribute('aria-expanded', 'false');
    };

    const openMenu = () => {
      menu.classList.remove('hidden');
      menu.classList.add('flex');
      chevron.setAttribute('aria-expanded', 'true');
    };

    mainExport.addEventListener('click', () => {
      closeMenu();
      void copyConfig();
    });

    const menuItem = (label: string, onClick: () => void) => {
      const node = button(
        label,
        'flex w-full items-center rounded-lg px-2.5 py-2 text-left text-xs text-slate-300 transition hover:bg-slate-800 hover:text-slate-100',
      );
      node.setAttribute('role', 'menuitem');
      node.addEventListener('click', () => {
        closeMenu();
        onClick();
      });
      return node;
    };

    menu.append(
      menuItem('Copier le JSON', copyConfig),
      menuItem('Télécharger le JSON', downloadConfig),
    );

    chevron.addEventListener('click', event => {
      event.stopPropagation();
      if (menu.classList.contains('hidden')) openMenu();
      else closeMenu();
    });

    const onOutside = (event: PointerEvent) => {
      if (!exportGroup.contains(event.target as Node)) closeMenu();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu();
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onKey);
    exportMenuCleanup = () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onKey);
    };

    exportGroup.append(mainExport, chevron, menu);

    toolbar.append(
      runButton,
      el('span', 'mx-1 h-5 w-px bg-slate-800'),
      toolbarButton('+ État', addState),
      toolbarButton('Suppr.', deleteSelection),
      toolbarButton('Fit', () => canvasView.fitView()),
      el('span', 'mx-1 h-5 w-px bg-slate-800'),
      toolbarButton('↶', () => send({ type: 'UNDO' })),
      toolbarButton('↷', () => send({ type: 'REDO' })),
      el('span', 'mx-1 h-5 w-px bg-slate-800'),
      exportGroup,
      eventsOverlay,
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

  const iconButton = (
    label: string,
    svg: string,
    onClick: () => void,
    className: string,
  ) => {
    const node = button('', className);
    node.innerHTML = svg;
    node.title = label;
    node.setAttribute('aria-label', label);
    node.addEventListener('click', onClick);
    return node;
  };

  const deleteIconButton = (label: string, onClick: () => void) =>
    iconButton(
      label,
      TRASH_ICON,
      onClick,
      'grid size-6 shrink-0 place-items-center rounded-md border border-rose-500/25 bg-rose-500/10 text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20',
    );

  const sectionHeader = (text: string, action?: HTMLButtonElement) => {
    const header = el('div', 'mb-2 flex items-center justify-between gap-2');
    header.append(
      el(
        'h2',
        'font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500',
        text,
      ),
    );
    if (action) header.append(action);
    return header;
  };

  const buildStateInspector = (state: GraphState) => {
    const children = childrenOf(service.state.context.document, state.id);
    // The focused container is currently being viewed; its children are on
    // screen, so it cannot be deleted from this view.
    const isFocusedContainer = service.state.context.focusId === state.id;
    const wrap = el('div');
    wrap.append(
      sectionHeader(
        'État',
        isFocusedContainer
          ? undefined
          : deleteIconButton('Supprimer cet état', () =>
              send({ type: 'DELETE_STATES', payload: { stateIds: [state.id] } }),
            ),
      ),
    );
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

    if (children.length > 0) {
      wrap.append(
        field(
          'Type',
          select(
            state.kind === 'parallel' ? 'parallel' : 'compound',
            [
              { value: 'compound', label: 'Composé' },
              { value: 'parallel', label: 'Parallèle' },
            ],
            value => {
              if (value === state.kind) return;

              if (value === 'parallel') {
                send({
                  type: 'UPDATE_STATE',
                  payload: {
                    stateId: state.id,
                    patch: { kind: 'parallel', initialChildId: undefined },
                  },
                });
                return;
              }

              send({
                type: 'UPDATE_STATE',
                payload: {
                  stateId: state.id,
                  patch: {
                    kind: 'compound',
                    initialChildId: state.initialChildId ?? children[0]?.id,
                  },
                },
              });
            },
          ),
        ),
      );
    }

    if (state.kind === 'compound' && children.length > 0) {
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

    return wrap;
  };

  const buildTransitionInspector = (transition: GraphTransition) => {
    const context = service.state.context;
    const wrap = el('div');
    wrap.append(
      sectionHeader(
        'Transition',
        deleteIconButton('Supprimer cette transition', () =>
          send({
            type: 'DELETE_TRANSITIONS',
            payload: { transitionIds: [transition.id] },
          }),
        ),
      ),
    );

    const stateOptions = context.document.states
      .filter(item => item.parentId !== undefined)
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

    return wrap;
  };

  const buildEventCreationPanel = (transition: GraphTransition) => {
    const wrap = el(
      'div',
      'rounded-xl border border-blue-500/40 bg-blue-500/5 p-3 ring-1 ring-blue-500/20',
    );
    wrap.append(
      sectionHeader(
        'Nouvel événement',
        deleteIconButton('Supprimer cette transition', () => cancelDraft()),
      ),
    );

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

  const renderEventsOverlay = (
    snapshot: EditorContext['simulation'],
    simulating: boolean,
  ) => {
    eventsOverlay.replaceChildren();

    const running = simulating && snapshot.running;
    const possible = running ? [...new Set(snapshot.possibleEvents)] : [];
    const possibleSet = new Set(possible);
    const declared: string[] = [];

    for (const transition of service.state.context.document.transitions) {
      if (transition.kind !== 'on') continue;
      const event = transition.event?.trim();
      if (event && !possibleSet.has(event) && !declared.includes(event)) {
        declared.push(event);
      }
    }

    // Possible events come first; all other machine events stay visible but
    // disabled until they become possible.
    const events = [...possible, ...declared];

    if (!running || events.length === 0) {
      eventsOverlay.classList.add('hidden');
      eventsOverlay.classList.remove('flex');
      return;
    }

    eventsOverlay.classList.remove('hidden');
    eventsOverlay.classList.add('flex');

    // At most four event buttons per row, each row centered.
    for (let start = 0; start < events.length; start += 4) {
      const row = el('div', 'flex max-w-full items-center justify-center gap-1');

      events.slice(start, start + 4).forEach(event => {
        const isPossible = possibleSet.has(event);
        const eventButton = button(
          event,
          isPossible
            ? 'max-w-[180px] truncate rounded-full border border-slate-600/70 bg-slate-700/70 px-3 py-1.5 font-mono text-[11px] font-medium text-slate-100 transition hover:border-blue-400/70 hover:bg-slate-700 hover:text-white'
            : 'max-w-[180px] cursor-not-allowed truncate rounded-full border border-slate-700/60 bg-slate-800/50 px-3 py-1.5 font-mono text-[11px] font-medium text-slate-500 opacity-60',
        );
        eventButton.disabled = !isPossible;
        eventButton.title = isPossible
          ? `Envoyer ${event}`
          : `${event} — indisponible`;
        if (isPossible) {
          eventButton.addEventListener('click', () =>
            send({ type: 'SIMULATION_SEND', payload: { event } }),
          );
        }
        row.append(eventButton);
      });

      eventsOverlay.append(row);
    }
  };

  const renderSimulation = (context: EditorContext) => {
    const snapshot = context.simulation;
    const simulating = service.state.value === 'simulation';
    updateRunButton(simulating);

    // The simulation notifies twice per event (the send result and a
    // microtask `SIMULATION_SYNC`), both before the browser paints. Rebuilding
    // on the second render would strip the animation classes before they run.
    const signature = JSON.stringify([
      simulating,
      snapshot.running,
      snapshot.error ?? '',
      snapshot.activePaths,
      snapshot.possibleEvents,
      snapshot.log,
    ]);
    if (signature === lastSimulationSignature) return;
    lastSimulationSignature = signature;

    renderEventsOverlay(snapshot, simulating);
    simulationContainer.replaceChildren();
    simulationContainer.append(sectionTitle('Simulation'));

    if (!simulating) {
      simulationContainer.append(
        el(
          'p',
          'text-xs leading-relaxed text-slate-500',
          'Lancez la simulation avec le bouton ▶ de la barre d’outils.',
        ),
      );
    }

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

      const log = el(
        'div',
        'flex min-h-0 flex-col gap-1 overflow-y-auto overscroll-contain rounded-xl border border-slate-800 bg-slate-900/80 p-2.5 font-mono text-[10px] text-slate-400',
      );

      // New entries slide in from the left while the previous ones settle
      // downward into their new position at the bottom of the list.
      const newCount = countNewLogEntries(lastLog, snapshot.log);
      lastLog = [...snapshot.log];

      snapshot.log.forEach((line, index) => {
        const entry = el('div', 'flex items-baseline gap-1.5');
        entry.append(
          el(
            'span',
            'w-5 shrink-0 text-right tabular-nums text-slate-600',
            `${index + 1}.`,
          ),
          el('span', 'min-w-0 break-words', line),
        );
        if (index < newCount) {
          entry.classList.add('animate-event-enter-left');
          entry.style.animationDelay = `${index * 90}ms`;
        } else if (newCount > 0) {
          entry.classList.add('animate-event-shift-down');
          entry.style.animationDelay = `${Math.min(index - newCount, 12) * 25}ms`;
        }
        log.append(entry);
      });

      simulationContainer.append(log);
    } else {
      lastLog = [];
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
    }

    renderSimulation(context);
  };

  buildToolbar();
  buildBreadcrumb(service.state.context);
  buildSidebar(service.state.context);
  renderSimulation(service.state.context);

  const subscription = service.subscribe(state => render(state.context));

  return {
    destroy() {
      subscription.unsubscribe();
      exportMenuCleanup?.();
    },
    get contract() {
      return contract;
    },
  };
};
