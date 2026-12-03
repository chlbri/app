---
title: 'resumeActivity'
summary: 'Re-arm an activity that was paused, keeping its accumulated context.'
group: action-helpers
order: 13
tags:
  - actions
  - activities
  - lifecycle
---

## What it does

`resumeActivity(id)` restarts a paused activity interval. The interval re-arms with
the current context, so a delay declared as a function is re-evaluated before the
next tick.

```ts
machine.provideOptions(({ resumeActivity }) => ({
  actions: { resumePoll: resumeActivity('/polling::POLL') },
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
    RESUME: { actions: 'resumePoll' },
  },
}
```

The identifier is `/polling::POLL` — the state path, `::`, the activity name.

## Pause, resume, stop

| Helper                                | Effect                                            |
| ------------------------------------- | ------------------------------------------------- |
| [pauseActivity](/docs/pause-activity) | Freezes the interval and keeps its context        |
| `resumeActivity`                      | Re-arms a paused interval                         |
| [stopActivity](/docs/stop-activity)   | Disposes the interval for the current state visit |

Resuming an activity that is not paused is harmless: the runtime looks it up by
identifier and leaves it alone when no match exists.

## See also

- [pauseActivity](/docs/pause-activity)
- [stopActivity](/docs/stop-activity)
- [Services](/docs/services) — activities and the service lifecycle.
