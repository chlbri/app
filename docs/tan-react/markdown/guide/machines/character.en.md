---
title: 'Game character'
summary:
  'Being alive is a parent state: movement, jumping and attacking inherit a lethal
  HIT from their ancestor.'
group: machines
order: 12
machine: character
tags:
  - hierarchy
  - inherited-transitions
  - entry-actions
  - guards
---

## The idea

A game character is a perfect case for hierarchy. Idle, moving, jumping and attacking
are not four independent modes; they are four ways of being **alive**. A hit can land
in any of them, and a lethal hit should end the whole tree, not just the current
sub-state.

The machine models that directly:

<figure style="margin:1.5rem 0">
<svg xmlns="http://www.w3.org/2000/svg" id="diagram-char" role="img" viewBox="0 0 720 220" style="display:block;width:100%;height:auto">
<title>Character hierarchy: alive with four children, plus dead</title>
<style>
#diagram-char text { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
#diagram-char .box { fill: var(--color-mono-panel, #2e2f28); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-char .inner { fill: var(--color-mono-bg, #272822); stroke: var(--color-mono-line, #49483e); stroke-width: 1.6; }
#diagram-char .state { fill: var(--color-mono-fg, #f8f8f2); font-size: 15px; font-weight: 600; }
#diagram-char .small { fill: var(--color-mono-fg, #f8f8f2); font-size: 13px; font-weight: 600; }
#diagram-char .event { fill: var(--color-mono-orange-light, #ffb86c); font-size: 11px; font-weight: 600; letter-spacing: 0.06em; }
#diagram-char .flow { fill: none; stroke: var(--color-mono-comment, #a09c88); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
#diagram-char .arrow { fill: var(--color-mono-comment, #a09c88); }
#diagram-char .note { fill: var(--color-mono-comment, #a09c88); font-size: 12px; }
#diagram-char .code { fill: var(--color-mono-fg, #f8f8f2); font-size: 12.5px; }
#diagram-char .accent { fill: var(--color-mono-orange-light, #ffb86c); font-size: 12.5px; }
</style>
<defs>
<marker id="diagram-char-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
<path class="arrow" d="M0,0 L10,5 L0,10 Z"/>
</marker>
</defs>
<rect class="box" x="200" y="20" width="160" height="48" rx="10"/><text class="state" x="280.0" y="44.0" text-anchor="middle" dominant-baseline="central">alive</text>
<rect class="box" x="560" y="20" width="120" height="48" rx="10"/><text class="state" x="620.0" y="44.0" text-anchor="middle" dominant-baseline="central">dead</text>
<rect class="box" x="30" y="140" width="100" height="48" rx="10"/><text class="state" x="80.0" y="164.0" text-anchor="middle" dominant-baseline="central">idle</text>
<rect class="box" x="150" y="140" width="100" height="48" rx="10"/><text class="state" x="200.0" y="164.0" text-anchor="middle" dominant-baseline="central">moving</text>
<rect class="box" x="270" y="140" width="100" height="48" rx="10"/><text class="state" x="320.0" y="164.0" text-anchor="middle" dominant-baseline="central">jumping</text>
<rect class="box" x="400" y="140" width="100" height="48" rx="10"/><text class="state" x="450.0" y="164.0" text-anchor="middle" dominant-baseline="central">attacking</text>
<path class="flow" d="M 280 68 V 100 H 80"/>
<path class="flow" d="M 280 100 H 450"/>
<path class="flow" d="M 80 100 V 136" marker-end="url(#diagram-char-arrow)"/>
<path class="flow" d="M 200 100 V 136" marker-end="url(#diagram-char-arrow)"/>
<path class="flow" d="M 320 100 V 136" marker-end="url(#diagram-char-arrow)"/>
<path class="flow" d="M 450 100 V 136" marker-end="url(#diagram-char-arrow)"/></svg>
</figure>

`HIT` is declared once on `alive`, and every child inherits it.

## The states

| State             | Meaning                         |
| ----------------- | ------------------------------- |
| `alive.idle`      | Standing still.                 |
| `alive.moving`    | Walking or running.             |
| `alive.jumping`   | Airborne.                       |
| `alive.attacking` | Committed to a strike (900 ms). |
| `dead`            | The character is down.          |

