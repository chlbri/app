---
title: 'pauseTimer'
summary: 'Pause a named timer by its state::delay identifier.'
group: action-helpers
order: 15
tags:
  - actions
  - timers
  - lifecycle
---

## What it does

`pauseTimer(id)` pauses a timer. It is the timer counterpart of
[`pauseActivity`](/docs/pause-activity): the timer stops counting until it is resumed
or stopped.

```ts
machine.provideOptions(({ pauseTimer }) => ({
  actions: { holdDeadline: pauseTimer('/loading::RESOLVE') },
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
    PAUSE: { actions: 'holdDeadline' },
  },
}
```

The identifier is `/loading::RESOLVE` — the state path, `::`, the delay name.

## Pause, resume, stop

| Helper                            | Effect                              |
| --------------------------------- | ----------------------------------- |
| `pauseTimer`                      | Stops the timer until it is resumed |
| [resumeTimer](/docs/resume-timer) | Re-arms a paused timer              |
| [stopTimer](/docs/stop-timer)     | Disposes the timer                  |

## See also

- [resumeTimer](/docs/resume-timer)
- [stopTimer](/docs/stop-timer)
- [Time: `after` and `always`](/docs/time) — the timer model.
