---
title: 'Washing machine'
summary:
  'A program is a linear sequence, and the door guard turns a boolean precondition
  into a structural rule.'
group: machines
order: 17
machine: washing
tags:
  - sequence
  - guards
  - after
---

## The idea

A washing cycle is a program: wash, rinse, spin. The drum cannot rinse before it
washed, and it cannot start with the door open. The first rule is expressed by the
states; the second by a guard on the only transition that enters the sequence.

The door itself is a context boolean, because it only gates the start. It does not
create a separate washing behavior, so it does not need to be a state.

## The states

| State      | Meaning                  | What can happen next                                        |
| ---------- | ------------------------ | ----------------------------------------------------------- |
| `idle`     | Ready, not running.      | `START` if the door is closed; `TOGGLE_DOOR`                |
| `washing`  | The wash phase (2 s).    | `after WASH` → `rinsing`; `STOP` → `idle`                   |
| `rinsing`  | The rinse phase (1.5 s). | `after RINSE` → `spinning`; `STOP` → `idle`                 |
| `spinning` | The spin phase (1.8 s).  | `after SPIN` → `done`; `STOP` → `idle`                      |
| `done`     | Cycle complete.          | `START` again if the door is closed; `TOGGLE_DOOR`; `RESET` |

## The events

| Event         | Meaning                                       |
| ------------- | --------------------------------------------- |
| `START`       | Begin a wash program if the door is closed.   |
| `STOP`        | Abort the current phase and return to idle.   |
| `TOGGLE_DOOR` | Open or close the door (only when idle/done). |
| `RESET`       | Clear the program and return to idle.         |

## Flow: starting a cycle

1. `idle` receives `START`.
2. The first candidate requires `doorClosed` (`!context.doorOpen`).
3. On success, `start` sets the program, forces the door closed, and enters
   `washing`.
4. `washing` arms `WASH` (2 s).
5. `after WASH` runs `rinse` and enters `rinsing`; `after RINSE` runs `spin` and
   enters `spinning`; `after SPIN` runs `finish`, increments `cycles`, and enters
   `done`.

The sequence is linear. There is no transition from `washing` to `spinning`, because
the config does not declare one.

## Flow: starting with the door open

The `START` candidates are:

```ts
START: [
  { guards: 'doorClosed', target: '/washing', actions: 'start' },
  { actions: 'doorBlocked' },
];
```

If the guard fails, the fallback stays in `idle` and writes a message. The machine
does not enter `washing` and then discover the door; the precondition is checked
before the state changes.

## Flow: stopping

`STOP` is declared by `washing`, `rinsing` and `spinning`, and always targets `idle`.
Leaving the phase cancels its pending timer. The drum does not finish the current
phase in the background.

## Flow: the door and reset

- `TOGGLE_DOOR` is declared only in `idle` and `done`. While the drum is running, the
  event is not declared, so the door cannot be opened mid-cycle.
- `TOGGLE_DOOR` flips `doorOpen` and writes a message based on the previous value.
- `RESET` is declared in `done`; it returns to `idle` and clears the program and the
  door flag.

## Statechart mechanisms

### A linear sequence

The three phases are siblings in a chain, each owning one delayed transition to the
next. The chain is visible in the config and impossible to traverse out of order.

### A guard on the entry event

`doorClosed` is a pure predicate over context. It turns a hardware precondition into
a transition rule. The page may also disable the start button, but the guard is the
authority.

### A boolean that does not create states

`doorOpen` is context because the open/closed distinction only gates `START` and
`TOGGLE_DOOR`. Modeling idle/open, idle/closed, washing/open, washing/closed and so
on would multiply the graph without adding behavior.

### Tags for phases

`idle`, `door`, `busy`, `washing`, `rinsing`, `spinning` and `done` let the page
style the drum and the door without listing every state in every selector.

## Try it on the live page

- Open the door and press `START`: the machine refuses and shows the message.
- Close the door, start a cycle, and watch wash → rinse → spin → done.
- Press `STOP` mid-cycle: the drum returns to idle and the pending timer is
  cancelled.
- Try to open the door while the drum is running: `TOGGLE_DOOR` is not declared, so
  the event is ignored.

## Read the code

- [Live page](/machines/washing)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/washing/-machine.ts)
- Related concepts: [Guards](/docs/guards), [`after`](/docs/time),
  [States](/docs/states)