## The events

| Event    | Meaning                                      |
| -------- | -------------------------------------------- |
| `MOVE`   | Start moving.                                |
| `RETURN` | Stop moving and return to idle.              |
| `JUMP`   | Leave the ground.                            |
| `LAND`   | Return to idle from a jump.                  |
| `ATTACK` | Strike if stamina is at least 20.            |
| `HIT`    | Take damage; lethal if HP is at or below 20. |
| `HEAL`   | Restore 30 HP and return to idle.            |
| `REFILL` | Restore 30 stamina without changing state.   |
| `REVIVE` | Return from death at 60 HP and stamina.      |

## Flow: movement

1. `alive.idle` receives `MOVE` and enters `alive.moving`.
2. `RETURN` from `moving` enters `alive.idle`.
3. `JUMP` from `idle` or `moving` enters `alive.jumping`.
4. `LAND` from `jumping` enters `alive.idle` and writes a landing message.

Every target is a full path. The child states do not rely on an implicit current
parent.

## Flow: attacking

`ATTACK` is declared by `idle`, `moving` and `jumping`, always with the same guard:

```ts
ATTACK: { guards: 'canAttack', target: '/alive/attacking' },
```

1. `canAttack` requires `stamina >= 20`.
2. Entering `alive.attacking` runs the entry action `spendStamina`, which
   subtracts 20.
3. The state arms `RECOVER` (900 ms).
4. When the timer fires, `strike` adds 25 XP and returns to `alive.idle`.

The stamina cost is an entry action, not a transition action, because it is a
property of **being in** the attacking state. The guard reads the stamina before the
cost is paid, so the transition is refused when the character cannot afford it.

## Flow: the inherited hit

`HIT` is declared on `alive`, so it is available from every child:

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

- If `hp <= 20`, `lethal` passes and the machine targets `/dead`. That exits the
  entire `alive` subtree, cancels the attack timer, and runs `kill` (HP set to 0).
- Otherwise the fallback targets `/alive/idle` and runs `wound`, subtracting 20 HP.

One transition covers four sub-states. Without hierarchy, it would have to be
repeated on each child, and a new child would silently lack it.

## Flow: recovery and revival

- `HEAL` is declared on `alive`; it returns to `idle` and restores 30 HP, capped
  at 100.
- `REFILL` is declared on `alive` with no target; it only adds stamina, so the
  character stays in the current sub-state.
- `REVIVE` is declared only by `dead`; it enters `alive.idle` and restores 60 HP and
  stamina.

The revive transition is the only way back into the tree. `dead` has no inherited
`HIT`, because it is not a child of `alive`; it is a sibling.

## Statechart mechanisms

### An inherited transition

The parent-level `HIT` is available in all four children. This is the clearest
practical use of compound states: a shared hazard that can interrupt any activity.

### Entry actions for costs

`spendStamina` is an entry action on `attacking`. Any transition that enters the
state pays the cost, and a transition that leaves before the timer simply cancels the
recovery. The page does not have to remember to subtract stamina before sending
`ATTACK`.

### Nested targets

Targets such as `/alive/attacking` and `/alive/idle` are absolute. They make it
impossible to accidentally refer to a `dead.idle` or a root-level `idle`.

### Guards for survival

`canAttack` and `lethal` are pure predicates over context. The machine cannot attack
without stamina and cannot survive a lethal hit, regardless of what the UI displays.

## Try it on the live page

- Move, jump and attack; each child state has its own visual.
- Attack until stamina is low: `ATTACK` becomes unavailable when the guard fails.
- Take hits until HP is at or below 20, then take one more: the parent `HIT` sends
  the whole tree to `dead`.
- Heal and refill to continue; revive from death to restart the fight.

## Read the code

- [Live page](/machines/character)
- [Machine source](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/character/character.fsm.ts)
- Related concepts: [Hierarchy & nested states](/docs/hierarchy),
  [Actions](/docs/actions), [Guards](/docs/guards)
