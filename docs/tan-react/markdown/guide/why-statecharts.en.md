---
title: 'Why statecharts'
summary:
  'Why loose booleans create impossible UIs, and how one-state-at-a-time modeling
  removes entire classes of bugs at design time.'
group: start
order: 2
tags:
  - concepts
  - statecharts
---

## The flag trap

Most interfaces start with a few innocent booleans:

```ts
let isLoading = false;
let hasError = false;
let isIdle = true;
let isAuthenticated = false;
```

Each flag is easy to write and easy to read in isolation. Together they describe a
much larger — and mostly illegal — world. Nothing prevents `isLoading && isIdle`, a
spinner rendered over an error banner, or a second request while the first is still
in flight. Every new flag multiplies the combinations, and every combination is a
place where the UI can disagree with itself.

The usual fix is more flags: `hasLoadedOnce`, `isRetrying`, `wasCancelled`. The state
space grows faster than the code. Reviewers cannot enumerate the combinations, so the
bugs are found by users in production.

## One state at a time

A finite state machine replaces the flags with a single fact:

> The system is in exactly **one state** at a time, and only declared **events** can
> move it to another state.

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-why" role="img" viewBox="0 0 700 230" style="display:block;width:100%;height:auto">
<title>One state at a time: idle, loading, success or error</title>
<style>
#diagram-why text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-why .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-why .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-why .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-why .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-why .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-why .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-why .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-why .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-why .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-why .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-why-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="40" y="80" width="100" height="48" rx="10"/><text class="state" x="90.0" y="104.0" text-anchor="middle" dominant-baseline="central">idle</text>
<rect class="box" x="250" y="80" width="120" height="48" rx="10"/><text class="state" x="310.0" y="104.0" text-anchor="middle" dominant-baseline="central">loading</text>
<rect class="box" x="530" y="50" width="120" height="44" rx="10"/><text class="state" x="590.0" y="72.0" text-anchor="middle" dominant-baseline="central">success</text>
<rect class="box" x="530" y="130" width="120" height="44" rx="10"/><text class="state" x="590.0" y="152.0" text-anchor="middle" dominant-baseline="central">error</text>
<path class="flow" d="M 140 104 H 246" marker-end="url(#diagram-why-arrow)"/>
<text class="event" x="193" y="90" text-anchor="middle" dominant-baseline="central">FETCH</text>
<path class="flow" d="M 370 104 H 450"/>
<path class="flow" d="M 450 72 V 152"/>
<path class="flow" d="M 450 72 H 526" marker-end="url(#diagram-why-arrow)"/>
<path class="flow" d="M 450 152 H 526" marker-end="url(#diagram-why-arrow)"/>
<text class="event" x="450" y="57" text-anchor="middle" dominant-baseline="central">SUCCESS / FAILURE</text>
<path class="flow" d="M 310 128 V 190 H 90 V 132" marker-end="url(#diagram-why-arrow)"/>
<text class="event" x="200" y="180" text-anchor="middle" dominant-baseline="central">CANCEL</text></svg>
</figure>

`idle && loading` is now impossible **by construction**. The legal situations are
written down once, and the runtime refuses every other situation. The question "what
is the UI doing?" has one answer, not a combination of booleans.

## A concrete example

Consider a download button. With flags, the rendering logic becomes a checklist:

```tsx
if (isLoading && !hasError && !isComplete) {
  return <Spinner />;
}
if (hasError && !isLoading) {
  return <RetryButton />;
}
if (isComplete && !isLoading) {
  return <OpenFileButton />;
}
// ...and what if two flags are true?
```

With a machine, the same button reads one value:

```tsx
const state = service.value; // 'idle' | 'downloading' | 'complete' | 'failed'
```

The impossible branches disappear. The button does not ask four questions; it asks
which state the machine is in.

## What a statechart adds

A plain finite state machine is already useful. A **statechart** extends it with the
features real software needs:

- **Hierarchy** — a state can contain child states, and children inherit transitions
  declared on the parent.
- **Guards** — a transition can be conditional, and earlier candidates win.
- **Extended state (context)** — typed data that rides along without becoming a
  state, updated only through `assign`.
- **Delayed transitions** — time can move the machine (`after`), and leaving the
  state cancels the timer.
- **Eventless transitions** — `always` repositions the machine immediately on entry.
- **Activities** — repeatable work bound to a state's lifetime.
- **Actors** — emitters the machine listens to, and child machines it talks to.

These are not add-ons bolted onto a boolean replacement. They are the reason a
statechart stays readable when the behavior is genuinely complex.

## What the model buys you

1. **Impossible states disappear.** A green and red light cannot both be active if
   `green` and `red` are sibling states.
2. **Behavior is inspectable.** The config is data. You can render it, diff it, test
   transitions directly, and ask "which events are legal here?" without running the
   UI.
3. **Types are derived, not repeated.** Event payloads, context fields, tags and
   state paths all come from one schema. Adding a state updates the compiler
   immediately.
4. **Tests are sequences, not timing guesses.** The same service that renders the
   page can be started, sent events and asserted deterministically.
5. **The UI becomes a projection.** A component reads the active state and sends
   events. It does not own the rules.

## When a machine is overkill

A statechart is not a replacement for every `useState`. If a value is genuinely a
single independent value with no rules — a text input, a volume slider, a color
picker — a plain state is simpler.

The model earns its keep when **the order of operations matters**:

- a checkout that cannot ship an empty cart;
- a door that cannot lock while it is open;
- an authentication flow with a retry budget;
- a media player whose transport and track metadata must not disagree;
- a countdown where time itself is part of the behavior.

If you can describe the feature as "these steps, in this order, with these
conditions", it is a good candidate.

## How this family implements it

The guide's [Core concepts](/docs/states) chapters map each idea to a token in the
library. The short version:

| Statechart idea | Token in `@bemedev/app*`                                    |
| --------------- | ----------------------------------------------------------- |
| State           | a node under `states`, with an optional `initial`           |
| Event           | a key under `on`, typed by `eventsMap`                      |
| Transition      | `{ target, guards, actions }` under `on`, `after`, `always` |
| Context         | a `context` schema plus `assign` actions                    |
| Guard           | a name in the config, a predicate in `options.guards`       |
| Action          | a name in the config, a function in `options.actions`       |
| Delayed move    | `after` plus a named delay in `options.delays`              |
| Runtime         | `interpret(machine)` returning a service                    |

The next chapters take each row apart. The [Machine walkthroughs](/docs/machines)
then show the whole table in motion, in twenty different domains.
