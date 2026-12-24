---
title: 'Door lock'
summary:
  'No partially open state: a keypad buffer, ordered payload guards and a structural
  lockout after three wrong codes.'
group: machines
order: 15
machine: door-lock
tags:
  - payload-guards
  - attempts
  - context-buffer
  - security
---

## The idea

A door is locked, unlocked, open, or in alarm. There is no "partially open" state and
no `isLocked` boolean to reconcile with `isOpen`. The keypad is a context buffer; the
guards decide whether the entered code is accepted, rejected, or the third failure
that triggers the alarm.

This is a dense machine: one `PRESS` event has five ordered candidates.

## The states

| State      | Meaning                                | What can happen next                    |
| ---------- | -------------------------------------- | --------------------------------------- |
| `locked`   | Bolt engaged; keypad active.           | `PRESS` candidates                      |
| `unlocked` | Correct code accepted; bolt retracted. | `OPEN` → `opened`; `LOCK` → `locked`    |
| `opened`   | The door is physically open.           | `CLOSE` → `unlocked`; `LOCK` is refused |
| `alarm`    | Three wrong codes; keypad locked out.  | `RESET` → `locked`                      |

## The events

| Event   | Payload  | Meaning                              |
| ------- | -------- | ------------------------------------ |
| `PRESS` | `string` | A keypad key (`0–9`, `⌫`, `↵`).      |
| `OPEN`  | none     | Open an unlocked door.               |
| `CLOSE` | none     | Close an opened door.                |
| `LOCK`  | none     | Engage the bolt; refused while open. |
| `RESET` | none     | Clear the alarm and start over.      |

## Flow: entering a code

The `PRESS` candidates must be read in order:

```ts
PRESS: [
  { guards: 'entryAccepted', target: '/unlocked', actions: [...] },
  { guards: 'entryWillLockOut', target: '/alarm', actions: [...] },
  { guards: 'entryRejected', actions: [...] },
  { guards: 'entryCleared', actions: 'clearEntry' },
  { guards: 'entryAppendable', actions: 'appendEntry' },
]
```

1. **Accepted** — the payload is `↵` and `context.entry === '1984'`. The machine
   targets `unlocked` and runs `clearAttempts`, `rememberEntry`, `clearEntry`,
   `accepted`.
2. **Lockout** — the payload is `↵`, the entry is non-empty, wrong, and
   `attempts >= 2`. The machine targets `alarm` and runs `rememberEntry`,
   `clearEntry`, `lockOut`.
3. **Rejected** — the payload is `↵` and the entry is non-empty but wrong. The
   machine stays in `locked`, increments `attempts`, remembers the entry, clears it,
   and writes a message.
4. **Backspace** — `⌫` clears the buffer.
5. **Append** — a digit key appends to the buffer, up to four characters.

If none of the candidates match, the press is ignored. The order is the policy: a
correct third code is accepted before the lockout guard is considered.

## Flow: why the action order matters

The accepted branch runs four actions in order:

```ts
actions: ['clearAttempts', 'rememberEntry', 'clearEntry', 'accepted'];
```

`rememberEntry` copies `context.entry` into `lastCode`; `clearEntry` then empties the
buffer. Reversing those two would lose the code that was just accepted. The
transition array order is part of the behavior.

## Flow: opening and locking

1. `unlocked` receives `OPEN` and enters `opened`.
2. `opened` accepts `CLOSE` and returns to `unlocked`.
3. `opened` does **not** accept `LOCK`: it runs `mustCloseFirst` as an internal
   action and stays open. A door cannot be locked while it is physically open.
4. `unlocked` accepts `LOCK` and enters `locked`.

The refusal is structural: `opened` has no target to `locked` for `LOCK`. The action
only explains why.

## Flow: alarm reset

1. The third wrong code targets `alarm`.
2. `alarm` has no `PRESS` transition. The keypad is inert.
3. `RESET` returns to `locked` and clears `attempts`, `lastCode` and `entry`.

The alarm cannot be dismissed by entering another code. That is the point of a
lockout.

## Statechart mechanisms

### A context buffer, not an input state

The typed code lives in `context.entry`, a string built by `appendEntry` and cleared
by `clearEntry`. Every keystroke is an internal transition in `locked`; the state
does not change until the code is submitted.

### Payload guards

Every guard is keyed by `PRESS`, so `payload` is a typed string. The secret
comparison and the attempt policy are pure predicates, not side effects.

### Ordered candidates as policy

The five candidates express acceptance, lockout, rejection, erase and append in
priority order. The first match wins. This is the same pattern as the ATM PIN, with
more branches.

### A guard on a boolean precondition

`START` on the washing machine uses a boolean guard; here the door uses states
(`unlocked`, `opened`) instead of a boolean. Both are valid, but the door's physical
phases are clearer as states, while the keypad buffer is clearly data.

## Try it on the live page

- Enter `1984` and press `↵`: the bolt retracts.
- Open the door, then try to lock it: the machine refuses with a message.
- Enter a wrong code three times: the third submission triggers the alarm.
- Press `RESET` and enter the code again.

## Read the code

- [Live page](/machines/door-lock)
- [Machine source](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/door-lock/door-lock.fsm.ts)
- Related concepts: [Guards](/docs/guards), [Context & assign](/docs/context),
  [States](/docs/states)
