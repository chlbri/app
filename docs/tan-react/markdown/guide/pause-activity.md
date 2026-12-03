---
title: 'pauseActivity'
summary: 'Freeze a running activity, preserving the context it has produced.'
group: action-helpers
order: 12
tags:
  - actions
  - activities
  - lifecycle
---

## What it does

`pauseActivity(id)` pauses a running activity interval. The activity stops ticking,
but its accumulated context is preserved, so it can be resumed later.

```ts
machine.provideOptions(({ pauseActivity }) => ({
  actions: { pausePoll: pauseActivity('/polling::POLL') },
}));
```

## The identifier

An activity is identified by `<state>::<name>`, where `<name>` is the key in the
state's `activities` map:

```ts
polling: {
  activities: { POLL: 'refresh' },
  on: {
    PAUSE: { actions: 'pausePoll' },
  },
}
```

The identifier is `/polling::POLL` — the state path, `::`, the activity name. The
same identifier is used by [`resumeActivity`](/docs/resume-activity) and
[`stopActivity`](/docs/stop-activity).

## Pause, resume, stop

| Helper           | Effect                                            |
| ---------------- | ------------------------------------------------- |
| `pauseActivity`  | Freezes the interval and keeps its context        |
| `resumeActivity` | Re-arms a paused interval                         |
| `stopActivity`   | Disposes the interval for the current state visit |

## See also

- [resumeActivity](/docs/resume-activity)
- [stopActivity](/docs/stop-activity)
- [Services](/docs/services) — activities and the service lifecycle.
