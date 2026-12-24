---
title: 'Media player'
summary:
  'Transport is a state, metadata is context, and a twin state re-arms a per-track
  timer.'
group: machines
order: 10
machine: media-player
tags:
  - dynamic-delays
  - always
  - root-transitions
  - context
---

## The idea

A media player has two layers:

- **Transport** — stopped, playing, paused. Whether sound is moving is a state.
- **Metadata** — track index, volume, play count. These ride along in context.

The track index is not a state because the player behaves the same way for every
track. What changes is the duration of the delayed `TRACK_END` transition, and that
is computed from context when `playing` is entered.

## The states

| State       | Meaning                                   | What can happen next                                     |
| ----------- | ----------------------------------------- | -------------------------------------------------------- |
| `stopped`   | No track is running; position is reset.   | `PLAY` → `playing`; next/previous update context         |
| `playing`   | The transport is rolling.                 | `PAUSE`; `STOP`; `NEXT_TRACK`; `PREV_TRACK`; `TRACK_END` |
| `advancing` | A one-pass twin that re-enters `playing`. | `always` → `playing`                                     |
| `paused`    | The transport is held.                    | `PLAY`; `STOP`; next/previous update context             |

## The events

| Event         | Meaning                                    |
| ------------- | ------------------------------------------ |
| `PLAY`        | Start or resume playback.                  |
| `PAUSE`       | Hold playback without losing the position. |
| `STOP`        | Stop and rewind.                           |
| `NEXT_TRACK`  | Move to the next track.                    |
| `PREV_TRACK`  | Move to the previous track.                |
| `VOLUME_UP`   | Raise the volume (0–10).                   |
| `VOLUME_DOWN` | Lower the volume (0–10).                   |

## Flow: play, pause, stop

1. `stopped` receives `PLAY`, enters `playing`, and increments `plays`.
2. `playing` arms `TRACK_END` using the duration of the current track.
3. `PAUSE` enters `paused`; the pending `TRACK_END` is cancelled because `playing`
   was exited.
4. `PLAY` from `paused` re-enters `playing`, which re-arms the timer for the current
   track.
5. `STOP` enters `stopped` from either state.

The pause behavior is worth noticing: pausing is a state, not a boolean the page has
to coordinate with the timer.

## Flow: changing tracks while playing

`NEXT_TRACK` in `playing` does not stay in `playing`; it targets the twin
`advancing`:

```ts
playing: {
  after: { TRACK_END: { target: '/advancing', actions: 'autoNext' } },
  on: {
    NEXT_TRACK: { target: '/advancing', actions: 'next' },
    PREV_TRACK: { target: '/advancing', actions: 'previous' },
  },
},
advancing: { always: '/playing' },
```

The action updates `context.track`; then `advancing` immediately targets `/playing`.
That re-entry arms `TRACK_END` with the **new** track's duration. If `NEXT_TRACK` had
simply stayed in `playing` (no target), the old timer would still be armed for the
old track.

## Flow: the track ends by itself

1. `TRACK_END` fires after the current track's duration.
2. `autoNext` advances the index and writes a message.
3. The machine enters `advancing`, then `playing` again through `always`.
4. `playing` is re-entered, so `TRACK_END` is armed for the next track.

The queue advances without the page sending anything. The machine owns the end of the
track because the timer belongs to the transport state.

## Flow: volume from anywhere

`VOLUME_UP` and `VOLUME_DOWN` are declared at the root of the machine:

```ts
on: {
  VOLUME_UP: { actions: 'louder' },
  VOLUME_DOWN: { actions: 'quieter' },
},
```

They update context in every state without moving the transport. A root transition is
the right tool for a global control. `louder` and `quieter` clamp the value to 0–10.

## Statechart mechanisms

### Dynamic delays

The delay is a function of context:

```ts
delays: {
  TRACK_END: ({ context }) => trackAt(context.track).duration * 1_000,
},
```

It is evaluated when `playing` is entered, so every track gets its own timer. There
is no duration variable in the page and no `setTimeout` in the component.

### The twin-state pattern

A transition to `playing` from `playing` would be internal and would not re-arm the
timer. The `advancing` state exists to force an exit and re-entry. It is the same
pattern as the pomodoro's `focus → checkFocus → focus`, applied to track advancement.

### Root transitions for global controls

Volume is orthogonal to transport. Declaring it at the root keeps the action
available in every state and keeps the transport transitions focused on playback.

### Internal updates in `paused` and `stopped`

`NEXT_TRACK` and `PREV_TRACK` in `paused` or `stopped` have no target. They change
the selected track without moving the transport. That is correct: you can choose the
next track while paused, and the player will start it when you press play.

## Try it on the live page

- Press play and let the track end by itself; the queue advances without input.
- Press `PAUSE`, then `PLAY`: the timer is re-armed for the current track.
- Change tracks while playing and watch the new duration take effect.
- Change the volume in every transport state; the transport never changes.

## Read the code

- [Live page](/machines/media-player)
- [Machine source](https://github.com/chlbri/app/blob/main/packages/machines/src/machines/media-player/media-player.fsm.ts)
- Related concepts: [`after`](/docs/time), [Context & assign](/docs/context),
  [The timer loop](/docs/flow-time)
