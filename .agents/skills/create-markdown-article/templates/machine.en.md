---
title: 'Machine name'
summary: 'One or two sentences describing the machine and the lesson it teaches.'
group: machines
order: 1
machine: <machine-slug>
tags:
  - guards
  - after
---

## The idea

Explain the machine in three or four bullet points: what is a gate, what is context,
what takes time, and which single idea the walkthrough demonstrates.

## The states

| State     | Meaning         | What can happen next             |
| --------- | --------------- | -------------------------------- |
| `idle`    | Waiting.        | `START` → `running`              |
| `running` | Doing the work. | `STOP` → `idle`; `DONE` → `idle` |

## The events

| Event   | Payload | Meaning                |
| ------- | ------- | ---------------------- |
| `START` | —       | Begins the operation.  |
| `STOP`  | —       | Cancels the operation. |

## The config

```ts
const config = {
  initial: 'idle',
  states: {
    idle: { on: { START: 'running' } },
    running: { on: { STOP: 'idle', DONE: 'idle' } },
  },
};
```

## What to notice

Close with the design lesson: which guard ordering, which delay, or which context
decision makes the machine correct.

## Read the code

- [Live machine](/machines/<machine-slug>)
- [Related concept](<docs-base>/<concept-slug>)
