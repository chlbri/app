---
title: 'stopTimer'
summary: 'Dispose a named timer by its state::delay identifier.'
group: action-helpers
order: 17
tags:
  - actions
  - timers
  - lifecycle
---

## What it does

`stopTimer(id)` disposes a timer. It is the timer counterpart of
[`stopActivity`](/docs/stop-activity).

```ts
machine.provideOptions(({ stopTimer }) => ({
  actions: { cancelDeadline: stopTimer('/loading::RESOLVE') },
}));
```

## The identifier

Timers armed by an `after` transition use the same `<state>::<delay>` identifier
convention as activities:

```ts
loading: {
  after: {
    RESOLVE: { target: '/success' },
  },
  on: {
    CANCEL: { actions: 'cancelDeadline' },
  },
}
```

The identifier is `/loading::RESOLVE` — the state path, `::`, the delay name.

Leaving the state disposes its timers automatically. Use `stopTimer` when the machine
must cancel a timer while staying in the same state.

## Pause, resume, stop

| Helper                            | Effect                              |
| --------------------------------- | ----------------------------------- |
| [pauseTimer](/docs/pause-timer)   | Stops the timer until it is resumed |
| [resumeTimer](/docs/resume-timer) | Re-arms a paused timer              |
| `stopTimer`                       | Disposes the timer                  |

## See also

- [pauseTimer](/docs/pause-timer)
- [resumeTimer](/docs/resume-timer)
- [Time: `after` and `always`](/docs/time) — the timer model.
