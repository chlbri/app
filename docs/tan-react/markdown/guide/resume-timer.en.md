---
title: 'resumeTimer'
summary: 'Re-arm a paused timer by its state::delay identifier.'
group: action-helpers
order: 16
tags:
  - actions
  - timers
  - lifecycle
---

## What it does

`resumeTimer(id)` restarts a paused timer. It is the timer counterpart of
[`resumeActivity`](/docs/resume-activity).

```ts
machine.provideOptions(({ resumeTimer }) => ({
  actions: { restartDeadline: resumeTimer('/loading::RESOLVE') },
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
    RESUME: { actions: 'restartDeadline' },
  },
}
```

The identifier is `/loading::RESOLVE` — the state path, `::`, the delay name.

## Pause, resume, stop

| Helper                          | Effect                              |
| ------------------------------- | ----------------------------------- |
| [pauseTimer](/docs/pause-timer) | Stops the timer until it is resumed |
| `resumeTimer`                   | Re-arms a paused timer              |
| [stopTimer](/docs/stop-timer)   | Disposes the timer                  |

## See also

- [pauseTimer](/docs/pause-timer)
- [stopTimer](/docs/stop-timer)
- [Time: `after` and `always`](/docs/time) — the timer model.
