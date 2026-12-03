---
title: 'stopActivity'
summary: 'Dispose an activity for the current state visit.'
group: action-helpers
order: 14
tags:
  - actions
  - activities
  - lifecycle
---

## What it does

`stopActivity(id)` disposes a running activity interval. Unlike a pause, the interval
is terminated for the current state visit; it is not resumed by
[`resumeActivity`](/docs/resume-activity).

```ts
machine.provideOptions(({ stopActivity }) => ({
  actions: { stopPoll: stopActivity('/polling::POLL') },
}));
```

## The identifier

An activity is identified by `<state>::<name>`, where `<name>` is the key in the
state's `activities` map:

```ts
polling: {
  activities: { POLL: 'refresh' },
  on: {
    STOP: { actions: 'stopPoll' },
  },
}
```

The identifier is `/polling::POLL` — the state path, `::`, the activity name.

## Pause, resume, stop

| Helper                                  | Effect                                            |
| --------------------------------------- | ------------------------------------------------- |
| [pauseActivity](/docs/pause-activity)   | Freezes the interval and keeps its context        |
| [resumeActivity](/docs/resume-activity) | Re-arms a paused interval                         |
| `stopActivity`                          | Disposes the interval for the current state visit |

Leaving the state disposes its activities automatically. Use `stopActivity` when the
machine must end an activity while staying in the same state.

## See also

- [pauseActivity](/docs/pause-activity)
- [resumeActivity](/docs/resume-activity)
- [Services](/docs/services) — activities and the service lifecycle.
