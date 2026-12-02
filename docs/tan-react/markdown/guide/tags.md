---
title: 'Tags'
summary:
  'Labels that describe the active state, how they reach callbacks, and how to use
  them without turning them into hidden state.'
group: concepts
order: 8
tags:
  - tags
  - metadata
---

## Labels, not states

A tag is a string attached to a state node. While the state is active, its tags are
part of the active configuration.

```ts
loading: {
  tags: ['busy', 'network'],
  after: { TIMEOUT: '/error' },
},
success: {
  tags: ['done'],
},
```

Tags answer a different question than `value`:

- `value === 'loading'` asks **exactly which state** is active.
- `tags.includes('busy')` asks **what kind of state** is active.

A component that needs to show a spinner for every busy phase can ask the second
question without enumerating `loading`, `processing`, `pouring` and `spinning`.

## Where tags are useful

### UI projection

Tags are a stable vocabulary for styling and layout:

```tsx
const busy = hooks.state({ selector: snapshot => snapshot.tags.includes('busy') });
```

The page does not need to know every state name that is busy. Add the tag to a new
state, and the spinner follows.

### Cross-cutting behavior

Actions and guards receive the active tags in their callbacks. This makes tags useful
for logging, analytics, or a generic "is this a maintenance state?" check:

```ts
actions: {
  announce: ({ tags }) => {
    if (tags.includes('maintenance')) console.info('Service mode');
  },
},
```

### Documentation

Tags describe the role of a state in a domain language: `stop` and `go` for a traffic
light, `door` for washing-machine states that allow door interaction, `counting` for
pomodoro phases that consume time.

## Tags are not state

Tags do not create separate machine configurations. Two states can share a tag and
remain distinct; a single state can carry several tags.

This means tags are a **projection aid**, not a second state system. If a tag starts
to decide transitions, it should probably be a state or a context guard instead. Use
tags for presentation, logging and coarse queries; use states and guards for
behavioral decisions.

## Tags and hierarchy

Tags declared on a parent are part of the active configuration while the parent is
active, just like its transitions. The [game character](/docs/machines/character)
tags `alive` and `dead`; the [coffee machine](/docs/machines/coffee) tags `busy` and
`maintenance` at the level where those roles make sense.

This lets a component ask:

```tsx
const inMaintenance = hooks.state({
  selector: snapshot =>
    snapshot.tags.includes('maintenance') || snapshot.tags.includes('failed'),
});
```

without listing the exact maintenance states.

## A note on naming

Tags are strings, so the same name can mean different things in different machines.
Keep a small vocabulary per machine and document it in its walkthrough. The gallery
uses tags consistently:

| Tag           | Meaning in the gallery                      |
| ------------- | ------------------------------------------- |
| `busy`        | A phase with a timer or an external outcome |
| `done`        | A successful terminal state                 |
| `failed`      | A rejected or error state                   |
| `maintenance` | A state that requires an operator action    |
| `timed`       | A state that owns an `after` transition     |
| `secure`      | A state in a security-sensitive flow        |

## Where to go next

- [States](/docs/states) — the node that owns tags.
- [React bindings](/docs/react) — selectors over `snapshot.tags`.
- [Traffic light](/docs/machines/traffic-light) — `stop` and `go` tags.
- [Pomodoro](/docs/machines/pomodoro) — `focus`, `break` and `counting` tags.
