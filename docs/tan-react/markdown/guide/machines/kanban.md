---
title: 'Kanban ticket'
summary:
  'The board is the transition map: a card occupies each column in order, and review
  is a real gate.'
group: machines
order: 20
machine: kanban
tags:
  - workflow
  - branching
  - guards
  - root-transitions
---

## The idea

A kanban board looks like a set of columns, but it is really a transition map. A card
cannot jump from backlog to done; it must pass through progress and review. Blocking
is a branch that only returns to progress.

The machine models one ticket, not the whole board. That is enough to enforce the
workflow.

## The states

| State        | Meaning                         | What can happen next                        |
| ------------ | ------------------------------- | ------------------------------------------- |
| `backlog`    | The ticket exists, not started. | `START` → `inProgress`                      |
| `inProgress` | Work is underway.               | `BLOCK` → `blocked`; `REVIEW` → `inReview`  |
| `blocked`    | Waiting on a dependency.        | `UNBLOCK` → `inProgress`                    |
| `inReview`   | Waiting for approval.           | `APPROVE` → `done`; `REOPEN` → `inProgress` |
| `done`       | Terminal column.                | `REOPEN` → `inReview`                       |

## The events

| Event     | Meaning                                   |
| --------- | ----------------------------------------- |
| `START`   | Pull the ticket into progress.            |
| `BLOCK`   | Mark the ticket blocked.                  |
| `UNBLOCK` | Clear the blocker and return to progress. |
| `REVIEW`  | Request review.                           |
| `APPROVE` | Approve the ticket and move it to done.   |
| `REOPEN`  | Return the ticket to progress or review.  |
| `RESET`   | Return to backlog from any state.         |

## Flow: the happy path

1. `backlog` receives `START` and enters `inProgress`.
2. `inProgress` receives `REVIEW` and enters `inReview`.
3. `inReview` receives `APPROVE` and enters `done`.

There is no `backlog → done` transition. A card cannot bypass progress or review,
because the config does not declare the shortcut.

## Flow: blocking

- `inProgress` receives `BLOCK` and enters `blocked`.
- `blocked` declares only `UNBLOCK`, which returns to `inProgress`.
- `blocked` does not declare `REVIEW` or `APPROVE`. A blocked ticket cannot be
  reviewed; the blocker must be cleared first.

This is a structural rule, not a UI convention.

## Flow: review and reopening

- `inReview` receives `APPROVE` → `done`; `REOPEN` → `inProgress`.
- `done` receives `REOPEN` → `inReview`, not `backlog`. Reopening a completed ticket
  goes back to review, preserving the work that was done.
- `RESET` is declared at the root and returns to `backlog` from any state, clearing
  the move counter.

The two reopen paths are intentionally different: a review rejection returns to
progress, while a completed ticket returns to review.

## Statechart mechanisms

### Columns as states

Each column is a state; each allowed drag is a transition. The board UI can be
generated from the state names, and the machine enforces the same map for
drag-and-drop and for keyboard actions.

### Branching

`inProgress` has two outgoing branches: `BLOCK` and `REVIEW`. The branch is chosen by
the event, not by a conditional inside an action. Each branch has its own return
path.

### A review gate

`APPROVE` is declared only in `inReview`. The `done` state cannot be reached from
`inProgress` even if the UI sends `APPROVE`: the event is not declared there, so it
is ignored.

### A root reset

`RESET` returns to `backlog` and clears the move counter. It is a demo convenience
and a clean way to start a new ticket without recreating the service.

## Try it on the live page

- Start the ticket, block it, then try to review it: `REVIEW` is not declared while
  blocked.
- Unblock, request review, then approve to reach done.
- Reopen a done ticket and confirm it returns to review, not backlog.
- Press `RESET` from any column to start over.

## Read the code

- [Live page](/machines/kanban)
- [Machine source](https://github.com/chlbri/app/blob/main/docs/tan-react/src/routes/machines/kanban/-machine.ts)
- Related concepts: [States](/docs/states),
  [Events & transitions](/docs/transitions),
  [Hierarchy & nested states](/docs/hierarchy)
