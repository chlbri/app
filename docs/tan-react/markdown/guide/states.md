---
title: 'States'
summary:
  'The anatomy of a state node, active paths, state values, and the rule that
  separates states from context.'
group: concepts
order: 1
tags:
  - states
  - configuration
---

## A node, not a variable

A state is a named node in a tree. The machine is always inside **exactly one path**
through that tree. That path is the complete answer to "what is happening right now?"

```ts
{
  initial: 'idle',
  states: {
    idle: {
      tags: ['ready'],
      on: { FETCH: { target: '/loading', actions: 'begin' } },
    },
    loading: {
      tags: ['busy'],
      after: { TIMEOUT: { target: '/error' } },
    },
    success: { tags: ['done'] },
    error: { tags: ['failed'] },
  },
}
```

The root config declares `initial: 'idle'`. When the service starts, it enters
`idle`. It stays there until a transition targets another **declared** state.
`success` cannot be reached by setting a property; it is reached by a transition.

## What a state node can declare

| Key          | Purpose                                                              |
| ------------ | -------------------------------------------------------------------- |
| `initial`    | The child entered automatically when this state is a compound state. |
| `states`     | Child states. Their presence makes the node compound.                |
| `on`         | Event-driven transitions available while this state is active.       |
| `after`      | Delayed transitions, armed on entry and cancelled on exit.           |
| `always`     | Eventless transitions, evaluated on entry before any event.          |
| `entry`      | Actions that run when the state is entered.                          |
| `exit`       | Actions that run when the state is exited.                           |
| `tags`       | Labels carried by the active state, used by UI and callbacks.        |
| `activities` | Repeatable work bound to the state's lifetime.                       |

Only `states` and `initial` describe structure. The rest describe behavior attached
to that structure.

## One active path

In a flat machine, the active state is one name: `idle`, `loading`, `success`. In a
compound machine, the active configuration is the path from the root to a leaf:

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-states" role="img" viewBox="0 0 620 200" style="display:block;width:100%;height:auto">
<title>Compound state active path: alive and attacking</title>
<style>
#diagram-states text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-states .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-states .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-states .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-states .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-states .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-states .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-states .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-states .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-states .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-states .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-states-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="40" y="20" width="300" height="160" rx="16"/>
<text class="state" x="60" y="48" text-anchor="start" dominant-baseline="central">alive</text>
<rect class="inner" x="80" y="90" width="220" height="48" rx="10"/><text class="state" x="190.0" y="114.0" text-anchor="middle" dominant-baseline="central">attacking</text>
<path class="flow" d="M 340 44 H 362"/>
<path class="flow" d="M 300 114 H 362"/>
<text class="note" x="370" y="44" text-anchor="start" dominant-baseline="central">parent is active</text>
<text class="note" x="370" y="114" text-anchor="start" dominant-baseline="central">child is active</text></svg>
</figure>

Both `alive` and `alive.attacking` are true at the same time. The parent's
transitions remain available to the child unless the child declares the same event
first. This is covered in depth in [Hierarchy & nested states](/docs/hierarchy).

## State values and paths

The runtime exposes the active value through `service.value`. Atomic states read as
their name; compound states read as a structured value.

Two notations appear in the API, and they are not interchangeable:

- **Configuration targets** use slash paths: `'/loading'`, `'/brewing/extracting'`.
- **Hierarchy queries** use dot paths: `hooks.isInside('alive.attacking')`.

The config targets a node. The query asks whether the current active path contains
that node. Keeping the two notations separate avoids a whole class of mistakes.

## Final states

A terminal state is a normal node. By convention the family names it `final`, but the
runtime does not require the name. A final state can carry tags, and it can carry
transitions — a `RESET` back to the initial state is a common pattern in the gallery:

```ts
done: {
  tags: ['done'],
  on: { RESET: { target: '/idle', actions: 'reset' } },
}
```

"Final" means "the flow has reached its intended end", not "the machine is dead". The
service remains readable and can still be sent events.

## States versus context

This is the most important modeling decision in the library:

> If a value changes **which transitions are legal**, it is a state. If it is payload
> that rides along, it is context.

A traffic light's current phase is a state: it determines which transitions are
legal. The number of switches it has performed is context: no transition depends on
it. A wizard's current step is a state; the email typed into it is context.

Modeling too much as context produces flags that guards must untangle. Modeling too
much as states produces an explosion of near-identical nodes. Use the rule above.

## Internal updates

A transition with no `target` updates context without leaving the state:

```ts
idle: {
  on: {
    INSERT: { target: '/credited', actions: 'credit' },
  },
},
credited: {
  on: {
    INSERT: { actions: 'credit' }, // stay in credited, add more money
  },
},
```

The second `INSERT` is an **internal transition**: it runs the action and stays in
`credited`. This distinction matters for timers and `always`, and is covered in
[Time: `after` and `always`](/docs/time).

## A state is not a boolean

The temptation is to keep a boolean next to the machine:

```ts
// Don't do this.
const [isLoading, setIsLoading] = useState(false);
service.subscribe(state => setIsLoading(state.value === 'loading'));
```

Now there are two sources of truth, and they can disagree during a render. Select the
state instead:

```tsx
const hooks = useService(service);
const value = hooks.state({ selector: state => state.value });
const isLoading = value === 'loading';
```

The derived boolean is fine — it is computed from the machine on every render. The
stored copy is not.

## Where to go next

- [Events & transitions](/docs/transitions) — how the active state moves.
- [Hierarchy & nested states](/docs/hierarchy) — compound nodes in depth.
- [Tags](/docs/tags) — the metadata attached to states.
- [Coffee machine](/docs/machines/coffee) — a compound state with an ordered journey.
