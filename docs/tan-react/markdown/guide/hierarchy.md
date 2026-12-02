---
title: 'Hierarchy & nested states'
summary:
  'Compound states, inherited transitions, full paths, entry/exit order and the
  difference between config paths and hierarchy queries.'
group: concepts
order: 7
tags:
  - hierarchy
  - compound-states
---

## Why nest

Some behavior only exists while a larger condition holds. A character can only idle,
move, jump or attack **while alive**. A coffee machine can only grind, extract or
pour **while brewing**.

Nesting expresses that directly:

```ts
{
  initial: 'alive',
  states: {
    alive: {
      initial: 'idle',
      on: { HIT: /* inherited by every child */ },
      states: {
        idle: { on: { MOVE: '/alive/moving' } },
        moving: { on: { RETURN: '/alive/idle' } },
        jumping: {},
        attacking: {},
      },
    },
    dead: { on: { REVIVE: '/alive/idle' } },
  },
}
```

`alive` is a **compound state**. Its active child is always exactly one of `idle`,
`moving`, `jumping` or `attacking`. The machine's active path is `alive` plus that
child. Entering `alive` automatically enters its `initial` child.

## Inherited transitions

A transition declared on a parent is available to its children:

```ts
alive: {
  on: {
    HIT: [
      { guards: 'lethal', target: '/dead', actions: 'kill' },
      { target: '/alive/idle', actions: 'wound' },
    ],
  },
  states: { /* … */ },
}
```

Because `HIT` is declared on `alive`, it works from `idle`, `moving`, `jumping` and
`attacking`. One lethal hit targets `/dead`, which exits the whole `alive` subtree.
This is the [game character](/docs/machines/character) in one sentence: **being alive
is a parent state**.

A child can override the inherited transition by declaring the same event. The
child's declaration wins while the child is active.

## Full paths

Targets inside a compound machine use absolute paths:

```ts
target: '/alive/attacking';
target: '/brewing/extracting';
```

There is no implicit "current parent" for a target. Absolute paths make the
destination unambiguous even when the same child name exists under different parents.

## Entry and exit cascade

Entering a compound state enters the parent first, then its `initial` child,
recursing until a leaf is reached. Exiting a compound state exits the active
descendants first, then the parent.

Timers and activities follow the same lifetime. If `brewing/extracting` declares an
`after`, leaving `brewing` cancels it — even if the transition targets a state
outside the parent. This is why cancelling a brew mid-extraction does not leave a
ghost timer.

## Parent-level actions

A parent can react to an event by leaving the whole subtree:

```ts
brewing: {
  initial: 'grinding',
  on: {
    CANCEL: { target: '/ready', actions: ['discard', 'shakeCup'] },
  },
  states: {
    grinding: { after: { GRIND: '/brewing/extracting' } },
    extracting: { after: { EXTRACT: '/brewing/pouring' } },
    pouring: { after: { POUR: { target: '/ready', actions: 'finish' } } },
  },
}
```

`CANCEL` is not repeated on every child. It is a property of brewing. The
[coffee machine](/docs/machines/coffee) uses this to turn cancellation into one
declared exit instead of three duplicated ones.

## Two notations, two jobs

| Notation   | Example                 | Used for                                  |
| ---------- | ----------------------- | ----------------------------------------- |
| Slash path | `'/brewing/extracting'` | Transition `target` in the config         |
| Dot path   | `'brewing.extracting'`  | Hierarchy queries in components and tests |

The slash path names a destination node. The dot path asks whether the current active
configuration is inside a node.

```tsx
const hooks = useService(service);
const brewing = hooks.isInside('brewing.extracting');
```

`service.value` exposes the active configuration; `isInside` is the ergonomic query
for a component that only needs a yes/no answer.

## Hierarchy and context

All nested states share the machine's context. Nesting does not create a new context
scope. If a child needs data, it reads it from the same typed context; if it needs
private data for an actor, that is the separate `pContext` channel.

This shared context is a feature: a parent entry action can prepare data that every
child uses, and a parent transition can read the same data in a guard.

## When to nest

Nest when the children share a precondition or a transition:

- all `alive` children share `HIT`;
- all `brewing` children share `CANCEL` and `POWER`;
- all `transport` children share volume.

Do not nest just to group names. If the children have no shared behavior, sibling
states are simpler and produce flatter values.

## Where to go next

- [States](/docs/states) — the node shape.
- [Tags](/docs/tags) — labels that follow the active path.
- [Coffee machine](/docs/machines/coffee) — a compound brewing journey.
- [Game character](/docs/machines/character) — inherited `HIT` and a lethal exit.
