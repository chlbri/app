---
title: 'Coffee machine'
summary:
  'A recipe is a nested journey: grinding, extracting and pouring inside a parent
  state that owns cancellation.'
group: machines
order: 3
machine: coffee
tags:
  - nested-states
  - hierarchy
  - after
  - guards
---

## The idea

Brewing coffee is not one action. It is a small recipe with an order: grind, extract,
pour. The coffee machine models that order with a **compound state**:

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-coffee" role="img" viewBox="0 0 540 200" style="display:block;width:100%;height:auto">
<title>Coffee machine: brewing with grinding, extracting and pouring</title>
<style>
#diagram-coffee text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-coffee .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-coffee .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-coffee .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-coffee .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-coffee .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-coffee .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-coffee .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-coffee .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-coffee .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-coffee .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-coffee-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="190" y="20" width="160" height="48" rx="10"/><text class="state" x="270.0" y="44.0" text-anchor="middle" dominant-baseline="central">brewing</text>
<rect class="box" x="20" y="130" width="140" height="48" rx="10"/><text class="state" x="90.0" y="154.0" text-anchor="middle" dominant-baseline="central">grinding</text>
<rect class="box" x="200" y="130" width="140" height="48" rx="10"/><text class="state" x="270.0" y="154.0" text-anchor="middle" dominant-baseline="central">extracting</text>
<rect class="box" x="380" y="130" width="140" height="48" rx="10"/><text class="state" x="450.0" y="154.0" text-anchor="middle" dominant-baseline="central">pouring</text>
<path class="flow" d="M 270 68 V 95 H 90"/>
<path class="flow" d="M 270 95 H 450"/>
<path class="flow" d="M 90 95 V 126" marker-end="url(#diagram-coffee-arrow)"/>
<path class="flow" d="M 270 95 V 126" marker-end="url(#diagram-coffee-arrow)"/>
<path class="flow" d="M 450 95 V 126" marker-end="url(#diagram-coffee-arrow)"/></svg>
</figure>

The child states only exist while `brewing` is active. Cancelling the brew leaves the
parent, which exits all three and cancels whatever timer was pending. This is the
cleanest example of hierarchy in the gallery.

The cup has a second, smaller life: it can be full, retired from the tray, and
returned empty after a delay.

## The states

| State                | Meaning                                    |
| -------------------- | ------------------------------------------ |
| `off`                | Powered down.                              |
| `ready`              | Idle, tanks may have water and beans.      |
| `brewing` (compound) | A recipe is running.                       |
| `brewing.grinding`   | Grinding beans (1 s).                      |
| `brewing.extracting` | Passing water through the grounds (1.4 s). |
| `brewing.pouring`    | Filling the cup (0.9 s).                   |
| `drinking`           | The cup is away from the tray (3 s).       |
| `cleaning`           | Descaling cycle (2 s).                     |
| `maintenance`        | Out of water or beans; needs a restock.    |

## The events

| Event      | Meaning                                              |
| ---------- | ---------------------------------------------------- |
| `POWER`    | Toggle between `off` and `ready`, or abort to `off`. |
| `ESPRESSO` | Start an espresso recipe if the tanks allow it.      |
| `LATTE`    | Start a latte recipe if the tanks allow it.          |
| `CLEAN`    | Start the cleaning cycle.                            |
| `CANCEL`   | Abort the current brew or cleaning cycle.            |
| `RESTOCK`  | Refill water and beans.                              |
| `DRINK`    | Retire a full cup from the tray.                     |

## Flow: brewing an espresso

1. `ready` receives `ESPRESSO`. The `canBrew` guard checks `water >= 1` and
   `beans >= 1`.
2. The `espresso` action sets the recipe, fills the cup as `empty`, gives it a `dark`
   tone, and consumes one unit of water and beans.
3. The machine enters `brewing`, which automatically enters `grinding`.
4. `after GRIND` (1 s) targets `/brewing/extracting`; `after EXTRACT` (1.4 s) targets
   `/brewing/pouring`; `after POUR` (0.9 s) targets `/ready` and runs `finish`.
5. `finish` marks the cup `full`, increments the cup count, and writes a message
   based on the recipe tone.

A latte follows the same path with `recipe: 'latte'` and a light cup.

## Flow: cancelling mid-brew

1. `CANCEL` is declared on the **parent** `brewing`, not on each child. It targets
   `/ready` and runs `discard` then `shakeCup`.
2. Leaving `brewing` exits the active child (`grinding`, `extracting` or `pouring`)
   and cancels its pending timer.
3. The cup is emptied, the puck is discarded, and the shake counter increments so the
   page can animate the cup.

This is the payoff of hierarchy: one cancellation transition covers three phases.

## Flow: drinking and the cup's return

1. `ready` accepts `DRINK` only when the `cupFull` guard passes.
2. It enters `drinking` and runs `drink`, which sets the cup to `none`.
3. After 3 seconds (`RETURN`), the machine returns to `ready` and sets the cup to
   `empty`.
4. `POWER` during `drinking` also returns the cup and then powers off, so the cup is
   never left in limbo.

## Flow: out of stock and cleaning

- If `ESPRESSO` or `LATTE` fails `canBrew`, the fallback enters `maintenance` and
  writes a message. `RESTOCK` refills both tanks and returns to `ready`.
- `CLEAN` enters `cleaning`, waits 2 seconds (`WASH`), and returns to `ready` with a
  message. `CANCEL` is also accepted during cleaning.

## Statechart mechanisms

### Compound states as a journey

`brewing` has its own `initial: 'grinding'` and its own children. The parent is
active the whole time, so its `CANCEL` and `POWER` transitions remain available from
every child.

### Absolute targets

Child transitions use full paths: `/brewing/extracting`, `/brewing/pouring`. There is
no ambiguity about which parent owns the destination.

### Guards before resources are spent

`canBrew` runs before `espresso` or `latte` decrements the tanks. A failed guard
cannot consume water or beans. The maintenance fallback is a separate candidate, so
it runs only when the guard fails.

### Delays are phase lengths

Each brewing child owns one `after` delay. The delays read like a recipe: 1000 ms,
1400 ms, 900 ms. The page does not schedule anything; it renders the phase the
machine is in.

## Try it on the live page

- Brew an espresso and watch the three sub-phases.
- Cancel after the first phase: the machine returns to `ready` and the pending timer
  disappears.
- Drink the full cup, then watch it return empty after 3 seconds.
- Press `ESPRESSO` after enough brews to exhaust the tanks: the machine diverts to
  `maintenance`. Restock and try again.

## Read the code

- [Live page](/machines/coffee)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/coffee/-machine.ts)
- Related concepts: [Hierarchy & nested states](/docs/hierarchy),
  [Guards](/docs/guards), [`after`](/docs/time)
