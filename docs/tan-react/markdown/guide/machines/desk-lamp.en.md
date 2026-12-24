---
title: 'Desk lamp'
summary:
  'One switch, five brightness states: the cycle is the transition map, and
  brightness is never a separate flag.'
group: machines
order: 19
machine: desk-lamp
tags:
  - cycle
  - tags
  - states
---

## The idea

A desk lamp with a multi-position switch is the smallest possible state cycle:

```text
off → low → medium → high → max → off
```

The brightness is not a number the page sets. It **is** the state. A single `TOGGLE`
event advances the cycle, and `OFF` is a direct escape from every lit position.

## The states

| State    | Meaning             | What can happen next               |
| -------- | ------------------- | ---------------------------------- |
| `off`    | Dark.               | `TOGGLE` → `low`                   |
| `low`    | Lowest brightness.  | `TOGGLE` → `medium`; `OFF` → `off` |
| `medium` | Medium brightness.  | `TOGGLE` → `high`; `OFF` → `off`   |
| `high`   | High brightness.    | `TOGGLE` → `max`; `OFF` → `off`    |
| `max`    | Maximum brightness. | `TOGGLE` → `off`; `OFF` → `off`    |

## The events

| Event    | Meaning                                  |
| -------- | ---------------------------------------- |
| `TOGGLE` | Advance the switch to the next position. |
| `OFF`    | Turn the lamp off from any lit position. |

## Flow: the cycle

1. `off` receives `TOGGLE` and enters `low`; `toLow` sets `level: 1`, increments
   `switches`, and writes a message.
2. Each subsequent `TOGGLE` enters the next state with its own action.
3. `max` receives `TOGGLE` and returns to `off`, closing the cycle.

The cycle is the transition map. There is no index variable deciding which state
comes next; the target is written on each transition.

## Flow: direct off

Every lit state declares `OFF` → `off`. The `toOff` action sets `level: 0`,
increments `switches`, and writes a message. This is a shortcut, not a separate mode:
the state after `OFF` is the same `off` state reached by toggling from `max`.

## Statechart mechanisms

### A cycle of states

Five atomic states, one event, and a circular target map. This is the purest example
of "the state is the value" in the gallery.

### Context as a mirror

`level` and `switches` are context. They mirror the state for display and count the
total switches, but they are not consulted by any guard. The machine would behave
identically if they were removed. That is a useful distinction: context can be a
projection aid without becoming a second source of truth.

### Tags for rendering

`dark`, `lit` and `bright` describe the illumination level. A component can dim or
glow the lamp by tag, without matching every state name.

## Try it on the live page

- Press `TOGGLE` five times and watch the cycle return to off.
- Press `OFF` from `medium` and confirm it is a direct jump, not a step-by-step fade.
- Watch `switches` count every transition, including the direct off.

## Read the code

- [Live page](/machines/desk-lamp)
- [Machine source](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/desk-lamp/desk-lamp.fsm.ts)
- Related concepts: [States](/docs/states), [Tags](/docs/tags),
  [Events & transitions](/docs/transitions)
