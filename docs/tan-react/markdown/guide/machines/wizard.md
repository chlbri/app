---
title: 'Form wizard'
summary:
  'A step is a state, validation is a guard, and submit exists only in review.'
group: machines
order: 18
machine: wizard
tags:
  - funnel
  - guards
  - payloads
  - validation
---

## The idea

A multi-step form is a state machine hiding in plain sight. Each step is a state; the
values are context; moving forward is a guarded transition. The machine cannot skip a
step because `NEXT` is refused until the active step is valid, and `SUBMIT` is
declared only in `review`.

## The states

| State       | Meaning                    | What can happen next                                  |
| ----------- | -------------------------- | ----------------------------------------------------- |
| `step1`     | Enter the name.            | `SET_NAME`; `NEXT` if `nameValid` → `step2`           |
| `step2`     | Enter the email.           | `SET_EMAIL`; `NEXT` if `emailValid` → `step3`; `BACK` |
| `step3`     | Choose a role.             | `SET_ROLE`; `NEXT` if `roleValid` → `review`; `BACK`  |
| `review`    | Read the summary.          | `SUBMIT` if `allValid` → `submitted`; `BACK`          |
| `submitted` | The profile was submitted. | `RESET` (root) → `step1`                              |

## The events

| Event       | Payload  | Meaning                              |
| ----------- | -------- | ------------------------------------ |
| `SET_NAME`  | `string` | Update the name field.               |
| `SET_EMAIL` | `string` | Update the email field.              |
| `SET_ROLE`  | `string` | Update the role field.               |
| `NEXT`      | none     | Advance if the active step is valid. |
| `BACK`      | none     | Go one step back.                    |
| `SUBMIT`    | none     | Submit the profile (review only).    |
| `RESET`     | none     | Clear the form from any state.       |

## Flow: step 1

1. `SET_NAME` stores the payload in `context.name`. It does not change the state.
2. `NEXT` checks `nameValid`: `name.trim().length >= 2`.
3. On success the machine enters `step2`.

If the name is too short, `NEXT` has no matching candidate and is ignored. The form
stays in `step1`; the UI can show the same rule as a hint.

## Flow: step 2

1. `SET_EMAIL` stores the payload.
2. `NEXT` checks `emailValid` with a regular expression.
3. On success the machine enters `step3`; `BACK` returns to `step1`.

Going back does not clear the field. The context keeps the entered values, so the
visitor can correct a step and continue.

## Flow: step 3 and review

1. `SET_ROLE` stores the chosen role.
2. `NEXT` checks `roleValid` (`role !== ''`) and enters `review`.
3. `review` is the only state that declares `SUBMIT`.
4. `SUBMIT` re-checks `allValid` and enters `submitted`, running `stamp` to write the
   submission message.

The double validation is deliberate: `review` can be reached only through the three
step guards, but `SUBMIT` still re-checks the whole context. A guard on the final
transition makes the invariant local and explicit.

## Flow: back and reset

- `BACK` is declared in `step2`, `step3` and `review`, each targeting the previous
  state.
- `RESET` is declared at the root, so it works from every state including
  `submitted`. It returns a fresh context with empty fields.

## Statechart mechanisms

### Steps as states

Each step is a state because it changes which transitions are legal. The page reads
the active state to decide which panel to render; it does not keep a `step` number in
local state.

### Validation as guards

`nameValid`, `emailValid`, `roleValid` and `allValid` are pure predicates. They are
reusable and testable in isolation. The UI may mirror them for inline hints, but the
machine enforces them when `NEXT` or `SUBMIT` is sent.

### Payload events

`SET_NAME`, `SET_EMAIL` and `SET_ROLE` carry strings. The action map narrows each
payload to its event, so no cast is needed.

### A root reset

The root `RESET` gives the form a single escape hatch without repeating the
transition on five states. It is the same pattern as the checkout and kanban
machines.

## Try it on the live page

- Press `NEXT` with an empty name: nothing advances.
- Enter a valid name, then try an invalid email: the machine stays on step 2.
- Walk to review and press `SUBMIT` to see the stamp.
- Press `BACK` from review and correct a field; the previous values are still there.

## Read the code

- [Live page](/machines/wizard)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/wizard/-machine.ts)
- Related concepts: [Guards](/docs/guards), [Context & assign](/docs/context),
  [Events & transitions](/docs/transitions)
