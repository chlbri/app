---
title: 'Thermostat'
summary:
  'Request and reality are separate values: a target in context, explicit
  heating/cooling states, and a delayed settle.'
group: machines
order: 6
machine: thermostat
tags:
  - context
  - guards
  - entry-actions
  - after
---

## The idea

A thermostat has two temperatures that are easy to confuse:

- **`target`** — what the visitor asked for;
- **`current`** — what the room is actually at.

Keeping them separate is the whole design. The machine compares them only when a
request arrives or when a delayed settle completes. Heating and cooling are explicit
states, not a `mode` string that every transition has to interpret.

## The states

| State     | Meaning                                 | What can happen next                               |
| --------- | --------------------------------------- | -------------------------------------------------- |
| `off`     | Powered down.                           | `POWER` → `idle`                                   |
| `idle`    | Powered, comfortable, not conditioning. | `HEAT`; `COOL`; `WARMER`; `COOLER`; `FAN`; `POWER` |
| `heating` | The heater is raising the room.         | `after REACHED` → `idle`; `WARMER`; `COOLER`       |
| `cooling` | The cooler is lowering the room.        | `after REACHED` → `idle`; `WARMER`; `COOLER`       |
| `fan`     | Air circulation without conditioning.   | `after SPIN` → `idle`; `POWER`; `WARMER`           |

## The events

| Event    | Meaning                                          |
| -------- | ------------------------------------------------ |
| `POWER`  | Toggle the thermostat on or off.                 |
| `HEAT`   | Request heating if the target is above the room. |
| `COOL`   | Request cooling if the target is below the room. |
| `WARMER` | Raise the target by 0.5 °C (clamped to 28).      |
| `COOLER` | Lower the target by 0.5 °C (clamped to 16).      |
| `FAN`    | Run the fan for two seconds.                     |

## Flow: heating

1. In `idle`, `HEAT` is evaluated.
2. `needsHeat` passes when `target > current`. The machine enters `heating`.
3. Entering `heating` runs the entry action `markHeat`, which sets `mode` to
   `'heating'` for display purposes.
4. `heating` arms `REACHED` (3 s). The delay is a stand-in for the room reaching the
   target.
5. When `REACHED` fires, `settle` sets `current` to `target`, increments `cycles`,
   and returns to `idle`.

If `needsHeat` fails, the fallback candidate runs `alreadyWarm` and stays in `idle`.
The thermostat does not enter a heating state just because the button was pressed.

## Flow: cooling

`COOL` mirrors heating:

- `needsCool` passes when `target < current`;
- the machine enters `cooling`, runs `markCool`, and arms `REACHED`;
- `settle` sets `current` to `target` and returns to `idle`.

The `alreadyCool` fallback covers the case where the room is already at or below the
request.

## Flow: adjusting the target

`WARMER` and `COOLER` are available in `idle`, `heating`, `cooling` and `fan` (the
fan only declares `WARMER`). They update `target` without leaving the state:

```ts
warmer: assign('target', ({ context }) => Math.min(28, context.target + 0.5)),
cooler: assign('target', ({ context }) => Math.max(16, context.target - 0.5)),
```

An adjustment during heating does not cancel the `REACHED` timer. The room will
settle at the new target when the timer fires, because `settle` reads the current
context.

## Flow: the fan

`FAN` enters `fan`, runs `markFan`, and arms `SPIN` (2 s). `fanDone` writes a message
and returns to `idle`. The fan is a timed state like heating or cooling, not a
boolean toggle.

## Flow: power

- `POWER` from `idle`, `heating`, `cooling` or `fan` enters `off`.
- `POWER` from `off` enters `idle` and runs `markIdle`, restoring the mode label.
- Context values (`current`, `target`, `cycles`) survive the power cycle. Turning the
  thermostat off does not reset the target.

## Statechart mechanisms

### Request versus reality

`target` and `current` are both context, but they mean different things. Guards
compare them; actions move one or both. The machine never derives one from the other
until the delayed settle.

### Entry actions label the mode

`markHeat`, `markCool`, `markFan` and `markIdle` assign `context.mode`. This is a
display convenience: the state already carries the truth, but the mode string is
easier to render in a status panel. It is kept in sync because it is written on
entry, not by the page.

### Guards prevent meaningless cycles

`HEAT` and `COOL` have fallbacks that stay in `idle`. The machine cannot enter
`heating` when the target is already below the room. This is a structural rule, not a
disabled button.

### Delays settle the room

`REACHED` is the only way out of `heating` or `cooling` besides power and target
adjustments. `settle` reads the latest target, so a mid-cycle adjustment is
respected.

## Try it on the live page

- Raise the target above the room and press `HEAT`: the heating state runs for 3 s.
- Press `HEAT` again while heating: the event is not declared by `heating`, so it is
  ignored.
- Adjust the target during heating and watch the settle use the new value.
- Press `COOL` when the target is already above the room: the message explains that
  no cooling is needed.

## Read the code

- [Live page](/machines/thermostat)
- [Machine source](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/thermostat/thermostat.fsm.ts)
- Related concepts: [Context & assign](/docs/context), [Actions](/docs/actions),
  [`after`](/docs/time)
